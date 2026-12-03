import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256Hex, verifyTeacherLogin } from './adminAuth';

test('sha256Hex matches standard SHA-256 vectors', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});

test('verifyTeacherLogin succeeds with valid Guru Kelas credentials', () => {
  const res = verifyTeacherLogin('Ridwan05', 'Ridwan_23140165');
  assert.equal(res.ok, true);
  assert.equal(res.session?.username, 'Ridwan05');
  assert.equal(res.session?.role, 'Guru Kelas');
});

test('verifyTeacherLogin trims username whitespace and rejects wrong credentials', () => {
  const okWithSpaces = verifyTeacherLogin('  Ridwan05  ', 'Ridwan_23140165');
  assert.equal(okWithSpaces.ok, true);

  const wrongUser = verifyTeacherLogin('Ridwan04', 'Ridwan_23140165');
  assert.equal(wrongUser.ok, false);
  assert.ok(wrongUser.error);

  const wrongPass = verifyTeacherLogin('Ridwan05', 'wrong_password');
  assert.equal(wrongPass.ok, false);
  assert.ok(wrongPass.error);

  const empty = verifyTeacherLogin('', '');
  assert.equal(empty.ok, false);
});
