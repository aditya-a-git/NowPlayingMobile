// src/screens/MatchDetailsScreen.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { theme } from '../styles/theme';
import MatchCard from '../components/MatchCard';

export default function MatchDetailsScreen({ route }) {
  const { match } = route.params;

  return (
    <ScrollView style={styles.container}>
      <MatchCard match={match} />
      
      <View style={styles.detailsContainer}>
        <Text style={styles.sectionTitle}>Period-by-Period</Text>
        <Text style={styles.text}>Data unavailable for mock.</Text>

        <Text style={[styles.sectionTitle, { marginTop: theme.spacing.lg }]}>Live Comments</Text>
        <Text style={styles.text}>Comments feature is coming soon...</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  detailsContainer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
    ...theme.shadows.light,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
  },
  text: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.textMuted,
  }
});
