// App.js - Entry point for EPCG Mobile App
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

// Firebase initialization
import './src/services/firebase';

const theme = {
  colors: {
    primary: '#1565C0',
    accent: '#D32F2F',
    background: '#f8f9fa',
    surface: '#ffffff',
    text: '#333333',
    error: '#D32F2F',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <AppNavigator />
          <StatusBar style="auto" />
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
