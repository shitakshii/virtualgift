/* ============================================================
   firebase.js — Firebase configuration and helpers
   ------------------------------------------------------------
   This project uses Firebase FIRESTORE for the database only.
   Photos and music are hosted on CLOUDINARY (see cloudinary.js);
   Firebase Storage is NOT used.

   To enable online sharing:
     1. Create a free project at https://console.firebase.google.com
     2. Add a Web App → copy the config values.
     3. Enable Firestore Database from the console.
     4. Paste your values into FIREBASE_CONFIG below.
     5. Set up Cloudinary in cloudinary.js (cloud name + preset).
     6. Deploy the site to a static host (Netlify, Vercel,
        GitHub Pages, etc.) so Firestore is reachable.
   ============================================================ */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB2e3oO91W9wnWaT81QiGSp2E49w3rRneQ",
  authDomain: "friendship-day-website-28b2f.firebaseapp.com",
  projectId: "friendship-day-website-28b2f",
  messagingSenderId: "929034372097",
  appId: "1:929034372097:web:35b9839fc97f73ee3aec00",
};

let _firebaseApp = null;
let _firestoreDb = null;

/* True when the developer has pasted real Firebase credentials. */
function isFirebaseConfigured() {
  return Object.values(FIREBASE_CONFIG).every(
    (v) => typeof v === "string" && v && !/^YOUR_/.test(v)
  );
}

/* Initialize the Firebase SDK (safe to call multiple times). */
function initFirebase() {
  if (_firebaseApp) return _firebaseApp;
  if (typeof firebase === "undefined") {
    console.warn("Firebase SDK is not loaded. Check the scripts in index.html.");
    return null;
  }
  try {
    _firebaseApp = firebase.initializeApp(FIREBASE_CONFIG);
    _firestoreDb = firebase.firestore(_firebaseApp);
    return _firebaseApp;
  } catch (err) {
    console.error("Firebase initialization failed:", err);
    return null;
  }
}

function getFirestore() {
  return _firestoreDb || (initFirebase() && _firestoreDb);
}

/* Server timestamp for Firestore document fields. */
function serverTimestamp() {
  return firebase.firestore.FieldValue.serverTimestamp();
}

/* ============================================================
   FIRESTORE HELPERS
   ============================================================ */

/* Create a document reference with an auto-generated ID (no write yet). */
function createProjectRef() {
  const db = getFirestore();
  return db.collection("projects").doc();
}

/* Fetch a project document by ID → returns the config object or null. */
async function getProjectFromFirestore(docId) {
  const db = getFirestore();
  const snap = await db.collection("projects").doc(docId).get();
  if (!snap.exists) return null;
  const data = snap.data();
  return data && data.config ? data.config : null;
}

/* Persist the full project document. */
async function saveProjectToFirestore(docRef, projectData) {
  return docRef.set(projectData);
}

/* Permanently delete a project document.
   (Media lives on Cloudinary, so only the Firestore document is
   removed here — the share link stops working immediately.) */
async function deleteProjectFromFirestore(docId) {
  const db = getFirestore();
  await db.collection("projects").doc(docId).delete();
}

