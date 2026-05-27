// src/navigation/AppNavigator.js
import React, { useContext, useState } from 'react';
import { ActivityIndicator, View, TouchableOpacity, Modal, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthContext } from '../context/AuthContext';
import { theme } from '../styles/theme';

import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MatchDetailsScreen from '../screens/MatchDetailsScreen';
import SavedMatchesScreen from '../screens/SavedMatchesScreen';
import HighlightsScreen from '../screens/HighlightsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const styles = StyleSheet.create({
  dropdownOverlay: {
    flex: 1,
    // Transparent background so the user can click off to close
  },
  dropdownContent: {
    position: 'absolute',
    top: 60, // Positioned just below the header
    right: 16,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    minWidth: 180,
    ...theme.shadows.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  userEmail: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
  },
  logoutText: {
    color: theme.colors.danger,
    fontWeight: 'bold',
    marginLeft: theme.spacing.xs,
    fontSize: theme.typography.sizes.md,
  }
});

// Custom Header Right Icon to handle Profile/Logout Dropdown
function ProfileLogoutIcon() {
  const { user, logout } = useContext(AuthContext);
  const [dropdownVisible, setDropdownVisible] = useState(false);

  return (
    <>
      <TouchableOpacity onPress={() => setDropdownVisible(true)} style={{ marginRight: 16 }}>
        <Ionicons name="person-circle-outline" size={28} color={theme.colors.primary} />
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent={true}
        visible={dropdownVisible}
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableOpacity 
          style={styles.dropdownOverlay} 
          activeOpacity={1} 
          onPressOut={() => setDropdownVisible(false)} // Closes if tapped outside
        >
          <View style={styles.dropdownContent}>
            <Text style={styles.userEmail} numberOfLines={1} ellipsizeMode="tail">
              {user?.email || 'User'}
            </Text>
            
            <TouchableOpacity 
              style={styles.logoutBtn} 
              onPress={() => {
                setDropdownVisible(false);
                logout();
              }}
            >
              <Ionicons name="log-out-outline" size={20} color={theme.colors.danger} />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

function DashboardStack() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerStyle: { backgroundColor: theme.colors.surface }, 
        headerTintColor: theme.colors.primary,
        headerRight: () => <ProfileLogoutIcon />
      }}
    >
      <Stack.Screen name="Live Matches" component={DashboardScreen} />
      <Stack.Screen name="MatchDetails" component={MatchDetailsScreen} options={{ title: 'Match Details' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Saved') iconName = focused ? 'bookmark' : 'bookmark-outline';
          else if (route.name === 'Highlights') iconName = focused ? 'play-circle' : 'play-circle-outline';
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.primary,
        headerShown: true,
        headerRight: () => <ProfileLogoutIcon />
      })}
    >
      <Tab.Screen name="Home" component={DashboardStack} options={{ headerShown: false }} />
      <Tab.Screen name="Saved" component={SavedMatchesScreen} />
      <Tab.Screen name="Highlights" component={HighlightsScreen} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
