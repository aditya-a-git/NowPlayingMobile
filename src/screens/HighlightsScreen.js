// src/screens/HighlightsScreen.js
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';

export default function HighlightsScreen() {
  
  // Since test-tier APIs rarely provide direct hotlinked MP4 highlight reels reliably, 
  // we deploy a robust placeholder system communicating to the user rather than an empty screen.
  const dummyHighlights = [
    { id: '1', title: 'Top 10 Goals of the Season', sport: 'Football', duration: '12:45', url: 'https://www.youtube.com/watch?v=d_kH1K9E44Q' },
    { id: '2', title: 'NBA Finals: Game 7 Full Recap', sport: 'Basketball', duration: '08:20', url: 'https://www.youtube.com/watch?v=8V-w6Qc7X8k' },
    { id: '3', title: 'Formula 1: Final Lap Overtake', sport: 'Formula 1', duration: '03:15', url: 'https://www.youtube.com/watch?v=34l-YgH161M' },
    { id: '4', title: 'T20 World Cup: Final Over Thriller', sport: 'Cricket', duration: '10:04', url: 'https://www.youtube.com/watch?v=PszB13c_tFE' }
  ];

  const handleOpenVideo = async (url) => {
    try {
      if (await Linking.canOpenURL(url)) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "Cannot open video link.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={dummyHighlights}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card}
            onPress={() => handleOpenVideo(item.url)}
          >
            <View style={styles.thumbnailPlaceholder}>
              <Ionicons name="play-circle" size={48} color={theme.colors.surface} />
            </View>
            <View style={styles.content}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.footer}>
                <Text style={styles.sportBadge}>{item.sport}</Text>
                <Text style={styles.duration}>{item.duration}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    ...theme.shadows.medium,
  },
  thumbnailPlaceholder: {
    height: 180,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.md,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sportBadge: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  duration: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
  }
});
