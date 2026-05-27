// src/components/MatchCard.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';

export default function MatchCard({ match, onPress, onSave, isSaved }) {
  const [saving, setSaving] = useState(false);

  const sportColor = theme.colors.sportColors[match.sport] || theme.colors.primary;

  const handleSave = async () => {
    setSaving(true);
    if (onSave) {
      await onSave(match);
    }
    setSaving(false);
  };

  const renderTeam = (team) => {
    if (!team) return null;
    return (
      <View style={styles.teamContainer}>
        <Image source={{ uri: team.logo || 'https://ui-avatars.com/api/?name=T' }} style={styles.teamLogo} />
        <Text style={styles.teamName} numberOfLines={1}>{team.name || 'Team'}</Text>
        <Text style={[styles.score, match.status === 'LIVE' && { color: sportColor }]}>{team.score ?? '-'}</Text>
      </View>
    );
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.8} 
      onPress={() => onPress && onPress(match)}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.sportDot, { backgroundColor: sportColor }]} />
          <Text style={styles.leagueText}>{match.league || match.sport}</Text>
        </View>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          {saving ? (
            <ActivityIndicator size="small" color={sportColor} />
          ) : (
            <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={22} color={sportColor} />
          )}
        </TouchableOpacity>
      </View>

      {/* Body Layout Switch */}
      {match.team1 || match.team2 ? (
        <View style={styles.matchBody}>
          {renderTeam(match.team1)}
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, match.status === 'LIVE' ? { backgroundColor: sportColor + '20' } : {}]}>
              {match.status === 'LIVE' && (
                <View style={[styles.liveDot, { backgroundColor: sportColor }]} />
              )}
              <Text style={[styles.statusText, match.status === 'LIVE' ? { color: sportColor } : {}]}>
                {match.status || 'UPCOMING'}
              </Text>
            </View>
            <Text style={styles.timeText}>{match.time}</Text>
          </View>
          
          {renderTeam(match.team2)}
        </View>
      ) : (
        <View style={styles.eventBody}>
          <Text style={styles.eventTitle}>{match.title || 'Special Event'}</Text>
          <Text style={styles.eventTime}>{match.time}</Text>
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
        <Text style={styles.locationText}>{match.location || 'TBD'}</Text>
      </View>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.medium,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sportDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: theme.spacing.sm,
  },
  leagueText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  matchBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  teamContainer: {
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.background,
  },
  teamName: {
    fontSize: theme.typography.sizes.md,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  score: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '900',
    color: theme.colors.text,
  },
  statusContainer: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    marginBottom: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: 'bold',
    color: theme.colors.textMuted,
  },
  timeText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    fontWeight: '500',
  },
  eventBody: {
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
  },
  eventTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  eventTime: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.primary,
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.sm,
  },
  locationText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    marginLeft: 4,
  },
  saveBtn: {
    padding: theme.spacing.xs,
  }
});