
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDOTU5avbqcjTFmwfcfUIK4PEmAxXESIHE",
  authDomain: "eternsbooks.firebaseapp.com",
  projectId: "eternsbooks",
  storageBucket: "eternsbooks.firebasestorage.app",
  messagingSenderId: "738688230341",
  appId: "1:738688230341:web:065991eb05402a7fc1e1ac"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
