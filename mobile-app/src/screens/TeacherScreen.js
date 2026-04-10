// src/screens/TeacherScreen.js - Teacher attendance marking screen
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  List,
  Chip,
  useTheme,
  IconButton,
} from 'react-native-paper';
import firestore from '@react-native-firebase/firestore';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

const TeacherScreen = () => {
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [childName, setChildName] = useState('');
  const [childClass, setChildClass] = useState('');
  const [status, setStatus] = useState('present');
  const [attendanceList, setAttendanceList] = useState([]);
  const [queue, setQueue] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const { user } = useAuth();
  const theme = useTheme();

  const classes = [
    { label: 'Beginners (3-5)', value: 'Beginners' },
    { label: 'Primary (6-8)', value: 'Primary' },
    { label: 'Juniors (9-12)', value: 'Juniors' },
    { label: 'Teens (13-17)', value: 'Teens' },
  ];

  const statuses = [
    { label: 'Present', value: 'present', color: '#4CAF50' },
    { label: 'Absent', value: 'absent', color: '#D32F2F' },
  ];

  useEffect(() => {
    loadAttendance();
  }, [date]);

  const loadAttendance = async () => {
    const dateStr = date.toISOString().split('T')[0];
    
    try {
      const snapshot = await firestore()
        .collection('attendance')
        .where('date', '==', dateStr)
        .orderBy('childName')
        .get();

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        isSaved: true,
      }));

      setAttendanceList(data);
    } catch (error) {
      console.error('Error loading attendance:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAttendance();
    setRefreshing(false);
  };

  const addToQueue = () => {
    if (!childName.trim()) {
      Alert.alert('Error', 'Please enter child name');
      return;
    }
    if (!childClass) {
      Alert.alert('Error', 'Please select a class');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      childName: childName.trim(),
      class: childClass,
      status,
      date: date.toISOString().split('T')[0],
      isSaved: false,
    };

    setQueue([...queue, newItem]);
    setChildName('');
    setChildClass('');
  };

  const removeFromQueue = (id) => {
    setQueue(queue.filter((item) => item.id !== id));
  };

  const saveAll = async () => {
    if (queue.length === 0) {
      Alert.alert('Info', 'No new attendance to save');
      return;
    }

    setSaving(true);
    try {
      const batch = firestore().batch();

      for (const item of queue) {
        const docRef = firestore().collection('attendance').doc();
        batch.set(docRef, {
          childName: item.childName,
          class: item.class,
          status: item.status,
          date: item.date,
          markedBy: user.name || user.email,
          createdAt: firestore.FieldValue.serverTimestamp(),
          time: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }

      await batch.commit();
      
      setQueue([]);
      await loadAttendance();
      Alert.alert('Success', `${queue.length} attendance records saved`);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
    setSaving(false);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      setQueue([]); // Clear queue when date changes
    }
  };

  const getStats = () => {
    const allItems = [...attendanceList, ...queue];
    const present = allItems.filter((i) => i.status === 'present').length;
    const absent = allItems.filter((i) => i.status === 'absent').length;
    return { present, absent, total: allItems.length };
  };

  const stats = getStats();
  const allItems = [...attendanceList, ...queue];

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header Card */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text style={styles.welcomeText}>Mark Attendance</Text>
            
            {/* Date Picker */}
            <Button
              mode="outlined"
              onPress={() => setShowDatePicker(true)}
              icon="calendar"
              style={styles.dateButton}
            >
              {date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Button>

            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={[styles.statBox, { backgroundColor: '#e8f5e9' }]}>
                <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {stats.present}
                </Text>
                <Text style={styles.statLabel}>Present</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: '#ffebee' }]}>
                <Text style={[styles.statNumber, { color: '#D32F2F' }]}>
                  {stats.absent}
                </Text>
                <Text style={styles.statLabel}>Absent</Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: '#e3f2fd' }]}>
                <Text style={[styles.statNumber, { color: '#1565C0' }]}>
                  {stats.total}
                </Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Add Form */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.formTitle}>Add Child</Text>
            
            <TextInput
              label="Child's Name"
              value={childName}
              onChangeText={setChildName}
              mode="outlined"
              style={styles.input}
              placeholder="Enter full name"
            />

            <Text style={styles.label}>Class</Text>
            <View style={styles.chipGroup}>
              {classes.map((cls) => (
                <Chip
                  key={cls.value}
                  selected={childClass === cls.value}
                  onPress={() => setChildClass(cls.value)}
                  style={styles.classChip}
                  selectedColor="#1565C0"
                >
                  {cls.label}
                </Chip>
              ))}
            </View>

            <Text style={styles.label}>Status</Text>
            <View style={styles.chipGroup}>
              {statuses.map((s) => (
                <Chip
                  key={s.value}
                  selected={status === s.value}
                  onPress={() => setStatus(s.value)}
                  style={[
                    styles.statusChip,
                    status === s.value && { backgroundColor: s.color + '30' },
                  ]}
                  selectedColor={s.color}
                >
                  {s.label}
                </Chip>
              ))}
            </View>

            <Button
              mode="contained"
              onPress={addToQueue}
              icon="plus"
              style={styles.addButton}
            >
              Add to List
            </Button>
          </Card.Content>
        </Card>

        {/* Attendance List */}
        <Card style={styles.listCard}>
          <Card.Content>
            <Text style={styles.listTitle}>
              Attendance List ({allItems.length})
            </Text>

            {allItems.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon name="clipboard-text" size={48} color="#ccc" />
                <Text style={styles.emptyText}>
                  No attendance records. Add children above.
                </Text>
              </View>
            ) : (
              allItems.map((item, index) => (
                <View key={item.id || index} style={styles.listItem}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.childName}</Text>
                    <Text style={styles.itemClass}>{item.class}</Text>
                  </View>
                  <Chip
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor:
                          item.status === 'present' ? '#e8f5e9' : '#ffebee',
                      },
                    ]}
                    textStyle={{
                      color: item.status === 'present' ? '#4CAF50' : '#D32F2F',
                    }}
                  >
                    {item.status.toUpperCase()}
                  </Chip>
                  {!item.isSaved && (
                    <IconButton
                      icon="close"
                      size={20}
                      onPress={() => removeFromQueue(item.id)}
                      iconColor="#666"
                    />
                  )}
                  {item.isSaved && (
                    <Icon name="check-circle" size={20} color="#4CAF50" />
                  )}
                </View>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Save Button */}
        {queue.length > 0 && (
          <Button
            mode="contained"
            onPress={saveAll}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
            contentStyle={styles.saveButtonContent}
          >
            Save {queue.length} Records
          </Button>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  headerCard: {
    margin: 16,
    elevation: 2,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  dateButton: {
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  formCard: {
    margin: 16,
    marginTop: 0,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#666',
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  classChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  statusChip: {
    marginRight: 8,
  },
  addButton: {
    marginTop: 8,
  },
  listCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 80,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    marginTop: 8,
    color: '#666',
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemClass: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  saveButton: {
    margin: 16,
    marginTop: 0,
    marginBottom: 32,
  },
  saveButtonContent: {
    paddingVertical: 8,
  },
});

export default TeacherScreen;
