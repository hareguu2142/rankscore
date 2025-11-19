// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCdpEn6J-KopvJgT_PSRX5CrGiGCPsffhY",
    authDomain: "smartphone-record.firebaseapp.com",
    databaseURL: "https://smartphone-record-default-rtdb.firebaseio.com",
    projectId: "smartphone-record",
    storageBucket: "smartphone-record.firebasestorage.app",
    messagingSenderId: "247250988776",
    appId: "1:247250988776:web:ab669cf95c878b3969235d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db };
