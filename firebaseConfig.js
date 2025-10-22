import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCqJdhSKN4y9xRAfu06bY0eumYVoKuIKk",
  authDomain: "bukutamusmpn5.firebaseapp.com",
  projectId: "bukutamusmpn5",
  storageBucket: "bukutamusmpn5.firebasestorage.app",
  messagingSenderId: "60506974061",
  appId: "1:60506974061:web:91cabbe48732cb77430364",
  measurementId: "G-Q0E7LPDVY2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
