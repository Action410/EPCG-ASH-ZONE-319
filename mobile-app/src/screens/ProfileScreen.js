// src/screens/ProfileScreen.js - User profile screen
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Text,
  Card,
  Button,
  Avatar,
  List,
  useTheme,
  Divider,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

const ProfileScreen = () => {
  const { user, userRole, logout } = useAuth();
  const theme = useTheme();

  const handleLogout = async () => {
    await logout();
  };

  const roleLabel = userRole === 'admin' ? 'Administrator' : 'Teacher';
  const roleColor = userRole === 'admin' ? '#1565C0' : '#4CAF50';

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <Card style={styles.headerCard}>
        <Card.Content style={styles.headerContent}>
          <Avatar.Text
            size={80}
            label={user?.name?.charAt(0) || 'U'}
            style={[styles.avatar, { backgroundColor: roleColor }]}
            labelStyle={styles.avatarLabel}
          />
          <Text style={styles.name}>{user?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: roleColor + '20' }]}>
            <Text style={[styles.roleText, { color: roleColor }]}>
              <Icon name={userRole === 'admin' ? 'shield-account' : 'teach'} size={14} /> {roleLabel}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Account Info */}
      <Card style={styles.infoCard}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Account Information</Text>
          
          <List.Item
            title="Name"
            description={user?.name}
            left={(props) => <List.Icon {...props} icon="account" />}
          />
          <Divider />
          
          <List.Item
            title="Email"
            description={user?.email}
            left={(props) => <List.Icon {...props} icon="email" />}
          />
          <Divider />
          
          <List.Item
            title="Role"
            description={roleLabel}
            left={(props) => <List.Icon {...props} icon="badge-account" />}
          />
          <Divider />
          
          <List.Item
            title="UID"
            description={user?.uid}
            left={(props) => <List.Icon {...props} icon="identifier" />}
            descriptionNumberOfLines={1}
          />
        </Card.Content>
      </Card>

      {/* Ministry Info */}
      <Card style={styles.infoCard}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Ministry</Text>
          
          <List.Item
            title="EPCG Ashiaman Zone"
            description="Children Ministry"
            left={(props) => <List.Icon {...props} icon="church" />}
          />
          <Divider />
          
          <List.Item
            title="Support"
            description="contact@epcgashiaman.org"
            left={(props) => <List.Icon {...props} icon="help-circle" />}
          />
        </Card.Content>
      </Card>

      {/* Logout Button */}
      <Button
        mode="contained"
        onPress={handleLogout}
        style={styles.logoutButton}
        icon="logout"
        buttonColor="#D32F2F"
      >
        Logout
      </Button>

      <Text style={styles.version}>Version 1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
  },
  headerContent: {
    alignItems: 'center',
    padding: 24,
  },
  avatar: {
    marginBottom: 16,
  },
  avatarLabel: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  roleBadge: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoCard: {
    margin: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  logoutButton: {
    margin: 16,
    marginTop: 8,
    marginBottom: 32,
  },
  version: {
    textAlign: 'center',
    color: '#999',
    marginBottom: 32,
  },
});

export default ProfileScreen;
