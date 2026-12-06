import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDZ7_C9jzq9xelPu1jbuylby6VuWTGSnIU",
  authDomain: "zippy-app-a5e6b.firebaseapp.com",
  projectId: "zippy-app-a5e6b",
  storageBucket: "zippy-app-a5e6b.firebasestorage.app",
  messagingSenderId: "307902699049",
  appId: "1:307902699049:web:e4573aedc413b704372e38"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  const gUser = result.user;
  return {
    name: gUser.displayName || "Zippy User",
    email: gUser.email || "",
    phone: gUser.phoneNumber || "",
    photo: gUser.photoURL || "",
    uid: gUser.uid,
    provider: "google"
  };
};

export const logoutFirebase = async () => {
  try {
    await signOut(auth);
  } catch (err) {
    console.error("Logout error:", err);
  }
};