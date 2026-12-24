import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyB8MAuxdyOBi_fbU_ZujxmhCvKHd2kaEpo",
    authDomain: "shaytee-s-treats.firebaseapp.com",
    projectId: "shaytee-s-treats",
    storageBucket: "shaytee-s-treats.firebasestorage.app",
    messagingSenderId: "118976617043",
    appId: "1:118976617043:web:ab2228773fd9140b3b44a6"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);