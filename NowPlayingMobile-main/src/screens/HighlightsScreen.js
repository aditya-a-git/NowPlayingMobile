// src/screens/HighlightsScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, SafeAreaView, Image } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';

// HELPER: Automatically extracts the 11-character YouTube ID from ANY standard or embed link
const extractYoutubeId = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export default function HighlightsScreen() {
  const [activeVideoId, setActiveVideoId] = useState(null);
  
  // Your exact original data array - no need to manually change the URLs!
  const dummyHighlights = [
    { id: '1', title: 'Top Goals of the Season', sport: 'Football', duration: '08:34', url: 'https://www.youtube.com/embed/HfJh-m0MVkU?si=O85xgiuvYhs1Ha7E' },
    { id: '2', title: 'NBA Recap: Knicks vs Cavaliers', sport: 'Basketball', duration: '04:04', url: 'https://www.youtube.com/embed/JOXZ0P6hZ3Q?si=Aie1JLvlbkQR_LY7' },
    { id: '3', title: 'Formula 1: First look at the SF-26', sport: 'Formula 1', duration: '01:02', url: 'https://www.youtube.com/embed/mLkFAJyu3tI?si=a8hyqm6tse60VIyC' },
    { id: '4', title: 'Ben Stokes:Stunning knock at Headingly', sport: 'Cricket', duration: '18:37', url: 'https://www.youtube.com/embed/wamtTEVFDiA?si=pbO4Ud_WliZWAfry' }
  ];

  // Generates a local HTML string to force the video to play strictly INSIDE the webview component
  const generateVideoHtml = (videoId) => `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <style>
          body { margin: 0; padding: 0; background-color: #000; display: flex; justify-content: center; align-items: center; height: 100vh; }
          iframe { width: 100vw; height: 100vh; border: none; }
        </style>
      </head>
      <body>
        <iframe 
          referrerpolicy="strict-origin-when-cross-origin"
          src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&origin=https://www.youtube-nocookie.com" 
          allow="autoplay; fullscreen" 
          allowfullscreen>
        </iframe>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <FlatList
        data={dummyHighlights}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const videoId = extractYoutubeId(item.url);
          // Fetches the highest quality default thumbnail directly from YouTube's image server
          const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

          return (
            <TouchableOpacity 
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => setActiveVideoId(videoId)}
            >
              <View style={styles.thumbnailContainer}>
                {videoId ? (
                  <Image 
                    source={{ uri: thumbnailUrl }}
                    style={styles.thumbnailImage}
                  />
                ) : (
                  <View style={styles.placeholderFallback} />
                )}
                
                {/* Play Button Overlay */}
                <View style={styles.playOverlay}>
                  <Ionicons name="play-circle" size={54} color="rgba(255, 255, 255, 0.9)" />
                </View>
              </View>

              <View style={styles.content}>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.footer}>
                  <Text style={styles.sportBadge}>{item.sport}</Text>
                  <Text style={styles.duration}>{item.duration}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* In-App Video Player Overlay */}
      <Modal
        visible={!!activeVideoId}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveVideoId(null)}
      >
        <SafeAreaView style={styles.modalBackground}>
          <View style={styles.modalContent}>
            
            {/* Top Bar with Close Button */}
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setActiveVideoId(null)}
              >
                <Ionicons name="close" size={28} color="#FFF" />
              </TouchableOpacity>
            </View>

            {/* Video Player */}
            {activeVideoId && (
              <View style={styles.videoWrapper}>
                <WebView
                  style={styles.videoPlayer}
                  source={{ html: generateVideoHtml(activeVideoId),
                    baseUrl: 'https://www.youtube-nocookie.com'
                   }}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  allowsInlineMediaPlayback={true} // CRITICAL: Forces inline playback on iOS
                  mediaPlaybackRequiresUserAction={false} // Allows autoplay to work
                  bounces={false}
                  scrollEnabled={false}
                />
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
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
  thumbnailContainer: {
    height: 180,
    backgroundColor: '#000',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)', 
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
  },
  
  // Modal Styles
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  closeButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  videoWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  videoPlayer: {
    flex: 1,
    backgroundColor: '#000',
    opacity: 0.99, // Hack to fix a known crash on Android hardware acceleration
  },
});