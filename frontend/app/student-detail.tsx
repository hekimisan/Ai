import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  studentAPI,
  ezberProgramAPI,
  ezberRecordAPI,
  quranReadingAPI,
  homeworkAPI,
  risaleReadingAPI,
  attendanceAPI,
  statisticsAPI,
} from '../utils/api';
import * as DocumentPicker from 'expo-document-picker';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

type TabType = 'info' | 'ezber' | 'quran' | 'homework' | 'risale' | 'attendance';

export default function StudentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<string>('');

  // Form states
  const [ezberForm, setEzberForm] = useState({
    program_id: '',
    sure_name: '',
    ayet_start: '',
    ayet_end: '',
    status: 'başladı',
    quality: '',
    notes: '',
  });

  const [quranForm, setQuranForm] = useState({
    sure_name: '',
    ayet_range: '',
    quality: '',
    notes: '',
  });

  const [homeworkForm, setHomeworkForm] = useState({
    title: '',
    description: '',
    due_date: null,
    file_base64: '',
    status: 'beklemede',
  });

  const [risaleForm, setRisaleForm] = useState({
    risale_name: '',
    pages: '',
    notes: '',
  });

  // Queries
  const { data: student, isLoading } = useQuery({
    queryKey: ['student', id],
    queryFn: async () => {
      const response = await studentAPI.getById(id as string);
      return response.data;
    },
    enabled: !!id,
  });

  const { data: stats } = useQuery({
    queryKey: ['student-stats', id],
    queryFn: async () => {
      const response = await statisticsAPI.getStudent(id as string);
      return response.data;
    },
    enabled: !!id,
  });

  const { data: programs } = useQuery({
    queryKey: ['ezber-programs'],
    queryFn: async () => {
      const response = await ezberProgramAPI.getAll();
      return response.data;
    },
  });

  const { data: ezberRecords, refetch: refetchEzber } = useQuery({
    queryKey: ['ezber-records', id],
    queryFn: async () => {
      const response = await ezberRecordAPI.getByStudent(id as string);
      return response.data;
    },
    enabled: !!id && activeTab === 'ezber',
  });

  const { data: quranReadings, refetch: refetchQuran } = useQuery({
    queryKey: ['quran-readings', id],
    queryFn: async () => {
      const response = await quranReadingAPI.getByStudent(id as string);
      return response.data;
    },
    enabled: !!id && activeTab === 'quran',
  });

  const { data: homework, refetch: refetchHomework } = useQuery({
    queryKey: ['homework', id],
    queryFn: async () => {
      const response = await homeworkAPI.getByStudent(id as string);
      return response.data;
    },
    enabled: !!id && activeTab === 'homework',
  });

  const { data: risaleReadings, refetch: refetchRisale } = useQuery({
    queryKey: ['risale-readings', id],
    queryFn: async () => {
      const response = await risaleReadingAPI.getByStudent(id as string);
      return response.data;
    },
    enabled: !!id && activeTab === 'risale',
  });

  const { data: attendance, refetch: refetchAttendance } = useQuery({
    queryKey: ['attendance-student', id],
    queryFn: async () => {
      const response = await attendanceAPI.getByStudent(id as string);
      return response.data;
    },
    enabled: !!id && activeTab === 'attendance',
  });

  // Mutations
  const createEzberMutation = useMutation({
    mutationFn: (data: any) => ezberRecordAPI.create({ ...data, student_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ezber-records', id] });
      queryClient.invalidateQueries({ queryKey: ['student-stats', id] });
      setShowModal(false);
      resetForms();
      Alert.alert('Başarılı', 'Ezber kaydı eklendi');
    },
  });

  const createQuranMutation = useMutation({
    mutationFn: (data: any) => quranReadingAPI.create({ ...data, student_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quran-readings', id] });
      queryClient.invalidateQueries({ queryKey: ['student-stats', id] });
      setShowModal(false);
      resetForms();
      Alert.alert('Başarılı', 'Kuran okuma kaydı eklendi');
    },
  });

  const createHomeworkMutation = useMutation({
    mutationFn: (data: any) => homeworkAPI.create({ ...data, student_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework', id] });
      queryClient.invalidateQueries({ queryKey: ['student-stats', id] });
      setShowModal(false);
      resetForms();
      Alert.alert('Başarılı', 'Ödev eklendi');
    },
  });

  const createRisaleMutation = useMutation({
    mutationFn: (data: any) => risaleReadingAPI.create({ ...data, student_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risale-readings', id] });
      queryClient.invalidateQueries({ queryKey: ['student-stats', id] });
      setShowModal(false);
      resetForms();
      Alert.alert('Başarılı', 'Risale okuma kaydı eklendi');
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: () => studentAPI.delete(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      Alert.alert('Başarılı', 'Öğrenci silindi');
      router.back();
    },
  });

  const resetForms = () => {
    setEzberForm({
      program_id: '',
      sure_name: '',
      ayet_start: '',
      ayet_end: '',
      status: 'başladı',
      quality: '',
      notes: '',
    });
    setQuranForm({
      sure_name: '',
      ayet_range: '',
      quality: '',
      notes: '',
    });
    setHomeworkForm({
      title: '',
      description: '',
      due_date: null,
      file_base64: '',
      status: 'beklemede',
    });
    setRisaleForm({
      risale_name: '',
      pages: '',
      notes: '',
    });
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        // Convert to base64
        const base64 = await fetch(file.uri)
          .then(res => res.blob())
          .then(blob => {
            return new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
          });
        
        setHomeworkForm({ ...homeworkForm, file_base64: base64 as string });
        Alert.alert('Başarılı', 'Dosya seçildi');
      }
    } catch (error) {
      Alert.alert('Hata', 'Dosya seçilirken bir hata oluştu');
    }
  };

  const handleDeleteStudent = () => {
    Alert.alert(
      'Öğrenci Sil',
      `${student?.name} ${student?.surname} öğrencisini silmek istediğinize emin misiniz? Tüm kayıtları silinecektir.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteStudentMutation.mutate(),
        },
      ]
    );
  };

  const handleAddRecord = () => {
    if (modalType === 'ezber') {
      if (!ezberForm.program_id || !ezberForm.sure_name) {
        Alert.alert('Uyarı', 'Lütfen program ve sure seçin');
        return;
      }
      createEzberMutation.mutate({
        ...ezberForm,
        ayet_start: ezberForm.ayet_start ? parseInt(ezberForm.ayet_start) : null,
        ayet_end: ezberForm.ayet_end ? parseInt(ezberForm.ayet_end) : null,
      });
    } else if (modalType === 'quran') {
      if (!quranForm.sure_name) {
        Alert.alert('Uyarı', 'Lütfen sure adını girin');
        return;
      }
      createQuranMutation.mutate(quranForm);
    } else if (modalType === 'homework') {
      if (!homeworkForm.title) {
        Alert.alert('Uyarı', 'Lütfen ödev başlığını girin');
        return;
      }
      createHomeworkMutation.mutate(homeworkForm);
    } else if (modalType === 'risale') {
      if (!risaleForm.risale_name || !risaleForm.pages) {
        Alert.alert('Uyarı', 'Lütfen risale adı ve sayfa bilgisi girin');
        return;
      }
      createRisaleMutation.mutate(risaleForm);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {student?.name} {student?.surname}
        </Text>
        <TouchableOpacity onPress={handleDeleteStudent} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Student Info Card */}
      <View style={styles.studentCard}>
        <View style={styles.studentAvatar}>
          <Text style={styles.studentInitial}>
            {student?.name[0]}{student?.surname[0]}
          </Text>
        </View>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>
            {student?.name} {student?.surname}
          </Text>
          <View style={styles.infoRow}>
            <Ionicons name="school-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{student?.school}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{student?.class_name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={16} color="#666" />
            <Text style={styles.infoText}>{student?.phone}</Text>
          </View>
        </View>
      </View>

      {/* Stats */}
      {stats && (
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.ezber_count}</Text>
            <Text style={styles.statLabel}>Ezber</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.quran_count}</Text>
            <Text style={styles.statLabel}>Kuran</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.homework_count}</Text>
            <Text style={styles.statLabel}>Ödev</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.attendance_rate}%</Text>
            <Text style={styles.statLabel}>Devam</Text>
          </View>
        </View>
      )}

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'info' && styles.tabActive]}
          onPress={() => setActiveTab('info')}
        >
          <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>
            Bilgiler
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'ezber' && styles.tabActive]}
          onPress={() => setActiveTab('ezber')}
        >
          <Text style={[styles.tabText, activeTab === 'ezber' && styles.tabTextActive]}>
            Ezber
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'quran' && styles.tabActive]}
          onPress={() => setActiveTab('quran')}
        >
          <Text style={[styles.tabText, activeTab === 'quran' && styles.tabTextActive]}>
            Kuran
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'homework' && styles.tabActive]}
          onPress={() => setActiveTab('homework')}
        >
          <Text style={[styles.tabText, activeTab === 'homework' && styles.tabTextActive]}>
            Ödev
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'risale' && styles.tabActive]}
          onPress={() => setActiveTab('risale')}
        >
          <Text style={[styles.tabText, activeTab === 'risale' && styles.tabTextActive]}>
            Risale
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'attendance' && styles.tabActive]}
          onPress={() => setActiveTab('attendance')}
        >
          <Text style={[styles.tabText, activeTab === 'attendance' && styles.tabTextActive]}>
            Yoklama
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Tab Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'info' && (
          <View style={styles.infoContent}>
            <View style={styles.infoSection}>
              <Text style={styles.infoSectionTitle}>Notlar</Text>
              <Text style={styles.infoNotes}>
                {student?.notes || 'Henüz not eklenmemiş'}
              </Text>
            </View>
          </View>
        )}

        {activeTab === 'ezber' && (
          <View style={styles.tabContent}>
            {ezberRecords?.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="book-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Henüz ezber kaydı yok</Text>
              </View>
            ) : (
              ezberRecords?.map((record: any) => (
                <View key={record._id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <Ionicons name="book" size={20} color="#2E7D32" />
                    <Text style={styles.recordTitle}>{record.sure_name}</Text>
                  </View>
                  {record.ayet_start && (
                    <Text style={styles.recordDetail}>
                      Ayet: {record.ayet_start}-{record.ayet_end}
                    </Text>
                  )}
                  <View style={styles.recordFooter}>
                    <Text
                      style={[
                        styles.statusBadge,
                        record.status === 'tamamlandı' && styles.statusCompleted,
                      ]}
                    >
                      {record.status}
                    </Text>
                    {record.quality && (
                      <Text style={styles.qualityText}>{record.quality}</Text>
                    )}
                  </View>
                  {record.notes && (
                    <Text style={styles.recordNotes}>{record.notes}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'quran' && (
          <View style={styles.tabContent}>
            {quranReadings?.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="book-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Henüz kuran okuma kaydı yok</Text>
              </View>
            ) : (
              quranReadings?.map((reading: any) => (
                <View key={reading._id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <Ionicons name="book" size={20} color="#2196F3" />
                    <Text style={styles.recordTitle}>{reading.sure_name}</Text>
                  </View>
                  {reading.ayet_range && (
                    <Text style={styles.recordDetail}>{reading.ayet_range}</Text>
                  )}
                  {reading.quality && (
                    <Text style={styles.qualityText}>{reading.quality}</Text>
                  )}
                  {reading.notes && (
                    <Text style={styles.recordNotes}>{reading.notes}</Text>
                  )}
                  <Text style={styles.recordDate}>
                    {format(new Date(reading.date), 'dd MMMM yyyy', { locale: tr })}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'homework' && (
          <View style={styles.tabContent}>
            {homework?.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Henüz ödev yok</Text>
              </View>
            ) : (
              homework?.map((hw: any) => (
                <View key={hw._id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <Ionicons name="document-text" size={20} color="#FF9800" />
                    <Text style={styles.recordTitle}>{hw.title}</Text>
                  </View>
                  {hw.description && (
                    <Text style={styles.recordDetail}>{hw.description}</Text>
                  )}
                  <View style={styles.recordFooter}>
                    <Text
                      style={[
                        styles.statusBadge,
                        hw.status === 'tamamlandı' && styles.statusCompleted,
                      ]}
                    >
                      {hw.status}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'risale' && (
          <View style={styles.tabContent}>
            {risaleReadings?.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="book-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Henüz risale okuma kaydı yok</Text>
              </View>
            ) : (
              risaleReadings?.map((reading: any) => (
                <View key={reading._id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <Ionicons name="book" size={20} color="#9C27B0" />
                    <Text style={styles.recordTitle}>{reading.risale_name}</Text>
                  </View>
                  <Text style={styles.recordDetail}>Sayfa: {reading.pages}</Text>
                  {reading.notes && (
                    <Text style={styles.recordNotes}>{reading.notes}</Text>
                  )}
                  <Text style={styles.recordDate}>
                    {format(new Date(reading.date), 'dd MMMM yyyy', { locale: tr })}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'attendance' && (
          <View style={styles.tabContent}>
            {attendance?.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Henüz yoklama kaydı yok</Text>
              </View>
            ) : (
              attendance?.map((att: any) => (
                <View key={att._id} style={styles.recordCard}>
                  <View style={styles.recordHeader}>
                    <Ionicons
                      name={
                        att.status === 'present'
                          ? 'checkmark-circle'
                          : att.status === 'absent'
                          ? 'close-circle'
                          : 'time'
                      }
                      size={20}
                      color={
                        att.status === 'present'
                          ? '#4CAF50'
                          : att.status === 'absent'
                          ? '#F44336'
                          : '#FF9800'
                      }
                    />
                    <Text style={styles.recordTitle}>
                      {att.status === 'present'
                        ? 'Geldi'
                        : att.status === 'absent'
                        ? 'Gelmedi'
                        : 'Geç Geldi'}
                    </Text>
                  </View>
                  <Text style={styles.recordDate}>
                    {format(new Date(att.date), 'dd MMMM yyyy', { locale: tr })}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Add Button */}
      {activeTab !== 'info' && activeTab !== 'attendance' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setModalType(activeTab);
            setShowModal(true);
          }}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* Add Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalType === 'ezber' && 'Yeni Ezber Kaydı'}
                {modalType === 'quran' && 'Yeni Kuran Okuma'}
                {modalType === 'homework' && 'Yeni Ödev'}
                {modalType === 'risale' && 'Yeni Risale Okuma'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#212121" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {modalType === 'ezber' && (
                <>
                  <Text style={styles.label}>Program</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.programSelector}>
                    {programs?.map((program: any) => (
                      <TouchableOpacity
                        key={program._id}
                        style={[
                          styles.programChip,
                          ezberForm.program_id === program._id && styles.programChipActive,
                        ]}
                        onPress={() => setEzberForm({ ...ezberForm, program_id: program._id })}
                      >
                        <Text
                          style={[
                            styles.programChipText,
                            ezberForm.program_id === program._id && styles.programChipTextActive,
                          ]}
                        >
                          {program.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text style={styles.label}>Sure Adı *</Text>
                  <TextInput
                    style={styles.input}
                    value={ezberForm.sure_name}
                    onChangeText={(text) => setEzberForm({ ...ezberForm, sure_name: text })}
                    placeholder="örn: Fatiha"
                  />

                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>Başlangıç Ayeti</Text>
                      <TextInput
                        style={styles.input}
                        value={ezberForm.ayet_start}
                        onChangeText={(text) => setEzberForm({ ...ezberForm, ayet_start: text })}
                        placeholder="1"
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>Bitiş Ayeti</Text>
                      <TextInput
                        style={styles.input}
                        value={ezberForm.ayet_end}
                        onChangeText={(text) => setEzberForm({ ...ezberForm, ayet_end: text })}
                        placeholder="7"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>Durum</Text>
                  <View style={styles.buttonGroup}>
                    {['başladı', 'devam ediyor', 'tamamlandı'].map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.optionButton,
                          ezberForm.status === status && styles.optionButtonActive,
                        ]}
                        onPress={() => setEzberForm({ ...ezberForm, status })}
                      >
                        <Text
                          style={[
                            styles.optionButtonText,
                            ezberForm.status === status && styles.optionButtonTextActive,
                          ]}
                        >
                          {status}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.label}>Kalite</Text>
                  <View style={styles.buttonGroup}>
                    {['çok iyi', 'iyi', 'orta', 'zayıf'].map((quality) => (
                      <TouchableOpacity
                        key={quality}
                        style={[
                          styles.optionButton,
                          ezberForm.quality === quality && styles.optionButtonActive,
                        ]}
                        onPress={() => setEzberForm({ ...ezberForm, quality })}
                      >
                        <Text
                          style={[
                            styles.optionButtonText,
                            ezberForm.quality === quality && styles.optionButtonTextActive,
                          ]}
                        >
                          {quality}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.label}>Notlar</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={ezberForm.notes}
                    onChangeText={(text) => setEzberForm({ ...ezberForm, notes: text })}
                    placeholder="Notlarınız..."
                    multiline
                    numberOfLines={3}
                  />
                </>
              )}

              {modalType === 'quran' && (
                <>
                  <Text style={styles.label}>Sure Adı *</Text>
                  <TextInput
                    style={styles.input}
                    value={quranForm.sure_name}
                    onChangeText={(text) => setQuranForm({ ...quranForm, sure_name: text })}
                    placeholder="örn: Bakara"
                  />

                  <Text style={styles.label}>Ayet Aralığı</Text>
                  <TextInput
                    style={styles.input}
                    value={quranForm.ayet_range}
                    onChangeText={(text) => setQuranForm({ ...quranForm, ayet_range: text })}
                    placeholder="örn: 1-10"
                  />

                  <Text style={styles.label}>Kalite</Text>
                  <View style={styles.buttonGroup}>
                    {['çok iyi', 'iyi', 'orta', 'zayıf'].map((quality) => (
                      <TouchableOpacity
                        key={quality}
                        style={[
                          styles.optionButton,
                          quranForm.quality === quality && styles.optionButtonActive,
                        ]}
                        onPress={() => setQuranForm({ ...quranForm, quality })}
                      >
                        <Text
                          style={[
                            styles.optionButtonText,
                            quranForm.quality === quality && styles.optionButtonTextActive,
                          ]}
                        >
                          {quality}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.label}>Notlar</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={quranForm.notes}
                    onChangeText={(text) => setQuranForm({ ...quranForm, notes: text })}
                    placeholder="Notlarınız..."
                    multiline
                    numberOfLines={3}
                  />
                </>
              )}

              {modalType === 'homework' && (
                <>
                  <Text style={styles.label}>Ödev Başlığı *</Text>
                  <TextInput
                    style={styles.input}
                    value={homeworkForm.title}
                    onChangeText={(text) => setHomeworkForm({ ...homeworkForm, title: text })}
                    placeholder="örn: Sülüs Yazı Çalışması"
                  />

                  <Text style={styles.label}>Açıklama</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={homeworkForm.description}
                    onChangeText={(text) => setHomeworkForm({ ...homeworkForm, description: text })}
                    placeholder="Ödev detayları..."
                    multiline
                    numberOfLines={3}
                  />

                  <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
                    <Ionicons name="attach" size={20} color="#2E7D32" />
                    <Text style={styles.fileButtonText}>
                      {homeworkForm.file_base64 ? 'Dosya seçildi' : 'Dosya Seç'}
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {modalType === 'risale' && (
                <>
                  <Text style={styles.label}>Risale Adı *</Text>
                  <TextInput
                    style={styles.input}
                    value={risaleForm.risale_name}
                    onChangeText={(text) => setRisaleForm({ ...risaleForm, risale_name: text })}
                    placeholder="örn: Sözler"
                  />

                  <Text style={styles.label}>Sayfalar *</Text>
                  <TextInput
                    style={styles.input}
                    value={risaleForm.pages}
                    onChangeText={(text) => setRisaleForm({ ...risaleForm, pages: text })}
                    placeholder="örn: 10-15"
                  />

                  <Text style={styles.label}>Notlar</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={risaleForm.notes}
                    onChangeText={(text) => setRisaleForm({ ...risaleForm, notes: text })}
                    placeholder="Notlarınız..."
                    multiline
                    numberOfLines={3}
                  />
                </>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.modalSubmit} onPress={handleAddRecord}>
              <Text style={styles.modalSubmitText}>Kaydet</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  deleteButton: {
    padding: 4,
  },
  studentCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  studentAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentInitial: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  studentInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  studentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#2E7D32',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#2E7D32',
  },
  content: {
    flex: 1,
  },
  infoContent: {
    padding: 16,
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
  },
  infoSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  infoNotes: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  tabContent: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    fontSize: 14,
    color: '#BDBDBD',
    marginTop: 8,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  recordDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  recordFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF9800',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCompleted: {
    color: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  qualityText: {
    fontSize: 12,
    color: '#666',
  },
  recordNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  recordDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  modalForm: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#212121',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  optionButtonActive: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  optionButtonText: {
    fontSize: 14,
    color: '#666',
  },
  optionButtonTextActive: {
    color: '#FFFFFF',
  },
  programSelector: {
    marginBottom: 8,
  },
  programChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  programChipActive: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  programChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  programChipTextActive: {
    color: '#FFFFFF',
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  fileButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 8,
  },
  modalSubmit: {
    backgroundColor: '#2E7D32',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
