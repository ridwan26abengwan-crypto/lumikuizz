import type {
  ChapterConfig,
  ClassroomControlSettings,
  QuizResult,
  StudentRecord,
  StudyProgressRecord,
} from '../types/quiz';

const DB_NAME = 'LumikuisLearningDB';
const DB_VERSION = 2;
const STORE_PROGRESS = 'studyProgress';
const STORE_RESULTS = 'quizAttempts';
const STORE_CONFIGS = 'chapterConfigs';
const STORE_STUDENTS = 'students';
const STORE_CLASSROOM = 'classroomSettings';

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error('IndexedDB tidak tersedia di peramban ini.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
        db.createObjectStore(STORE_PROGRESS, { keyPath: 'chapterId' });
      }
      if (!db.objectStoreNames.contains(STORE_RESULTS)) {
        db.createObjectStore(STORE_RESULTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CONFIGS)) {
        db.createObjectStore(STORE_CONFIGS, { keyPath: 'chapterId' });
      }
      if (!db.objectStoreNames.contains(STORE_STUDENTS)) {
        db.createObjectStore(STORE_STUDENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CLASSROOM)) {
        db.createObjectStore(STORE_CLASSROOM, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Gagal membuka IndexedDB.'));
  });
}

export async function loadAllStudyProgress(): Promise<Record<string, StudyProgressRecord>> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_PROGRESS, 'readonly');
      const store = tx.objectStore(STORE_PROGRESS);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as StudyProgressRecord[]) || [];
        const recordMap: Record<string, StudyProgressRecord> = {};
        for (const item of list) {
          if (item && item.chapterId) {
            recordMap[item.chapterId] = item;
          }
        }
        resolve(recordMap);
      };
      req.onerror = () => resolve({});
      tx.oncomplete = () => db.close();
    });
  } catch {
    return {};
  }
}

export async function saveStudyProgressRecord(record: StudyProgressRecord): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_PROGRESS, 'readwrite');
      const store = tx.objectStore(STORE_PROGRESS);
      store.put(record);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function loadAllQuizResultsFromDb(): Promise<QuizResult[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RESULTS, 'readonly');
      const store = tx.objectStore(STORE_RESULTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as QuizResult[]) || [];
        list.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
        resolve(list);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveQuizResultToDb(result: QuizResult): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RESULTS, 'readwrite');
      const store = tx.objectStore(STORE_RESULTS);
      store.put(result);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function replaceQuizResultsInDb(results: QuizResult[]): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RESULTS, 'readwrite');
      const store = tx.objectStore(STORE_RESULTS);
      store.clear();
      for (const item of results) {
        store.put(item);
      }
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function clearQuizResultsInDb(): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RESULTS, 'readwrite');
      const store = tx.objectStore(STORE_RESULTS);
      store.clear();
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function syncChapterConfigsToDb(
  configs: Record<string, ChapterConfig>
): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CONFIGS, 'readwrite');
      const store = tx.objectStore(STORE_CONFIGS);
      for (const cfg of Object.values(configs)) {
        store.put(cfg);
      }
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function loadAllStudentsFromDb(): Promise<StudentRecord[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_STUDENTS, 'readonly');
      const store = tx.objectStore(STORE_STUDENTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as StudentRecord[]) || [];
        list.sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime());
        resolve(list);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function syncStudentsToDb(students: StudentRecord[]): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_STUDENTS, 'readwrite');
      const store = tx.objectStore(STORE_STUDENTS);
      store.clear();
      for (const student of students) {
        store.put(student);
      }
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function loadClassroomSettingsFromDb(): Promise<ClassroomControlSettings | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CLASSROOM, 'readonly');
      const store = tx.objectStore(STORE_CLASSROOM);
      const req = store.get('global');
      req.onsuccess = () => resolve((req.result as ClassroomControlSettings | undefined) ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function saveClassroomSettingsToDb(
  settings: ClassroomControlSettings
): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CLASSROOM, 'readwrite');
      const store = tx.objectStore(STORE_CLASSROOM);
      store.put(settings);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}
