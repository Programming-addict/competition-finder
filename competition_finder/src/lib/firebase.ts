// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, doc, updateDoc, arrayUnion, arrayRemove, getDoc } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA4GrvhRkvIHXdXNVCXOqyQ0gLICMmotQ4",
  authDomain: "competition-finder-3fe6f.firebaseapp.com",
  projectId: "competition-finder-3fe6f",
  storageBucket: "competition-finder-3fe6f.firebasestorage.app",
  messagingSenderId: "445458814001",
  appId: "1:445458814001:web:d479f0b5b76ff43b9b7110",
  measurementId: "G-L1P66L6EK4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// `getAnalytics` touches `window` and must only run on the client.
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

// Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function signOutUser() {
  return signOut(auth);
}

export { onAuthStateChanged };

// Firestore
export const db = getFirestore(app);

export async function createPost(data: any) {
  const postsCol = collection(db, "posts");
  const doc = await addDoc(postsCol, {
    ...data,
    createdAt: serverTimestamp(),
  });
  return doc.id;
}

export function subscribeToPosts(callback: (posts: any[]) => void) {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const items: any[] = [];
    snap.forEach((d) => {
      const data = d.data();
      items.push({ id: d.id, ...data });
    });
    callback(items);
  });
}

export function subscribeToPost(postId: string, callback: (post: any | null) => void) {
  const ref = doc(db, "posts", postId);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      callback(null);
      return;
    }
    callback({ id: snap.id, ...(snap.data() as any) });
  });
}

export async function toggleInterest(postId: string, userId: string) {
  const ref = doc(db, "posts", postId);
  const snap = await getDoc(ref);
  const data = snap.data() as any;
  const has = data?.interested?.includes(userId);
  if (has) {
    await updateDoc(ref, { interested: arrayRemove(userId) });
  } else {
    await updateDoc(ref, { interested: arrayUnion(userId) });
  }
}

export async function addTeammateRequest(postId: string, request: any) {
  const ref = doc(db, "posts", postId);
  await updateDoc(ref, { teammateRequests: arrayUnion(request) });
}