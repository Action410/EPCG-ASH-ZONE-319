// src/screens/AdminScreen.js - Admin dashboard for mobile
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  FAB,
  Portal,
  Modal,
  TextInput,
  List,
  IconButton,
  useTheme,
  Chip,
} from 'react-native-paper';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

const AdminScreen = () => {
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats] = useState({
    totalTeachers: 0,
    presentToday: 0,
    totalChildren: 0,
    attendanceRate: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    subject: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const theme = useTheme();

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setRefreshing(true);
    await Promise.all([fetchTeachers(), fetchStats()]);
    setRefreshing(false);
  };

  const fetchTeachers = async () => {
    try {
      const snapshot = await firestore()
        .collection('teachers')
        .orderBy('createdAt', 'desc')
        .get();

      const teachersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTeachers(teachersData);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const fetchStats = async () => {
    try {
      // Get today's date
      const today = new Date().toISOString().split('T')[0];

      // Count teachers
      const teachersSnapshot = await firestore().collection('teachers').get();
      const totalTeachers = teachersSnapshot.size;

      // Get today's attendance
      const attendanceSnapshot = await firestore()
        .collection('attendance')
        .where('date', '==', today)
        .get();

      const attendanceData = attendanceSnapshot.docs.map((doc) => doc.data());
      const presentToday = attendanceData.filter((a) => a.status === 'present').length;
      const totalChildren = attendanceData.length;
      const attendanceRate = totalChildren > 0 
        ? Math.round((presentToday / totalChildren) * 100) 
        : 0;

      setStats({
        totalTeachers,
        presentToday,
        totalChildren,
        attendanceRate,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const addTeacher = async () => {
    if (!newTeacher.name || !newTeacher.email || !newTeacher.subject) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await firestore().collection('teachers').add({
        ...newTeacher,
        createdAt: firestore.FieldValue.serverTimestamp(),
        status: 'active',
      });

      // Reset form and close modal
      setNewTeacher({ name: '', email: '', subject: '', phone: '' });
      setModalVisible(false);
      
      // Refresh list
      fetchTeachers();
      Alert.alert('Success', 'Teacher added successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
    setLoading(false);
  };

  const deleteTeacher = (teacherId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this teacher?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await firestore().collection('teachers').doc(teacherId).delete();
              fetchTeachers();
              Alert.alert('Success', 'Teacher deleted');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const StatCard = ({ title, value, icon, color }) => (
    <Card style={[styles.statCard, { borderLeftColor: color }]}>
      <Card.Content style={styles.statContent}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          <Icon name={icon} size={24} color={color} />
        </View>
        <View>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadData} />
        }
      >
        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Dashboard Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Teachers"
              value={stats.totalTeachers}
              icon="account-group"
              color="#1565C0"
            />
            <StatCard
              title="Present Today"
              value={stats.presentToday}
              icon="check-circle"
              color="#4CAF50"
            />
            <StatCard
              title="Attendance Rate"
              value={`${stats.attendanceRate}%`}
              icon="chart-line"
              color="#FF9800"
            />
            <StatCard
              title="Children"
              value={stats.totalChildren}
              icon="account-child"
              color="#9C27B0"
            />
          </View>
        </View>

        {/* Teachers Section */}
        <View style={styles.teachersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Teachers</Text>
            <Text style={styles.count}>{teachers.length} total</Text>
          </View>

          {teachers.map((teacher) => (
            <Card key={teacher.id} style={styles.teacherCard}>
              <Card.Content>
                <View style={styles.teacherRow}>
                  <View style={styles.teacherInfo}>
                    <Text style={styles.teacherName}>{teacher.name}</Text>
                    <Text style={styles.teacherEmail}>{teacher.email}</Text>
                    <Chip style={styles.chip} compact>{teacher.subject || 'General'}</Chip>
                  </View>
                  <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => deleteTeacher(teacher.id)}
                    iconColor="#D32F2F"
                  />
                </View>
              </Card.Content>
            </Card>
          ))}

          {teachers.length === 0 && (
            <View style={styles.emptyState}>
              <Icon name="account-group" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No teachers yet</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => setModalVisible(true)}
        label="Add Teacher"
      />

      {/* Add Teacher Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Text style={styles.modalTitle}>Add New Teacher</Text>
          
          <TextInput
            label="Full Name *"
            value={newTeacher.name}
            onChangeText={(text) => setNewTeacher({ ...newTeacher, name: text })}
            mode="outlined"
            style={styles.modalInput}
          />
          
          <TextInput
            label="Email *"
            value={newTeacher.email}
            onChangeText={(text) => setNewTeacher({ ...newTeacher, email: text })}
            keyboardType="email-address"
            mode="outlined"
            style={styles.modalInput}
          />
          
          <TextInput
            label="Subject/Class *"
            value={newTeacher.subject}
            onChangeText={(text) => setNewTeacher({ ...newTeacher, subject: text })}
            mode="outlined"
            style={styles.modalInput}
            placeholder="e.g., Beginners, Primary"
          />
          
          <TextInput
            label="Phone"
            value={newTeacher.phone}
            onChangeText={(text) => setNewTeacher({ ...newTeacher, phone: text })}
            keyboardType="phone-pad"
            mode="outlined"
            style={styles.modalInput}
          />

          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setModalVisible(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={addTeacher}
              loading={loading}
              disabled={loading}
              style={styles.modalButton}
            >
              Save
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  statsContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    borderLeftWidth: 4,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statIcon: {
    padding: 8,
    borderRadius: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
  },
  teachersSection: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  count: {
    color: '#666',
  },
  teacherCard: {
    marginBottom: 8,
  },
  teacherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: '600',
  },
  teacherEmail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: '#e3f2fd',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    marginTop: 8,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalInput: {
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
  },
  modalButton: {
    minWidth: 100,
  },
});

export default AdminScreen;
