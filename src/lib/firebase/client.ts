// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore } from "firebase/firestore";
import { getDatabase } from 'firebase/database';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBu__I_mnapEqf1HCIfvFOHe7DkznF5_-M",
  authDomain: "triobotics-trio2015.firebaseapp.com",
  projectId: "triobotics-trio2015",
  storageBucket: "triobotics-trio2015.firebasestorage.app",
  messagingSenderId: "1988424187",
  appId: "1:1988424187:web:ff212376a1d461bb379b5e",
  measurementId: "G-NW8VPTY4JC"
};

// Initialize app only once
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with long polling to avoid WebSocket/connectivity issues
let db: ReturnType<typeof getFirestore>;
try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    experimentalAutoDetectLongPolling: false,
  });
} catch {
  // Already initialized — reuse existing instance
  db = getFirestore(app);
}

export { db };

export const auth = getAuth(app);

// Provide the Realtime Database instance for parts of the app that use it
export const database = getDatabase(app);