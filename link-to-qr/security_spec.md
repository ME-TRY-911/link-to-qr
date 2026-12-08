# Security Specification for Firestore Rules

## 1. Data Invariants
- A `UserProfile` document at `/users/{userId}` can ONLY be read or updated by the user whose Auth UID matches `{userId}`.
- Creation of `/users/{userId}` requires `request.auth.uid == userId` and valid email / name formats.
- A `SavedQr` document at `/users/{userId}/savedQrs/{qrId}` can ONLY be read, created, updated, or deleted by the user whose Auth UID strictly equals `{userId}`.
- Every `SavedQr` created must have its internal `userId` field match `request.auth.uid`.
- A `SharedPhoto` document at `/sharedPhotos/{photoId}` can be fetched by exact ID (`get`) by anyone scanning the QR code, while `list`, `create`, `update`, and `delete` require authentication and strict `ownerId == request.auth.uid` ownership.
- Every `SharedPhoto` `imageData` must be a valid JPEG/WebP/PNG base64 data URI bounded to `<= 900,000` bytes.
- A `SharedVideo` document at `/sharedVideos/{videoId}` can be fetched by exact ID (`get`) by anyone scanning the QR code, while `list`, `create`, `update`, and `delete` require authentication and strict `ownerId == request.auth.uid` ownership.
- Every `SharedVideo` `videoData` must be a valid MP4/WebM base64 data URI bounded to `<= 920,000` bytes.

## 2. Dirty Dozen Test Payloads
1. Unauthenticated read attempt on `/users/someUserUid`.
2. Unauthenticated create attempt on `/users/someUserUid`.
3. User A attempting to read `/users/UserB`.
4. User A attempting to update `/users/UserB` profile fields.
5. User A attempting to list saved QRs in `/users/UserB/savedQrs`.
6. User A attempting to create a saved QR inside `/users/UserB/savedQrs`.
7. User A attempting to delete a saved QR inside `/users/UserB/savedQrs`.
8. Creating a saved QR with an oversized payload string (>4096 chars).
9. Creating a saved QR where `userId` field inside payload does not match `{userId}` in path.
10. Injecting malicious/junk document ID in `/users/{userId}/savedQrs/{junkDocId}`, `/sharedPhotos/{junkDocId}`, or `/sharedVideos/{junkDocId}`.
11. Unauthenticated create or blanket `list` query on `/sharedPhotos` or `/sharedVideos`, or uploading non-media/HTML XSS payload in `imageData` / `videoData`.
12. User A attempting to update or delete a `/sharedPhotos/{photoId}` or `/sharedVideos/{videoId}` owned by User B, or injecting shadow fields.

## 3. Test Runner
Verified via security checks and unit validation before deployment.
