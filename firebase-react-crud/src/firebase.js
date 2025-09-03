// src/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";



 // 🚨 Export the storage instance

const firebaseConfig = {
  apiKey: "AIzaSyBVQnE32JXeKQ5zVG4N_PBps6mUhFvCF0Q",
  authDomain: "digital-timecapsule-8357f.firebaseapp.com",
  projectId: "digital-timecapsule-8357f",
  storageBucket: "digital-timecapsule-8357f.appspot.com", // ✅ this must be .appspot.com
  messagingSenderId: "1058904450954",
  appId: "1:1058904450954:web:bbe34f14b9bee8f9dd0a73",
  measurementId: "G-Y1LEXY4EZD"
};

const app = initializeApp(firebaseConfig);

// ✅ THESE EXPORTS ARE REQUIRED:
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
