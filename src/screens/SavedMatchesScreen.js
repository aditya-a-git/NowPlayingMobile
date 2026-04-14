// src/screens/SavedMatchesScreen.js
import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { collection, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../styles/theme';
import MatchCard from '../components/MatchCard';

export default function SavedMatchesScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [savedMatches, setSavedMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    // Listen to real-time updates of the user's saved matches
    const unsubscribe = onSnapshot(collection(db, `saved_matches/${user.uid}/matches`), (snapshot) => {
      const matches = [];
      snapshot.forEach(doc => {
        matches.push(doc.data());
      });
      // Sort by date/time locally if needed, but returning as-is for now
      setSavedMatches(matches);
      setLoading(false);
    }, (error) => {
      console.warn("Error fetching saved matches: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const handleUnsaveMatch = async (match) => {
    if (!user) return;
    try {
      const matchRef = doc(db, `saved_matches/${user.uid}/matches`, match.id.toString());
      await deleteDoc(matchRef);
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
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            isSaved={true} // Naturally true because it's in the saved list
            onPress={(match) => navigation.navigate('DashboardStack', { screen: 'MatchDetails', params: { match } })}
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
