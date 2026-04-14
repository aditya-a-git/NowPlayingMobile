// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseMocked } from '../config/firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseMocked) {
      // Mock auth initialization
      const checkMockAuth = async () => {
        try {
          const userStr = await AsyncStorage.getItem('mock_user');
          if (userStr) {
            setUser(JSON.parse(userStr));
          }
        } catch (e) {
          console.error(e);
        }
        setLoading(false);
      };
      checkMockAuth();
      return () => {}; // Cleanup mock
    } else {
      // Real Firebase listener
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          // Fetch additional profile data from Firestore if needed
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    }
  }, []);

  const login = async (email, password) => {
    if (isFirebaseMocked) {
      const mockUser = { uid: 'mock-123', email };
      await AsyncStorage.setItem('mock_user', JSON.stringify(mockUser));
      setUser(mockUser);
      return mockUser;
    } else {
      return await signInWithEmailAndPassword(auth, email, password);
    }
  };

  const signup = async (email, password) => {
    if (isFirebaseMocked) {
      const mockUser = { uid: 'mock-123', email };
      await AsyncStorage.setItem('mock_user', JSON.stringify(mockUser));
      setUser(mockUser);
      return mockUser;
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Automatically initialize Firestore data model on user creation
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        createdAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'preferences', userCredential.user.uid), {
        defaultSport: 'Football',
        theme: 'dark',
        notifications: true
      });
      return userCredential;
    }
  };

  const logout = async () => {
    if (isFirebaseMocked) {
      await AsyncStorage.removeItem('mock_user');
      setUser(null);
    } else {
      await signOut(auth);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
