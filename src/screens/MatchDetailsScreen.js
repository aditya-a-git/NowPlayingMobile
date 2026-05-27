// src/screens/MatchDetailsScreen.js
import React, { useState, useEffect, useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db, isFirebaseMocked } from '../config/firebaseConfig';
import { collection, addDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../styles/theme';

// Local mock database storage
let mockCommentsDatabase = [];

export default function MatchDetailsScreen({ route }) {
  const { match } = route.params;
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(true);

  // Normalize match parameters safely
  const homeTeamName = match.team1?.name || match.homeTeam || match.title || 'Home Team';
  const awayTeamName = match.team2?.name || match.awayTeam || '';
  const homeTeamScore = match.team1?.score !== undefined ? match.team1.score : (match.homeScore !== undefined ? match.homeScore : '-');
  const awayTeamScore = match.team2?.score !== undefined ? match.team2.score : (match.awayScore !== undefined ? match.awayScore : '-');
  const matchTime = match.time || 'Scheduled';
  const matchStatus = match.status || 'UPCOMING';

  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseMocked) {
      const fetchMockComments = () => {
        // Sort with newest items first (Index 0) to align with inverted FlatList expectations
        const filtered = mockCommentsDatabase
          .filter(c => c.matchId === match.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setComments(filtered);
        setLoadingComments(false);
      };

      fetchMockComments();
      const interval = setInterval(fetchMockComments, 1000);
      return () => clearInterval(interval);
    } else {
      try {
        const commentsRef = collection(db, 'comments');
        const q = query(
          commentsRef,
          where('matchId', '==', match.id),
          orderBy('createdAt', 'desc')
        );

        unsubscribe = onSnapshot(q, (snapshot) => {
          const fetchedComments = [];
          snapshot.forEach((doc) => {
            fetchedComments.push({ id: doc.id, ...doc.data() });
          });
          setComments(fetchedComments);
          setLoadingComments(false);
        }, (error) => {
          console.error("Error listening to live comments: ", error);
          setLoadingComments(false);
        });
      } catch (err) {
        console.error(err);
        setLoadingComments(false);
      }
    }

    return () => unsubscribe();
  }, [match.id]);

  const handlePostComment = async () => {
    if (!newComment.trim()) return;

    const commentText = newComment.trim();
    const tempId = 'temp-' + Date.now();
    
    const commentData = {
      matchId: match.id,
      userId: user?.uid || 'anonymous-uid',
      userEmail: user?.email || 'Anonymous',
      text: commentText,
      createdAt: new Date().toISOString(),
    };

    // OPTIMISTIC UPDATE: Prepend directly into local UI state array instantly
    setComments(prevComments => [{ id: tempId, ...commentData }, ...prevComments]);
    setNewComment('');

    try {
      if (isFirebaseMocked) {
        const mockDocId = 'mock-comment-' + Math.random().toString(36).substr(2, 9);
        // Add to global mock data store
        mockCommentsDatabase.unshift({ id: mockDocId, ...commentData });
      } else {
        // Send to remote production cloud firestore
        await addDoc(collection(db, 'comments'), commentData);
      }
    } catch (error) {
      console.error("Failed to post comment:", error);
      // Revert the optimistic UI update if the actual transaction fails
      setComments(prevComments => prevComments.filter(c => c.id !== tempId));
      setNewComment(commentText); // Restore input text
    }
  };

  const renderCommentItem = ({ item }) => (
    <View style={styles.commentCard}>
      <View style={styles.commentHeader}>
        <Text style={styles.commentUser} numberOfLines={1}>
          {item.userEmail.split('@')[0]}
        </Text>
        <Text style={styles.commentTime}>
          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <Text style={styles.commentText}>{item.text}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Match Context Summary Header */}
      <View style={styles.matchHeaderCard}>
        <View style={[styles.sportBadge, { backgroundColor: theme.colors.sportColors[match.sport] || theme.colors.primary }]}>
          <Text style={styles.sportText}>{match.sport}</Text>
        </View>
        
        <Text style={styles.matchTeams}>
          {awayTeamName ? `${homeTeamName} vs ${awayTeamName}` : homeTeamName}
        </Text>

        {awayTeamName && (
          <Text style={styles.matchScore}>{homeTeamScore} - {awayTeamScore}</Text>
        )}

        <View style={styles.timeStatusContainer}>
          <Text style={[styles.matchStatus, matchStatus === 'LIVE' && { color: theme.colors.secondary }]}>
            {matchStatus}
          </Text>
          <Text style={styles.matchTimeSeparator}>•</Text>
          <Text style={styles.matchTimeText}>{matchTime}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Live Fan Chat</Text>

      {/* Comments Feed Area */}
      {loadingComments && comments.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={renderCommentItem}
          contentContainerStyle={styles.commentsList}
          inverted={true} // Newest messages at index 0 remain pinned to the bottom near input box
          extraData={comments} // Forces re-render synchronization upon local array state update
          ListEmptyComponent={
            <Text style={styles.emptyComments}>No comments yet. Start the conversation!</Text>
          }
        />
      )}

      {/* Post Action Bar footer */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Write a comment..."
          placeholderTextColor={theme.colors.textMuted}
          value={newComment}
          onChangeText={setNewComment}
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={handlePostComment}>
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  matchHeaderCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    margin: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.light,
  },
  sportBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xs,
  },
  sportText: {
    color: '#fff',
    fontSize: theme.typography.sizes.xs,
    fontWeight: 'bold',
  },
  matchTeams: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
  },
  matchScore: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '900',
    color: theme.colors.text,
    marginVertical: theme.spacing.xs,
  },
  timeStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  matchStatus: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.success,
    fontWeight: '700',
  },
  matchTimeSeparator: {
    marginHorizontal: theme.spacing.xs,
    color: theme.colors.textMuted,
  },
  matchTimeText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: 'bold',
    color: theme.colors.textMuted,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentsList: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  commentCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginVertical: theme.spacing.xs,
    ...theme.shadows.light,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  commentUser: {
    fontWeight: 'bold',
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    flex: 1,
  },
  commentTime: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
  },
  commentText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text,
  },
  emptyComments: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xl,
    fontSize: theme.typography.sizes.sm,
    transform: [{ scaleY: -1 }] 
  },
  inputContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.pill,
    color: theme.colors.text,
    fontSize: theme.typography.sizes.md,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: theme.colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  }
});