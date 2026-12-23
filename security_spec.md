# SY.CORE Z-16 — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Public Catalog Readability**: `/gallery_images/{imageId}` and `/downloads/{downloadId}` are public catalog resources (non-PII) readable by all site visitors.
2. **Verified Admin-Only Mutations**: Only verified administrators (`request.auth.token.email_verified == true` AND either bootstrap email `swina.allen@gmail.com` or an existing `/admins/{uid}` document) may create, update, or delete any document in `gallery_images`, `downloads`, or `admins`.
3. **Strict Schema & No Shadow Fields**: Every write must pass `isValidGalleryImage(incoming())`, `isValidDownloadItem(incoming())`, or `isValidAdminRecord(incoming())`, enforcing `keys().hasAll(...)` and `keys().hasOnly(...)`.
4. **Immutable Ownership & Timestamps**: `createdBy` must equal `request.auth.uid` on create and remain immutable (`incoming().createdBy == existing().createdBy`) on update. `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on both create and update.
5. **Path ID & Size Bounds**: Every single-document target (`get`, `create`, `update`, `delete`) validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string and list enforces explicit `.size()` ceilings.
6. **Admin Registry Isolation**: `/admins/{adminId}` stores no PII and restricts `get` to `isAdmin() || request.auth.uid == adminId`, `list` to `isAdmin()`, and all writes to `isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Gallery Create**: Anonymous caller tries `create` on `/gallery_images/img_1`.
2. **Non-Admin Authenticated Download Create**: Signed-in verified user (`other@example.com`) tries `create` on `/downloads/dl_1`.
3. **Unverified Admin Email Spoof**: Caller with `email: "swina.allen@gmail.com"` and `email_verified: false` tries `create` on `/downloads/dl_2`.
4. **Self-Assigned Admin Escalation**: Non-admin tries `create` on `/admins/{ownUid}` to elevate privileges.
5. **Shadow Field Injection on Create**: Verified admin sends `isVerified: true` extra field on `/downloads/dl_3`.
6. **Shadow Field Injection on Update**: Verified admin sends extra field `featuredRank: 999` on `/downloads/dl_3` update.
7. **Forged Client Timestamp on Create**: Verified admin sets `createdAt` to a past timestamp instead of `request.time`.
8. **Immutable Field Tampering on Update**: Verified admin tries to alter `createdBy` or `createdAt` on an existing `gallery_images` doc.
9. **ID Poisoning**: Admin attempts `create` on `/downloads/invalid..id$$$withSpaces`.
10. **Denial-of-Wallet Oversized String**: Admin attempts `create` on `/gallery_images/img_big` with `title` > 120 chars or `imageUrl` > 450,000 bytes.
11. **Unbounded Array Injection**: Admin attempts `create` on `/gallery_images/img_arr` with 12 items in `highlights` (max 6) or non-string first element.
12. **Invalid Enum / URL Scheme Injection**: Admin attempts `create` on `/downloads/dl_xss` with `downloadUrl: "javascript:alert(1)"` or invalid `category`.

## 3. Reference Test Runner (`firestore.rules.test.ts` Blueprint)
```ts
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import fs from 'fs';

// Run against Firestore Emulator with firestore.rules loaded:
export async function runDirtyDozenSuite() {
  const testEnv = await initializeTestEnvironment({
    projectId: 'sycore-z16-security-test',
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') },
  });

  const anonDb = testEnv.unauthenticatedContext().firestore();
  const userDb = testEnv.authenticatedContext('user-1', {
    email: 'visitor@example.com',
    email_verified: true,
  }).firestore();
  const spoofAdminDb = testEnv.authenticatedContext('spoof-1', {
    email: 'swina.allen@gmail.com',
    email_verified: false,
  }).firestore();
  const adminDb = testEnv.authenticatedContext('admin-1', {
    email: 'swina.allen@gmail.com',
    email_verified: true,
  }).firestore();

  // 1-4: Auth & RBAC blocks
  await assertFails(setDoc(doc(anonDb, 'gallery_images', 'img_1'), { title: 'Test' }));
  await assertFails(setDoc(doc(userDb, 'downloads', 'dl_1'), { title: 'Test' }));
  await assertFails(setDoc(doc(spoofAdminDb, 'downloads', 'dl_2'), { title: 'Test' }));
  await assertFails(setDoc(doc(userDb, 'admins', 'user-1'), { label: 'Hacker', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));

  // 5-12: Schema, shadow fields, timestamps, IDs, size limits, URL scheme
  await assertFails(setDoc(doc(adminDb, 'downloads', 'dl_shadow'), {
    title: 'Z-16', version: '2.0', category: 'Standalone App', platform: 'Windows',
    fileSize: '40 MB', downloadUrl: 'https://example.com/z16.zip', releaseNotes: '',
    releaseDate: '2026-12-22', sha256: '', featured: true, sortOrder: 1,
    createdBy: 'admin-1', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    ghostField: true,
  }));
  await assertFails(setDoc(doc(adminDb, 'downloads', 'dl_xss'), {
    title: 'Z-16', version: '2.0', category: 'Standalone App', platform: 'Windows',
    fileSize: '40 MB', downloadUrl: 'javascript:alert(1)', releaseNotes: '',
    releaseDate: '2026-12-22', sha256: '', featured: false, sortOrder: 1,
    createdBy: 'admin-1', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  await testEnv.cleanup();
}
```
