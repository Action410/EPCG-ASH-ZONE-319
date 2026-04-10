/**
 * Firebase Configuration
 * EPCG Ashiaman Zone Children Ministry Platform
 * 
 * Simplified structure - No Firebase Auth required
 * Uses access code for admin
 */

// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCD-lVOF1BCWOTeVNou17mGgdNtXvU8S4o",
    authDomain: "epcg-ashiaman-zone.firebaseapp.com",
    projectId: "epcg-ashiaman-zone",
    storageBucket: "epcg-ashiaman-zone.firebasestorage.app",
    messagingSenderId: "3980363353",
    appId: "1:3980363353:web:fcfa9bf67447dda2f69348",
    measurementId: "G-5B4DK0804X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const db = getFirestore(app);
const storage = getStorage(app);

// Export initialized services for use in other modules
export { app, db, storage };

console.log('Firebase initialized successfully');
