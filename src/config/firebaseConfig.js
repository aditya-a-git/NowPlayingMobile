// src/config/firebaseConfig.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyBlV8IGZn6xLIdB7kyvV55bp8jAwlhliN0",
  authDomain: "nowplayingmobile.firebaseapp.com",
  projectId: "nowplayingmobile",
  storageBucket: "nowplayingmobile.firebasestorage.app",
  messagingSenderId: "247910491685",
  appId: "1:247910491685:web:8facdb432f09d91438c1cc",
  measurementId: "G-5QS17KG52B"
};

let app, auth, db;
export let isFirebaseMocked = false;

try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    if (Platform.OS === 'web') {
      auth = getAuth(app);
    } else {
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
      });
    }
  } else {
    app = getApp();
    auth = getAuth(app);
  }
  db = getFirestore(app);

  if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    // If we haven't set an API key, we mark it as mocked to avoid unhandled rejections
    isFirebaseMocked = true;
  }
} catch (error) {
  console.warn("Firebase initialization failed, falling back to mock mode.", error);
  isFirebaseMocked = true;
}

export { app, auth, db };
