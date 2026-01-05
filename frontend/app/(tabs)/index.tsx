import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { statisticsAPI, studentAPI } from '../../utils/api';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  const { data: stats, isLoading: statsLoading, refetch } = useQuery({
    queryKey: ['overview-stats'],
    queryFn: async () => {
      const response = await statisticsAPI.getOverview();
      return response.data;
    },
  });

  const { data: students } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const response = await studentAPI.getAll();
      return response.data;
    },
  });

  const recentStudents = students?.slice(0, 5) || [];

  if (statsLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hoş Geldiniz</Text>
          <Text style={styles.appName}>Şimdi Eğitim Takip</Text>
        </View>
        <Ionicons name="notifications-outline" size={28} color="#2E7D32" />
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
          <Ionicons name="people" size={32} color="#FFFFFF" />
          <Text style={styles.statNumber}>{stats?.total_students || 0}</Text>
          <Text style={styles.statLabel}>Toplam Öğrenci</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#2196F3' }]}>
          <Ionicons name="book" size={32} color="#FFFFFF" />
          <Text style={styles.statNumber}>{stats?.total_ezber_programs || 0}</Text>
          <Text style={styles.statLabel}>Ezber Programı</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FF9800' }]}>
          <Ionicons name="checkmark-circle" size={32} color="#FFFFFF" />
          <Text style={styles.statNumber}>{stats?.today_attendance || 0}</Text>
          <Text style={styles.statLabel}>Bugün Devam</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/add-student')}
          >
            <Ionicons name="person-add" size={28} color="#2E7D32" />
            <Text style={styles.actionText}>Öğrenci Ekle</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/attendance')}
          >
            <Ionicons name="calendar" size={28} color="#2E7D32" />
            <Text style={styles.actionText}>Yoklama Al</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/add-ezber-program')}
          >
            <Ionicons name="book" size={28} color="#2E7D32" />
            <Text style={styles.actionText}>Program Ekle</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/reports')}
          >
            <Ionicons name="stats-chart" size={28} color="#2E7D32" />
            <Text style={styles.actionText}>Raporlar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Students */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Son Eklenen Öğrenciler</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/students')}>
            <Text style={styles.seeAllText}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>

        {recentStudents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#BDBDBD" />
            <Text style={styles.emptyText}>Henüz öğrenci eklenmemiş</Text>
          </View>
        ) : (
          recentStudents.map((student: any) => (
            <TouchableOpacity
              key={student._id}
              style={styles.studentItem}
              onPress={() => router.push(`/student-detail?id=${student._id}`)}
            >
              <View style={styles.studentAvatar}>
                <Text style={styles.studentInitial}>
                  {student.name[0]}{student.surname[0]}
                </Text>
              </View>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>
                  {student.name} {student.surname}
                </Text>
                <Text style={styles.studentDetails}>
                  {student.school} - {student.class_name}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#BDBDBD" />
            </TouchableOpacity>
          ))
        )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  welcomeText: {
    fontSize: 14,
    color: '#666',
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  seeAllText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  actionText: {
    fontSize: 14,
    color: '#212121',
    marginTop: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
  studentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  studentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  studentDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#BDBDBD',
    marginTop: 8,
  },
});
