
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCIhSrwYEirmhRguTgOcEmwSaT3_9PP4zE",
  authDomain: "sreemeenakshi-tailoring.firebaseapp.com",
  projectId: "sreemeenakshi-tailoring",
  storageBucket: "sreemeenakshi-tailoring.firebasestorage.app",
  messagingSenderId: "208328154955",
  appId: "1:208328154955:web:c7e0290591547acc8c52ce"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
