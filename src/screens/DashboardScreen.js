// src/screens/DashboardScreen.js
import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { theme } from '../styles/theme';
import { fetchLiveMatches } from '../services/liveSportsAPI';
import MatchCard from '../components/MatchCard';
import { AuthContext } from '../context/AuthContext';
import { db } from '../config/firebaseConfig';
import { doc, setDoc, deleteDoc, collection, onSnapshot } from 'firebase/firestore';

export default function DashboardScreen({ navigation }) {
  const [selectedSport, setSelectedSport] = useState('All');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const { user } = useContext(AuthContext);
  const [savedMatchIds, setSavedMatchIds] = useState(new Set());

  // Listen to user's saved matches in real-time
  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(collection(db, `saved_matches/${user.uid}/matches`), (snapshot) => {
      const ids = new Set();
      snapshot.forEach(doc => ids.add(doc.id));
      setSavedMatchIds(ids);
    }, (error) => {
      console.warn("Could not load saved matches subscription: ", error.message);
    });
    return unsubscribe;
  }, [user]);

  const handleSaveMatch = async (match) => {
    if (!user) return;
    const matchIdStr = match.id.toString();
    const matchRef = doc(db, `saved_matches/${user.uid}/matches`, matchIdStr);
    
    try {
      if (savedMatchIds.has(matchIdStr)) {
        await deleteDoc(matchRef);
      } else {
        await setDoc(matchRef, match);
      }
    } catch (e) {
      console.warn("Failed to save/unsave match: ", e.message);
    }
  };

  const loadMatches = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchLiveMatches();
      setMatches(data);
    } catch (e) {
      if (e.message.includes('Missing API Key')) {
        setErrorMsg('Please enter your Live API Key directly in src/services/liveSportsAPI.js to fetch real matches.');
      } else {
        setErrorMsg('Failed to fetch live matches. Rate limit or network error.');
      }
      setMatches([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  // Periodic polling for live scores
  useEffect(() => {
    const intervalId = setInterval(() => {
      loadMatches(true);
    }, 120000); // 120 seconds polling to respect strict rate limits
    return () => clearInterval(intervalId);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMatches(true);
  };

  // Dynamically generate tabs based strictly on the data fetched to strictly prevent empty tabs!
  const availableSports = ['All', ...Array.from(new Set(matches.map(m => m.sport)))].filter(Boolean);
  
  const displayedMatches = selectedSport === 'All' ? matches : matches.filter(m => m.sport === selectedSport);

  const renderSportSelector = () => (
    <View style={styles.selectorContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {availableSports.map(sport => {
          const isSelected = selectedSport === sport;
          return (
            <TouchableOpacity 
              key={sport}
              style={[
                styles.sportBadge, 
                isSelected && styles.sportBadgeSelected,
                { borderBottomColor: isSelected ? (theme.colors.sportColors[sport] || theme.colors.primary) : 'transparent' }
              ]}
              onPress={() => setSelectedSport(sport)}
            >
              <Text style={[styles.sportText, isSelected && styles.sportTextSelected]}>{sport}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderSportSelector()}
      
      {loading && matches.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={displayedMatches}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              {errorMsg ? (
                <Text style={[styles.emptyText, { color: theme.colors.danger, textAlign: 'center', padding: 20 }]}>{errorMsg}</Text>
              ) : (
                <Text style={styles.emptyText}>No live matches for {selectedSport}</Text>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <MatchCard
              match={item}
              isSaved={savedMatchIds.has(item.id.toString())}
              onPress={(match) => navigation.navigate('MatchDetails', { match })}
              onSave={handleSaveMatch}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  selectorContainer: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    ...theme.shadows.light,
  },
  sportBadge: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginRight: theme.spacing.sm,
    borderBottomWidth: 3,
  },
  sportBadgeSelected: {
    
  },
  sportText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontWeight: '500',
  },
  sportTextSelected: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  centered: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.sizes.md,
  }
});
