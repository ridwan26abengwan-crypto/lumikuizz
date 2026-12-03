import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { MateriView } from './components/MateriView';
import { Navbar } from './components/Navbar';
import { QuizZoneView } from './components/QuizZoneView';
import { StudentEntryView } from './components/StudentEntryView';
import { CHAPTERS_DATA, DEFAULT_CHAPTER_CONFIGS } from './data/chapters';
import { ADMIN_EMAIL, auth, googleProvider } from './firebase';
import type {
  AdminSession,
  AppTab,
  ChapterConfig,
  ChapterStatus,
  ClassroomControlSettings,
  DifficultyLevel,
  QuizResult,
  ReadingComfortMode,
  StudentAccountStatus,
  StudentRecord,
  StudyProgressRecord,
} from './types/quiz';
import { verifyTeacherLogin } from './utils/adminAuth';
import { mergeQuizResults, mergeStudentRecords } from './utils/cloudPayload';
import {
  addStudentByAdminCloud,
  checkStudentAllowlistCloud,
  clearAllResultsCloud,
  clearStudentResultsCloud,
  fetchStudentOwnRecordCloud,
  removeStudentCloud,
  resetDefaultChapterConfigsCloud,
  saveChapterConfigCloud,
  saveClassroomSettingsCloud,
  saveQuizResultCloud,
  subscribeAllQuizResults,
  subscribeAllStudents,
  subscribeChapterConfigs,
  subscribeClassroomSettings,
  subscribeLeaderboard,
  subscribeStudentOwnRecord,
  subscribeStudentOwnResults,
  updateStudentNoteCloud,
  updateStudentStatusCloud,
  upsertStudentRecordCloud,
} from './utils/firestoreSync';
import {
  clearQuizResultsInDb,
  loadAllQuizResultsFromDb,
  loadAllStudentsFromDb,
  loadAllStudyProgress,
  loadClassroomSettingsFromDb,
  replaceQuizResultsInDb,
  saveClassroomSettingsToDb,
  saveQuizResultToDb,
  saveStudyProgressRecord,
  syncChapterConfigsToDb,
  syncStudentsToDb,
} from './utils/indexedDb';
import { soundEngine } from './utils/soundEngine';
import {
  loadAudioMuted,
  loadChapterConfigsFromLocal,
  loadClassroomSettingsFromLocal,
  loadQuizResultsFromLocal,
  loadReadingMode,
  loadStudentName,
  loadStudentsFromLocal,
  saveAudioMuted,
  saveChapterConfigsToLocal,
  saveClassroomSettingsToLocal,
  saveQuizResultsToLocal,
  saveReadingMode,
  saveStudentName,
  saveStudentsToLocal,
} from './utils/storage';
import {
  addStudentByTeacher,
  normalizeStudentUsername,
  removeResultsForStudent,
  removeStudentRecord,
  sanitizeDisplayUsername,
  updateStudentNote,
  updateStudentStatus,
  upsertStudentOnLogin,
  validateStudentLoginAccess,
} from './utils/studentControl';

function isAutostartMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const autostart = useMemo(() => isAutostartMode(), []);

  const [students, setStudents] = useState<StudentRecord[]>(() => {
    const existing = loadStudentsFromLocal();
    if (autostart && existing.length === 0) {
      return upsertStudentOnLogin([], 'Siswa Uji').students;
    }
    return existing;
  });

  const [classroomSettings, setClassroomSettings] = useState<ClassroomControlSettings>(() =>
    loadClassroomSettingsFromLocal()
  );

  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => {
    if (autostart) {
      const existing = loadStudentsFromLocal();
      if (existing.length > 0) return existing[0].id;
      return upsertStudentOnLogin([], 'Siswa Uji').student.id;
    }
    return null;
  });

  const [entryStep, setEntryStep] = useState<'panduan' | 'login'>('panduan');
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>(() => (autostart ? 'kuis' : 'panduan'));

  const [selectedMateriChapterId, setSelectedMateriChapterId] = useState<string>('bab-1');
  const [preselectedQuizChapterId, setPreselectedQuizChapterId] = useState<string | null>(null);
  const [chapterConfigs, setChapterConfigs] = useState<Record<string, ChapterConfig>>(() =>
    loadChapterConfigsFromLocal()
  );
  const [studyProgress, setStudyProgress] = useState<Record<string, StudyProgressRecord>>({});
  const [recentResults, setRecentResults] = useState<QuizResult[]>(() =>
    loadQuizResultsFromLocal()
  );
  const [lastSavedUsername, setLastSavedUsername] = useState<string>(() => loadStudentName());
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    const muted = loadAudioMuted();
    soundEngine.setMuted(muted);
    return muted;
  });
  const [readingMode, setReadingMode] = useState<ReadingComfortMode>(() => loadReadingMode());
  const [quizInProgress, setQuizInProgress] = useState<boolean>(false);

  // Firebase Auth & Cloud Sync State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudAuthLoading, setCloudAuthLoading] = useState<boolean>(false);
  const [cloudAuthError, setCloudAuthError] = useState<string>('');
  const [cloudLeaderboardResults, setCloudLeaderboardResults] = useState<QuizResult[]>([]);

  const syncedResultIdsRef = useRef<Set<string>>(new Set());
  const syncedStudentUidRef = useRef<string | null>(null);

  const cloudUserEmail = firebaseUser?.email ?? null;
  const cloudDisplayName = firebaseUser?.displayName ?? null;
  const isFirebaseAdmin = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL
  );

  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) ?? null,
    [students, activeStudentId]
  );

  const topScorersResults = useMemo(
    () => mergeQuizResults(cloudLeaderboardResults, recentResults),
    [cloudLeaderboardResults, recentResults]
  );

  // Hydrate study progress, quiz attempts, students, and classroom settings from IndexedDB on mount
  useEffect(() => {
    let mounted = true;

    async function hydrateFromIndexedDb() {
      const [progressMap, dbResults, dbStudents, dbClassroom] = await Promise.all([
        loadAllStudyProgress(),
        loadAllQuizResultsFromDb(),
        loadAllStudentsFromDb(),
        loadClassroomSettingsFromDb(),
      ]);

      if (!mounted) return;

      if (Object.keys(progressMap).length > 0) {
        setStudyProgress(progressMap);
      }

      if (dbResults.length > 0) {
        setRecentResults((prev) => mergeQuizResults(prev, dbResults));
      }

      if (dbStudents.length > 0) {
        setStudents((prev) => mergeStudentRecords(prev, dbStudents));
      }

      if (dbClassroom) {
        setClassroomSettings(dbClassroom);
        saveClassroomSettingsToLocal(dbClassroom);
      }
    }

    void hydrateFromIndexedDb();
    return () => {
      mounted = false;
    };
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setCloudLeaderboardResults([]);
        syncedStudentUidRef.current = null;
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to real-time Firestore collections when signed in with a verified Google account
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      return undefined;
    }

    const handleSyncWarning = (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('permission')) {
        setCloudAuthError(
          'Akses sinkronisasi cloud dibatasi oleh aturan keamanan akun.'
        );
      }
    };

    const unsubs: Array<() => void> = [];

    unsubs.push(
      subscribeClassroomSettings((settings) => {
        setClassroomSettings(settings);
        saveClassroomSettingsToLocal(settings);
        void saveClassroomSettingsToDb(settings);
      }, handleSyncWarning)
    );

    unsubs.push(
      subscribeChapterConfigs((configs) => {
        setChapterConfigs(configs);
        saveChapterConfigsToLocal(configs);
        void syncChapterConfigsToDb(configs);
      }, handleSyncWarning)
    );

    unsubs.push(
      subscribeLeaderboard((leaderboardList) => {
        setCloudLeaderboardResults(leaderboardList);
      }, handleSyncWarning)
    );

    if (isFirebaseAdmin) {
      unsubs.push(
        subscribeAllStudents((cloudStudents) => {
          const deduped = mergeStudentRecords(cloudStudents, []);
          setStudents(deduped);
          saveStudentsToLocal(deduped);
          void syncStudentsToDb(deduped);
        }, handleSyncWarning)
      );

      unsubs.push(
        subscribeAllQuizResults((cloudResults) => {
          setRecentResults(cloudResults);
          saveQuizResultsToLocal(cloudResults);
          void replaceQuizResultsInDb(cloudResults);
        }, handleSyncWarning)
      );
    } else {
      unsubs.push(
        subscribeStudentOwnRecord(
          firebaseUser.uid,
          (cloudStudent) => {
            if (!cloudStudent) return;
            setStudents((prev) => {
              const merged = mergeStudentRecords([cloudStudent], prev);
              saveStudentsToLocal(merged);
              void syncStudentsToDb(merged);
              return merged;
            });
            setActiveStudentId((prevId) => {
              if (!prevId) return prevId;
              return prevId === cloudStudent.id || prevId.startsWith('stu_')
                ? cloudStudent.id
                : prevId;
            });
          },
          handleSyncWarning
        )
      );

      unsubs.push(
        subscribeStudentOwnResults(
          firebaseUser.uid,
          (ownCloudResults) => {
            for (const item of ownCloudResults) {
              syncedResultIdsRef.current.add(item.id);
            }
            setRecentResults((prev) => {
              const merged = mergeQuizResults(ownCloudResults, prev);
              saveQuizResultsToLocal(merged);
              void replaceQuizResultsInDb(merged);
              return merged;
            });
          },
          handleSyncWarning
        )
      );
    }

    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
    };
  }, [firebaseUser, isFirebaseAdmin]);

  // If a student logged in locally first and then connects Google, push their active profile & pending quiz results to cloud
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified || isFirebaseAdmin || !activeStudent) {
      return;
    }

    let cancelled = false;
    const uid = firebaseUser.uid;

    async function syncPendingStudentWork() {
      if (!activeStudent) return;

      try {
        if (syncedStudentUidRef.current !== uid || activeStudent.ownerUid !== uid) {
          syncedStudentUidRef.current = uid;
          const existingCloud = await fetchStudentOwnRecordCloud(uid);
          if (cancelled) return;

          if (existingCloud && existingCloud.status === 'Diblokir') {
            setStudents((prev) => {
              const merged = mergeStudentRecords([existingCloud], prev);
              saveStudentsToLocal(merged);
              void syncStudentsToDb(merged);
              return merged;
            });
            setActiveStudentId(existingCloud.id);
            return;
          }

          const cloudStudent = await upsertStudentRecordCloud(
            uid,
            activeStudent.username,
            activeStudent.kelas
          );
          if (cancelled) return;

          setStudents((prev) => {
            const merged = mergeStudentRecords([cloudStudent], prev);
            saveStudentsToLocal(merged);
            void syncStudentsToDb(merged);
            return merged;
          });
          setActiveStudentId(cloudStudent.id);
        }

        if (classroomSettings.quizAccessOpen && activeStudent.status !== 'Diblokir') {
          const activeNorm = normalizeStudentUsername(activeStudent.username);
          const pendingResults = recentResults.filter(
            (r) =>
              normalizeStudentUsername(r.studentName) === activeNorm &&
              r.ownerUid !== uid &&
              !syncedResultIdsRef.current.has(r.id)
          );

          for (const item of pendingResults) {
            syncedResultIdsRef.current.add(item.id);
            await saveQuizResultCloud(uid, item);
          }
        }
      } catch (err) {
        console.error('Gagal menyinkronkan data siswa ke cloud:', err);
      }
    }

    void syncPendingStudentWork();
    return () => {
      cancelled = true;
    };
  }, [
    firebaseUser,
    isFirebaseAdmin,
    activeStudent,
    recentResults,
    classroomSettings.quizAccessOpen,
  ]);

  const persistStudents = useCallback((nextStudents: StudentRecord[]) => {
    setStudents(nextStudents);
    saveStudentsToLocal(nextStudents);
    void syncStudentsToDb(nextStudents);
  }, []);

  const handleConnectGoogle = useCallback(async () => {
    setCloudAuthLoading(true);
    setCloudAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        setCloudAuthError(
          'Email Google Anda belum terverifikasi. Gunakan akun Google terverifikasi.'
        );
      }
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setCloudAuthError(
          'Login Google dibatalkan. Klik tombol kembali jika ingin mengaktifkan sinkronisasi cloud.'
        );
      } else if (code === 'auth/popup-blocked') {
        setCloudAuthError(
          'Pop-up login Google diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.'
        );
      } else {
        setCloudAuthError(
          'Gagal menghubungkan akun Google. Pastikan koneksi internet stabil lalu coba lagi.'
        );
      }
    } finally {
      setCloudAuthLoading(false);
    }
  }, []);

  const handleDisconnectGoogle = useCallback(async () => {
    setCloudAuthLoading(true);
    setCloudAuthError('');
    try {
      await signOut(auth);
    } catch {
      setCloudAuthError('Gagal memutus sesi Google saat ini.');
    } finally {
      setCloudAuthLoading(false);
    }
  }, []);

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      soundEngine.playUiClick();
      if (tab === 'kuis' && !activeStudent) {
        setEntryStep('panduan');
        setActiveTab('panduan');
      } else {
        if (tab === 'panduan') {
          setEntryStep('panduan');
        }
        setActiveTab(tab);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeStudent]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      saveAudioMuted(next);
      if (!next) {
        soundEngine.playUiClick();
      }
      return next;
    });
  }, []);

  const handleToggleReadingMode = useCallback(() => {
    setReadingMode((prev) => {
      const next: ReadingComfortMode = prev === 'cosmic' ? 'cozy' : 'cosmic';
      saveReadingMode(next);
      return next;
    });
  }, []);

  const handleAttemptStudentLogin = useCallback(
    async (username: string): Promise<{ ok: boolean; error?: string }> => {
      const display = sanitizeDisplayUsername(username);
      if (display.length < 2) {
        soundEngine.playWrongBuzz();
        return {
          ok: false,
          error: 'Username minimal terdiri dari 2 huruf.',
        };
      }

      if (firebaseUser && firebaseUser.emailVerified) {
        if (!classroomSettings.quizAccessOpen) {
          soundEngine.playWrongBuzz();
          return {
            ok: false,
            error:
              'Akses masuk kuis sedang dijeda sementara oleh Guru Kelas. Tunggu instruksi Pak Ridwan.',
          };
        }

        try {
          const existingCloud = await fetchStudentOwnRecordCloud(firebaseUser.uid);
          if (existingCloud && existingCloud.status === 'Diblokir') {
            setStudents((prev) => {
              const merged = mergeStudentRecords([existingCloud], prev);
              saveStudentsToLocal(merged);
              void syncStudentsToDb(merged);
              return merged;
            });
            soundEngine.playWrongBuzz();
            return {
              ok: false,
              error:
                'Akun siswa ini sedang dinonaktifkan oleh Guru Kelas. Hubungi Pak Ridwan untuk mengaktifkan kembali.',
            };
          }

          if (classroomSettings.requireRegisteredStudent && !isFirebaseAdmin) {
            const allowed = await checkStudentAllowlistCloud(display);
            if (!allowed) {
              soundEngine.playWrongBuzz();
              return {
                ok: false,
                error:
                  'Nama siswa belum terdaftar di daftar kelas Guru. Minta Pak Ridwan menambahkan username Anda terlebih dahulu.',
              };
            }
          }

          const cloudStudent = await upsertStudentRecordCloud(firebaseUser.uid, display, 'Kelas V');
          syncedStudentUidRef.current = firebaseUser.uid;
          setStudents((prev) => {
            const merged = mergeStudentRecords([cloudStudent], prev);
            saveStudentsToLocal(merged);
            void syncStudentsToDb(merged);
            return merged;
          });
          setActiveStudentId(cloudStudent.id);
          setLastSavedUsername(cloudStudent.username);
          saveStudentName(cloudStudent.username);
          soundEngine.playUiClick();
          setActiveTab('kuis');
          window.scrollTo({ top: 0, behavior: 'auto' });
          return { ok: true };
        } catch (err) {
          console.error('Cloud student login error:', err);
          setCloudAuthError(
            'Koneksi cloud sedang terganggu. Menggunakan penyimpanan lokal sementara.'
          );
        }
      }

      const validation = validateStudentLoginAccess(username, students, classroomSettings);
      if (!validation.allowed) {
        soundEngine.playWrongBuzz();
        return {
          ok: false,
          error: validation.reason,
        };
      }

      const { students: nextStudents, student } = upsertStudentOnLogin(students, username);
      persistStudents(nextStudents);
      setActiveStudentId(student.id);
      setLastSavedUsername(student.username);
      saveStudentName(student.username);
      soundEngine.playUiClick();
      setActiveTab('kuis');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return { ok: true };
    },
    [firebaseUser, isFirebaseAdmin, students, classroomSettings, persistStudents]
  );

  const handleSwitchStudent = useCallback(() => {
    setActiveStudentId(null);
    setEntryStep('panduan');
    setActiveTab('panduan');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleAdminLogin = useCallback((username: string, password: string) => {
    const res = verifyTeacherLogin(username, password);
    if (res.ok && res.session) {
      setAdminSession(res.session);
      return { ok: true };
    }
    soundEngine.playWrongBuzz();
    return {
      ok: false,
      error: res.error ?? 'Gagal masuk ke Panel Admin.',
    };
  }, []);

  const handleAdminLogout = useCallback(() => {
    setAdminSession(null);
  }, []);

  const handleUpdateClassroomSettings = useCallback(
    (patch: Partial<ClassroomControlSettings>) => {
      setClassroomSettings((prev) => {
        const next: ClassroomControlSettings = {
          ...prev,
          ...patch,
          id: 'global',
          updatedAt: new Date().toISOString(),
        };
        saveClassroomSettingsToLocal(next);
        void saveClassroomSettingsToDb(next);
        if (isFirebaseAdmin) {
          void saveClassroomSettingsCloud(next).catch((err) =>
            console.error('Gagal menyimpan pengaturan kelas ke cloud:', err)
          );
        }
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const handleAddStudentByTeacher = useCallback(
    (payload: { username: string; kelas?: string; teacherNote?: string }) => {
      const res = addStudentByTeacher(students, payload);
      if (!res.ok) {
        soundEngine.playWrongBuzz();
        return { ok: false, error: res.error };
      }
      persistStudents(res.students);
      if (isFirebaseAdmin) {
        void addStudentByAdminCloud(payload).catch((err) =>
          console.error('Gagal mendaftarkan siswa ke cloud:', err)
        );
      }
      return { ok: true };
    },
    [students, persistStudents, isFirebaseAdmin]
  );

  const handleToggleStudentStatus = useCallback(
    (studentId: string, status: StudentAccountStatus) => {
      const next = updateStudentStatus(students, studentId, status);
      persistStudents(next);
      if (isFirebaseAdmin) {
        void updateStudentStatusCloud(studentId, status).catch((err) =>
          console.error('Gagal memperbarui status siswa di cloud:', err)
        );
      }
    },
    [students, persistStudents, isFirebaseAdmin]
  );

  const handleUpdateStudentNote = useCallback(
    (studentId: string, note: string) => {
      const next = updateStudentNote(students, studentId, note);
      persistStudents(next);
      if (isFirebaseAdmin) {
        void updateStudentNoteCloud(studentId, note).catch((err) =>
          console.error('Gagal memperbarui catatan guru di cloud:', err)
        );
      }
    },
    [students, persistStudents, isFirebaseAdmin]
  );

  const handleRemoveStudent = useCallback(
    (studentId: string) => {
      const target = students.find((s) => s.id === studentId);
      const next = removeStudentRecord(students, studentId);
      persistStudents(next);
      if (activeStudentId === studentId) {
        setActiveStudentId(null);
      }
      if (isFirebaseAdmin && target) {
        void removeStudentCloud(studentId, target.username).catch((err) =>
          console.error('Gagal menghapus siswa di cloud:', err)
        );
      }
    },
    [students, activeStudentId, persistStudents, isFirebaseAdmin]
  );

  const handleClearStudentResults = useCallback(
    (studentUsername: string) => {
      setRecentResults((prev) => {
        const next = removeResultsForStudent(prev, studentUsername);
        saveQuizResultsToLocal(next);
        void replaceQuizResultsInDb(next);
        return next;
      });
      if (isFirebaseAdmin) {
        void clearStudentResultsCloud(studentUsername).catch((err) =>
          console.error('Gagal menghapus nilai siswa di cloud:', err)
        );
      }
    },
    [isFirebaseAdmin]
  );

  const handleToggleChapterStudied = useCallback((chapterId: string) => {
    setStudyProgress((prev) => {
      const existing = prev[chapterId] ?? {
        chapterId,
        isStudied: false,
        masteredTerms: [],
        lastStudiedAt: new Date().toISOString(),
      };
      const updated: StudyProgressRecord = {
        ...existing,
        isStudied: !existing.isStudied,
        lastStudiedAt: new Date().toISOString(),
      };
      void saveStudyProgressRecord(updated);
      return {
        ...prev,
        [chapterId]: updated,
      };
    });
  }, []);

  const handleToggleTermMastered = useCallback((chapterId: string, term: string) => {
    setStudyProgress((prev) => {
      const existing = prev[chapterId] ?? {
        chapterId,
        isStudied: false,
        masteredTerms: [],
        lastStudiedAt: new Date().toISOString(),
      };
      const hasTerm = existing.masteredTerms.includes(term);
      const nextTerms = hasTerm
        ? existing.masteredTerms.filter((t) => t !== term)
        : [...existing.masteredTerms, term];

      const updated: StudyProgressRecord = {
        ...existing,
        masteredTerms: nextTerms,
        lastStudiedAt: new Date().toISOString(),
      };
      void saveStudyProgressRecord(updated);
      return {
        ...prev,
        [chapterId]: updated,
      };
    });
  }, []);

  const handleUpdateChapterDifficulty = useCallback(
    (chapterId: string, difficulty: DifficultyLevel) => {
      setChapterConfigs((prev) => {
        const current = prev[chapterId] ?? DEFAULT_CHAPTER_CONFIGS[chapterId];
        const nextChapter: ChapterConfig = {
          ...current,
          chapterId,
          difficulty,
        };
        const nextConfigs: Record<string, ChapterConfig> = {
          ...prev,
          [chapterId]: nextChapter,
        };
        saveChapterConfigsToLocal(nextConfigs);
        void syncChapterConfigsToDb(nextConfigs);
        if (isFirebaseAdmin) {
          void saveChapterConfigCloud(nextChapter).catch((err) =>
            console.error('Gagal menyimpan tingkat kesulitan BAB ke cloud:', err)
          );
        }
        return nextConfigs;
      });
    },
    [isFirebaseAdmin]
  );

  const handleToggleChapterStatus = useCallback(
    (chapterId: string, status: ChapterStatus) => {
      setChapterConfigs((prev) => {
        const current = prev[chapterId] ?? DEFAULT_CHAPTER_CONFIGS[chapterId];
        const nextChapter: ChapterConfig = {
          ...current,
          chapterId,
          status,
        };
        const nextConfigs: Record<string, ChapterConfig> = {
          ...prev,
          [chapterId]: nextChapter,
        };
        saveChapterConfigsToLocal(nextConfigs);
        void syncChapterConfigsToDb(nextConfigs);
        if (isFirebaseAdmin) {
          void saveChapterConfigCloud(nextChapter).catch((err) =>
            console.error('Gagal menyimpan status BAB ke cloud:', err)
          );
        }
        return nextConfigs;
      });
    },
    [isFirebaseAdmin]
  );

  const handleResetDefaultConfigs = useCallback(() => {
    const fresh = { ...DEFAULT_CHAPTER_CONFIGS };
    setChapterConfigs(fresh);
    saveChapterConfigsToLocal(fresh);
    void syncChapterConfigsToDb(fresh);
    if (isFirebaseAdmin) {
      void resetDefaultChapterConfigsCloud().catch((err) =>
        console.error('Gagal mereset konfigurasi BAB di cloud:', err)
      );
    }
  }, [isFirebaseAdmin]);

  const handleCompleteQuiz = useCallback(
    (result: QuizResult) => {
      const withOwner: QuizResult =
        firebaseUser && firebaseUser.emailVerified
          ? { ...result, ownerUid: firebaseUser.uid }
          : result;

      setRecentResults((prev) => {
        const next = [withOwner, ...prev].slice(0, 100);
        saveQuizResultsToLocal(next);
        return next;
      });
      void saveQuizResultToDb(withOwner);

      if (firebaseUser && firebaseUser.emailVerified) {
        syncedResultIdsRef.current.add(withOwner.id);
        void saveQuizResultCloud(firebaseUser.uid, withOwner).catch((err) =>
          console.error('Gagal mengirim hasil kuis ke cloud:', err)
        );
      }
    },
    [firebaseUser]
  );

  const handleClearResults = useCallback(() => {
    setRecentResults([]);
    setCloudLeaderboardResults([]);
    saveQuizResultsToLocal([]);
    void clearQuizResultsInDb();
    if (isFirebaseAdmin) {
      void clearAllResultsCloud().catch((err) =>
        console.error('Gagal menghapus seluruh hasil kuis di cloud:', err)
      );
    }
  }, [isFirebaseAdmin]);

  const handleGoToQuizFromMateri = useCallback(
    (chapterId: string) => {
      setPreselectedQuizChapterId(chapterId);
      if (!activeStudent) {
        setEntryStep('panduan');
        setActiveTab('panduan');
      } else {
        setActiveTab('kuis');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeStudent]
  );

  const handleOpenMateriChapter = useCallback((chapterId: string) => {
    setSelectedMateriChapterId(chapterId);
    setActiveTab('materi');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div
      className={`relative min-h-screen flex flex-col transition-colors duration-300 ${
        readingMode === 'cozy' && activeTab === 'materi'
          ? 'bg-[#12111d]'
          : 'bg-gradient-to-br from-[#0b0d17] via-[#141222] to-[#1c1220]'
      }`}
    >
      {/* Subtle Nusantara Geometric Pattern & Ambient Garuda/Merah-Putih Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0 nusantara-pattern"
      >
        <div className="absolute -top-36 -left-24 w-[460px] h-[460px] rounded-full bg-rose-600/20 blur-[125px]" />
        <div className="absolute top-1/3 -right-28 w-[430px] h-[430px] rounded-full bg-amber-500/15 blur-[125px]" />
        <div className="absolute -bottom-36 left-1/3 w-[380px] h-[380px] rounded-full bg-red-700/15 blur-[125px]" />
      </div>

      {/* Floating Glass Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        quizInProgress={quizInProgress}
        hasActiveStudent={Boolean(activeStudent)}
        isAdminLoggedIn={Boolean(adminSession)}
      />

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-14">
        {activeTab === 'panduan' && (
          <StudentEntryView
            initialStep={entryStep}
            activeStudent={activeStudent}
            lastSavedUsername={lastSavedUsername}
            classroomSettings={classroomSettings}
            chapterConfigs={chapterConfigs}
            chapters={CHAPTERS_DATA}
            recentResults={topScorersResults}
            totalChapters={CHAPTERS_DATA.length}
            cloudUserEmail={cloudUserEmail}
            cloudDisplayName={cloudDisplayName}
            cloudAuthLoading={cloudAuthLoading}
            cloudAuthError={cloudAuthError}
            onConnectGoogle={handleConnectGoogle}
            onDisconnectGoogle={handleDisconnectGoogle}
            onAttemptStudentLogin={handleAttemptStudentLogin}
            onContinueAsActiveStudent={() => {
              setActiveTab('kuis');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenMateri={() => handleSelectTab('materi')}
            onOpenAdminPanel={() => handleSelectTab('dashboard')}
            onPlayClick={() => soundEngine.playUiClick()}
          />
        )}

        {activeTab === 'materi' && (
          <MateriView
            chapters={CHAPTERS_DATA}
            selectedChapterId={selectedMateriChapterId}
            onSelectChapter={setSelectedMateriChapterId}
            studyProgress={studyProgress}
            onToggleChapterStudied={handleToggleChapterStudied}
            onToggleTermMastered={handleToggleTermMastered}
            readingMode={readingMode}
            onToggleReadingMode={handleToggleReadingMode}
            onGoToQuiz={handleGoToQuizFromMateri}
            onPlayClick={() => soundEngine.playUiClick()}
          />
        )}

        {activeTab === 'kuis' &&
          (activeStudent ? (
            <QuizZoneView
              chapters={CHAPTERS_DATA}
              chapterConfigs={chapterConfigs}
              activeStudent={activeStudent}
              classroomSettings={classroomSettings}
              recentResults={recentResults}
              leaderboardResults={topScorersResults}
              cloudUserEmail={cloudUserEmail}
              cloudAuthLoading={cloudAuthLoading}
              onConnectGoogle={handleConnectGoogle}
              onCompleteQuiz={handleCompleteQuiz}
              onQuizInProgressChange={setQuizInProgress}
              onOpenMateriChapter={handleOpenMateriChapter}
              onOpenGuide={() => {
                setEntryStep('panduan');
                setActiveTab('panduan');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              onSwitchStudent={handleSwitchStudent}
              preselectedChapterId={preselectedQuizChapterId}
            />
          ) : (
            <StudentEntryView
              initialStep="panduan"
              activeStudent={null}
              lastSavedUsername={lastSavedUsername}
              classroomSettings={classroomSettings}
              chapterConfigs={chapterConfigs}
              chapters={CHAPTERS_DATA}
              recentResults={topScorersResults}
              totalChapters={CHAPTERS_DATA.length}
              cloudUserEmail={cloudUserEmail}
              cloudDisplayName={cloudDisplayName}
              cloudAuthLoading={cloudAuthLoading}
              cloudAuthError={cloudAuthError}
              onConnectGoogle={handleConnectGoogle}
              onDisconnectGoogle={handleDisconnectGoogle}
              onAttemptStudentLogin={handleAttemptStudentLogin}
              onContinueAsActiveStudent={() => setActiveTab('kuis')}
              onOpenMateri={() => handleSelectTab('materi')}
              onOpenAdminPanel={() => handleSelectTab('dashboard')}
              onPlayClick={() => soundEngine.playUiClick()}
            />
          ))}

        {activeTab === 'dashboard' && (
          <AdminDashboardView
            adminSession={adminSession}
            onAdminLogin={handleAdminLogin}
            onAdminLogout={handleAdminLogout}
            chapters={CHAPTERS_DATA}
            chapterConfigs={chapterConfigs}
            onUpdateChapterDifficulty={handleUpdateChapterDifficulty}
            onToggleChapterStatus={handleToggleChapterStatus}
            onResetDefaults={handleResetDefaultConfigs}
            students={students}
            classroomSettings={classroomSettings}
            onUpdateClassroomSettings={handleUpdateClassroomSettings}
            onAddStudent={handleAddStudentByTeacher}
            onToggleStudentStatus={handleToggleStudentStatus}
            onUpdateStudentNote={handleUpdateStudentNote}
            onRemoveStudent={handleRemoveStudent}
            onClearStudentResults={handleClearStudentResults}
            recentResults={recentResults}
            onClearResults={handleClearResults}
            cloudUserEmail={cloudUserEmail}
            isFirebaseAdmin={isFirebaseAdmin}
            cloudAuthLoading={cloudAuthLoading}
            cloudAuthError={cloudAuthError}
            onConnectAdminGoogle={handleConnectGoogle}
            onDisconnectAdminGoogle={handleDisconnectGoogle}
            onPlayClick={() => soundEngine.playUiClick()}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-amber-400/15 py-4 px-4 sm:px-6 text-center text-xs text-slate-400">
        <span>
          Lumikuis · Pendidikan Pancasila Kelas V SD/MI · Sinkronisasi Cloud &amp; Progres Lokal
        </span>
      </footer>
    </div>
  );
}
