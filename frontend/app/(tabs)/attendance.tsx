import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentAPI, attendanceAPI } from '../../utils/api';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function AttendanceScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: students } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const response = await studentAPI.getAll();
      return response.data;
    },
  });

  const dateString = format(selectedDate, 'yyyy-MM-dd');

  const { data: todayAttendance, isLoading } = useQuery({
    queryKey: ['attendance', dateString],
    queryFn: async () => {
      const response = await attendanceAPI.getByDate(dateString);
      return response.data;
    },
  });

  const createAttendanceMutation = useMutation({
    mutationFn: (data: any) => attendanceAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', dateString] });
    },
  });

  const handleAttendance = async (studentId: string, status: string) => {
    const existing = todayAttendance?.find((a: any) => a.student_id === studentId);
    
    if (existing) {
      Alert.alert('Bilgi', 'Bu öğrenci için bugün yoklama zaten alınmış');
      return;
    }

    await createAttendanceMutation.mutateAsync({
      student_id: studentId,
      date: selectedDate.toISOString(),
      status,
      notes: '',
    });
  };

  const getAttendanceStatus = (studentId: string) => {
    return todayAttendance?.find((a: any) => a.student_id === studentId)?.status;
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  const presentCount = todayAttendance?.filter((a: any) => a.status === 'present').length || 0;
  const absentCount = todayAttendance?.filter((a: any) => a.status === 'absent').length || 0;
  const lateCount = todayAttendance?.filter((a: any) => a.status === 'late').length || 0;

  return (
    <View style={styles.container}>
      {/* Date Selector */}
      <View style={styles.dateContainer}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateButton}>
          <Ionicons name="chevron-back" size={24} color="#2E7D32" />
        </TouchableOpacity>
        <View style={styles.dateInfo}>
          <Text style={styles.dateText}>
            {format(selectedDate, 'dd MMMM yyyy', { locale: tr })}
          </Text>
          {isToday && <Text style={styles.todayBadge}>Bugün</Text>}
        </View>
        <TouchableOpacity onPress={() => changeDate(1)} style={styles.dateButton}>
          <Ionicons name="chevron-forward" size={24} color="#2E7D32" />
        </TouchableOpacity>
      </View>

      {/* Statistics */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: '#4CAF50' }]}>
          <Text style={styles.statNumber}>{presentCount}</Text>
          <Text style={styles.statLabel}>Geldi</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: '#F44336' }]}>
          <Text style={styles.statNumber}>{absentCount}</Text>
          <Text style={styles.statLabel}>Gelmedi</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: '#FF9800' }]}>
          <Text style={styles.statNumber}>{lateCount}</Text>
          <Text style={styles.statLabel}>Geç Geldi</Text>
        </View>
      </View>

      {/* Student List */}
      <ScrollView style={styles.studentList}>
        {students?.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#BDBDBD" />
            <Text style={styles.emptyText}>Öğrenci bulunamadı</Text>
          </View>
        ) : (
          students?.map((student: any) => {
            const status = getAttendanceStatus(student._id);
            return (
              <View key={student._id} style={styles.studentCard}>
                <View style={styles.studentInfo}>
                  <View style={styles.studentAvatar}>
                    <Text style={styles.studentInitial}>
                      {student.name[0]}{student.surname[0]}
                    </Text>
                  </View>
                  <View style={styles.studentDetails}>
                    <Text style={styles.studentName}>
                      {student.name} {student.surname}
                    </Text>
                    <Text style={styles.studentClass}>{student.class_name}</Text>
                  </View>
                </View>

                {status ? (
                  <View style={styles.statusBadge}>
                    <Ionicons
                      name={
                        status === 'present'
                          ? 'checkmark-circle'
                          : status === 'absent'
                          ? 'close-circle'
                          : 'time'
                      }
                      size={24}
                      color={
                        status === 'present'
                          ? '#4CAF50'
                          : status === 'absent'
                          ? '#F44336'
                          : '#FF9800'
                      }
                    />
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            status === 'present'
                              ? '#4CAF50'
                              : status === 'absent'
                              ? '#F44336'
                              : '#FF9800',
                        },
                      ]}
                    >
                      {status === 'present'
                        ? 'Geldi'
                        : status === 'absent'
                        ? 'Gelmedi'
                        : 'Geç Geldi'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.attendanceButton, { backgroundColor: '#4CAF50' }]}
                      onPress={() => handleAttendance(student._id, 'present')}
                    >
                      <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.attendanceButton, { backgroundColor: '#FF9800' }]}
                      onPress={() => handleAttendance(student._id, 'late')}
                    >
                      <Ionicons name="time" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.attendanceButton, { backgroundColor: '#F44336' }]}
                      onPress={() => handleAttendance(student._id, 'absent')}
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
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
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dateButton: {
    padding: 8,
  },
  dateInfo: {
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  todayBadge: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 4,
  },
  studentList: {
    flex: 1,
    padding: 16,
  },
  studentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  studentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  studentDetails: {
    marginLeft: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  studentClass: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  attendanceButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    color: '#BDBDBD',
    marginTop: 8,
  },
});
