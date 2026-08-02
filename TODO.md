# Online Sharing System — Implementation Checklist

Goal: Turn local-only personalization into a real online sharing system using
Firebase Firestore (database) + Cloudinary (photos & music hosting).
Firebase Storage has been **fully replaced by Cloudinary**.

## Steps
- [x] 1. Create `cloudinary.js` — Cloudinary config, unsigned-preset upload helper, data:/blob: → Blob conversion, media URL uploader
- [x] 2. Update `index.html` — load Firebase SDK (app + Firestore only, no Storage), load `cloudinary.js`, rewrite share modal (preparing/success/error states), add error screen, rename button to "Generate Share Link"
- [x] 3. Update `script.js` — `?id=` Firestore loading, upload via `uploadMediaToCloudinary`, publish flow, copy link, delete project, loading/error handling, boot changes, Cloudinary-aware error messages
- [x] 4. Update `firebase.js` — Firestore-only helpers (auto-ID, get, save, delete); Firebase Storage helpers removed
- [x] 5. Update `style.css` — share progress bar, share states, danger button, error screen styles
- [x] 6. Create `firestore.rules` security rules (Storage rules file kept as legacy only)
- [x] 7. Rewrite `README.md` — document Cloudinary setup (cloud name + unsigned preset) and remove Firebase Storage instructions
- [x] 8. Final review: cross-checked all ID references between `index.html`, `script.js`, `style.css`, `firebase.js`, and `cloudinary.js`; no stale `uploadMediaSource`/`firebase-storage` references remain; defaults load locally without Firebase (verified in code review). Real publish/load flow requires the user to paste Firebase credentials into `firebase.js` and Cloudinary credentials into `cloudinary.js` per `README.md`

