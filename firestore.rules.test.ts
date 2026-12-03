import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules enforces global safety net, verified email, admin checks, and strict keys', () => {
  assert.match(rulesContent, /rules_version = '2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /request\.auth\.token\.email == 'rdwanwannn@gmail\.com'/);
  assert.match(rulesContent, /isValidId\(/);
  assert.match(rulesContent, /existsAfter\(/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
});

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  const paths = Object.keys(blueprint.firestore);
  for (const collectionPath of paths) {
    const rootSegment = collectionPath.split('/').filter(Boolean)[0];
    assert.ok(
      rulesContent.includes(`match /${rootSegment}/`),
      `firestore.rules must secure collection /${rootSegment}`
    );
  }
});

test('firestore.rules forbids blanket list reads and enforces request.time on timestamps', () => {
  assert.equal(/allow\s+(read|list)\s*:\s*if\s+(true|isSignedIn\(\))\s*;/.test(rulesContent), false);
  assert.match(rulesContent, /incoming\(\)\.completedAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /data\.percentageScore <= 90/);
  assert.match(rulesContent, /data\.answers\.size\(\) <= 10/);
});
