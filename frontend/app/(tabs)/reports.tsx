import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { statisticsAPI } from '../../utils/api';
import { BarChart } from 'react-native-gifted-charts';

export default function ReportsScreen() {
  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['overview-stats'],
    queryFn: async () => {
      const response = await statisticsAPI.getOverview();
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  const chartData = [
    {
      value: stats?.total_students || 0,
      label: 'Öğrenciler',
      frontColor: '#4CAF50',
    },
    {
      value: stats?.total_ezber_programs || 0,
      label: 'Programlar',
      frontColor: '#2196F3',
    },
    {
      value: stats?.today_attendance || 0,
      label: 'Devam',
      frontColor: '#FF9800',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
    >
      {/* Overview Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Genel Bakış</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Ionicons name="people" size={32} color="#4CAF50" />
              <Text style={styles.statNumber}>{stats?.total_students || 0}</Text>
              <Text style={styles.statLabel}>Toplam Öğrenci</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="book" size={32} color="#2196F3" />
              <Text style={styles.statNumber}>{stats?.total_ezber_programs || 0}</Text>
              <Text style={styles.statLabel}>Ezber Programı</Text>
            </View>
          </View>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle" size={32} color="#FF9800" />
              <Text style={styles.statNumber}>{stats?.today_attendance || 0}</Text>
              <Text style={styles.statLabel}>Bugünkü Devam</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="stats-chart" size={32} color="#9C27B0" />
              <Text style={styles.statNumber}>
                {stats?.total_students
                  ? Math.round((stats.today_attendance / stats.total_students) * 100)
                  : 0}
                %
              </Text>
              <Text style={styles.statLabel}>Devam Oranı</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Chart Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>İstatistikler</Text>
        <View style={styles.card}>
          <BarChart
            data={chartData}
            barWidth={60}
            barBorderRadius={4}
            hideRules
            xAxisThickness={0}
            yAxisThickness={0}
            yAxisTextStyle={{ color: '#666' }}
            noOfSections={4}
            maxValue={Math.max(...chartData.map(d => d.value)) + 5}
          />
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bilgiler</Text>
        
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#2196F3" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Ezber Takibi</Text>
            <Text style={styles.infoText}>
              Öğrencilerinize ezber programları atayabilir ve ilerlemelerini takip edebilirsiniz.
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="calendar" size={24} color="#4CAF50" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Yoklama Sistemi</Text>
            <Text style={styles.infoText}>
              Günlük yoklama alabilir ve devam durumunu takip edebilirsiniz.
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="document-text" size={24} color="#FF9800" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Ödev Takibi</Text>
            <Text style={styles.infoText}>
              Yazı ödevleri, Risale okumaları ve Kuran okumalarını takip edebilirsiniz.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
