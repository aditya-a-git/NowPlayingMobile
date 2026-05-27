// src/screens/SavedMatchesScreen.js
import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { collection, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db, isFirebaseMocked } from '../config/firebaseConfig';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../styles/theme';
import MatchCard from '../components/MatchCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SavedMatchesScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [savedMatches, setSavedMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    let unsubscribe = () => {};

    if (isFirebaseMocked) {
      const fetchMockSavedMatches = async () => {
        try {
          const storageKey = `mock_saved_matches_${user.uid}`;
          const currentSavedStr = await AsyncStorage.getItem(storageKey);
          if (currentSavedStr) {
            setSavedMatches(JSON.parse(currentSavedStr));
          } else {
            setSavedMatches([]);
          }
        } catch (e) {
          console.warn("Error reading mock saved matches: ", e);
        } finally {
          setLoading(false);
        }
      };

      fetchMockSavedMatches();
      const interval = setInterval(fetchMockSavedMatches, 1000);
      return () => clearInterval(interval);

    } else {
      unsubscribe = onSnapshot(collection(db, `saved_matches/${user.uid}/matches`), (snapshot) => {
        const matches = [];
        snapshot.forEach(doc => {
          const data = doc.data();
          if (data && data.id) {
            matches.push(data);
          }
        });
        setSavedMatches(matches);
        setLoading(false);
      }, (error) => {
        console.warn("Error fetching saved matches from Firestore: ", error);
        setLoading(false);
      });
    }

    return unsubscribe;
  }, [user]);

  const handleUnsaveMatch = async (match) => {
    if (!user || !match || !match.id) return;
    const matchIdStr = match.id.toString();

    try {
      if (isFirebaseMocked) {
        const storageKey = `mock_saved_matches_${user.uid}`;
        const currentSavedStr = await AsyncStorage.getItem(storageKey);
        if (currentSavedStr) {
          const currentSaved = JSON.parse(currentSavedStr);
          const updatedSaved = currentSaved.filter(m => m.id && m.id.toString() !== matchIdStr);
          await AsyncStorage.setItem(storageKey, JSON.stringify(updatedSaved));
          setSavedMatches(updatedSaved);
        }
      } else {
        const matchRef = doc(db, `saved_matches/${user.uid}/matches`, matchIdStr);
        await deleteDoc(matchRef);
      }
    } catch (e) {
      console.warn("Failed to remove saved match: ", e.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={savedMatches}
        keyExtractor={item => (item.id ? item.id.toString() : Math.random().toString())}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            isSaved={true}
            onPress={(clickedMatch) => navigation.navigate('Home', { screen: 'MatchDetails', params: { match: clickedMatch } })}
            onSave={handleUnsaveMatch} 
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't saved any matches yet.</Text>
            <Text style={styles.emptySubtext}>Click the bookmark icon on any match to save it here for quick access!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  }
});