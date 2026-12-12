import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCjAf1d7mScGun4_FzX0TbQCV72AHGQBbg",
  authDomain: "testgsss.firebaseapp.com",
  projectId: "testgsss",
  storageBucket: "testgsss.firebasestorage.app",
  messagingSenderId: "811805283482",
  appId: "1:811805283482:web:6b302deb722ba4b2ca7b23",
  measurementId: "G-8KMYYGMN5Y"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// 1. Save Result (Only 1 Write)
export async function saveExamResult(data) {
  return await addDoc(collection(db, "pariksha_parinam"), {
    ...data,
    jama_samay: serverTimestamp()
  });
}

// 2. Save/Update User Profile
export async function saveUserProfile(uid, profileData) {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) {
    await setDoc(userRef, profileData);
  }
}

// 3. Submit Feedback/Report
export async function submitFeedback(data) {
  return await addDoc(collection(db, "feedback"), {
    ...data,
    timestamp: serverTimestamp()
  });
}

export { app, auth, db, googleProvider, signInWithPopup };