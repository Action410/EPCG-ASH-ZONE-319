// src/screens/ReportsScreen.js - Analytics and AI insights screen
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  Chip,
  useTheme,
  Portal,
  Modal,
  ActivityIndicator,
} from 'react-native-paper';
import firestore from '@react-native-firebase/firestore';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { generateInsights, analyzeTrends, getAttendanceReport } from '../utils/analytics';

const { width } = Dimensions.get('window');

const ReportsScreen = () => {
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [insights, setInsights] = useState([]);
  const [trendData, setTrendData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const theme = useTheme();

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(21, 101, 192, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#1565C0',
    },
  };

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    setLoading(true);
    try {
      const startStr = startDate.toISOString().split('T')[0];
      const endStr = endDate.toISOString().split('T')[0];

      // Fetch attendance data
      const snapshot = await firestore()
        .collection('attendance')
        .where('date', '>=', startStr)
        .where('date', '<=', endStr)
        .orderBy('date')
        .get();

      const records = snapshot.docs.map((doc) => doc.data());

      if (records.length > 0) {
        // Generate report
        const report = getAttendanceReport(records, startStr, endStr);
        setReportData(report);

        // Generate AI insights
        const aiInsights = generateInsights(records);
        setInsights(aiInsights);

        // Analyze trends
        const trends = analyzeTrends(records);
        setTrendData(trends);
      } else {
        setReportData(null);
        setInsights([{ type: 'info', message: 'No attendance data for selected period' }]);
        setTrendData(null);
      }
    } catch (error) {
      console.error('Error loading report:', error);
    }
    setLoading(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadReport().then(() => setRefreshing(false));
  };

  const onStartDateChange = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const onEndDateChange = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const InsightCard = ({ insight }) => {
    const iconMap = {
      growth: 'trending-up',
      decline: 'trending-down',
      pattern: 'calendar-check',
      info: 'information',
      warning: 'alert',
      success: 'check-circle',
    };

    const colorMap = {
      growth: '#4CAF50',
      decline: '#D32F2F',
      pattern: '#FF9800',
      info: '#1565C0',
      warning: '#FF5722',
      success: '#4CAF50',
    };

    return (
      <Card style={[styles.insightCard, { borderLeftColor: colorMap[insight.type] || '#1565C0' }]}>
        <Card.Content style={styles.insightContent}>
          <Icon
            name={iconMap[insight.type] || 'information'}
            size={24}
            color={colorMap[insight.type] || '#1565C0'}
          />
          <View style={styles.insightText}>
            <Text style={styles.insightMessage}>{insight.message}</Text>
            {insight.detail && (
              <Text style={styles.insightDetail}>{insight.detail}</Text>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Date Range Selector */}
        <Card style={styles.dateCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Date Range</Text>
            <View style={styles.dateButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowStartPicker(true)}
                icon="calendar-start"
                style={styles.dateButton}
              >
                Start: {startDate.toLocaleDateString()}
              </Button>
              <Button
                mode="outlined"
                onPress={() => setShowEndPicker(true)}
                icon="calendar-end"
                style={styles.dateButton}
              >
                End: {endDate.toLocaleDateString()}
              </Button>
            </View>
            
            {showStartPicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="default"
                onChange={onStartDateChange}
              />
            )}
            
            {showEndPicker && (
              <DateTimePicker
                value={endDate}
                mode="date"
                display="default"
                onChange={onEndDateChange}
              />
            )}

            <Button
              mode="contained"
              onPress={loadReport}
              loading={loading}
              disabled={loading}
              style={styles.generateButton}
              icon="refresh"
            >
              Generate Report
            </Button>
          </Card.Content>
        </Card>

        {/* AI Insights */}
        {insights.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Icon name="brain" size={20} color="#1565C0" /> AI Insights
            </Text>
            {insights.map((insight, index) => (
              <InsightCard key={index} insight={insight} />
            ))}
          </View>
        )}

        {/* Stats Overview */}
        {reportData && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <Card style={styles.statCard}>
                <Card.Content style={styles.statContent}>
                  <Text style={[styles.statNumber, { color: '#1565C0' }]}>
                    {reportData.totalRecords}
                  </Text>
                  <Text style={styles.statLabel}>Total Records</Text>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content style={styles.statContent}>
                  <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                    {reportData.presentCount}
                  </Text>
                  <Text style={styles.statLabel}>Present</Text>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content style={styles.statContent}>
                  <Text style={[styles.statNumber, { color: '#D32F2F' }]}>
                    {reportData.absentCount}
                  </Text>
                  <Text style={styles.statLabel}>Absent</Text>
                </Card.Content>
              </Card>
              <Card style={styles.statCard}>
                <Card.Content style={styles.statContent}>
                  <Text style={[styles.statNumber, { color: '#FF9800' }]}>
                    {reportData.attendanceRate}%
                  </Text>
                  <Text style={styles.statLabel}>Rate</Text>
                </Card.Content>
              </Card>
            </View>
          </View>
        )}

        {/* Trend Chart */}
        {trendData && trendData.labels.length > 1 && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Text style={styles.chartTitle}>Attendance Trend</Text>
              <LineChart
                data={{
                  labels: trendData.labels,
                  datasets: [
                    {
                      data: trendData.presentData,
                      color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                      strokeWidth: 2,
                    },
                    {
                      data: trendData.absentData,
                      color: (opacity = 1) => `rgba(211, 47, 47, ${opacity})`,
                      strokeWidth: 2,
                    },
                  ],
                  legend: ['Present', 'Absent'],
                }}
                width={width - 64}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            </Card.Content>
          </Card>
        )}

        {/* Class Distribution */}
        {reportData && Object.keys(reportData.byClass).length > 0 && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Text style={styles.chartTitle}>Attendance by Class</Text>
              <BarChart
                data={{
                  labels: Object.keys(reportData.byClass),
                  datasets: [
                    {
                      data: Object.values(reportData.byClass).map((c) => c.present),
                    },
                  ],
                }}
                width={width - 64}
                height={200}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                }}
                style={styles.chart}
                showValuesOnTopOfBars
              />
            </Card.Content>
          </Card>
        )}

        {/* Export Buttons */}
        {reportData && (
          <View style={styles.exportSection}>
            <Text style={styles.sectionTitle}>Export Report</Text>
            <View style={styles.exportButtons}>
              <Button
                mode="outlined"
                icon="file-pdf-box"
                style={styles.exportButton}
                onPress={() => {}}
              >
                Export PDF
              </Button>
              <Button
                mode="outlined"
                icon="file-excel"
                style={styles.exportButton}
                onPress={() => {}}
              >
                Export Excel
              </Button>
            </View>
          </View>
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
  dateCard: {
    margin: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  dateButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  dateButton: {
    flex: 1,
  },
  generateButton: {
    marginTop: 8,
  },
  section: {
    padding: 16,
    paddingTop: 8,
  },
  insightCard: {
    marginBottom: 8,
    borderLeftWidth: 4,
    elevation: 2,
  },
  insightContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightText: {
    flex: 1,
  },
  insightMessage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  insightDetail: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
  },
  statContent: {
    alignItems: 'center',
    padding: 16,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  chartCard: {
    margin: 16,
    marginTop: 0,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  exportSection: {
    padding: 16,
    paddingBottom: 32,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  exportButton: {
    flex: 1,
  },
});

export default ReportsScreen;
