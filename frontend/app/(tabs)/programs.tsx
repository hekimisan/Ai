import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ezberProgramAPI } from '../../utils/api';
import { useRouter } from 'expo-router';

export default function ProgramsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: programs, isLoading, refetch } = useQuery({
    queryKey: ['ezber-programs'],
    queryFn: async () => {
      const response = await ezberProgramAPI.getAll();
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ezberProgramAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ezber-programs'] });
      Alert.alert('Başarılı', 'Program silindi');
    },
    onError: () => {
      Alert.alert('Hata', 'Program silinirken bir hata oluştu');
    },
  });

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Program Sil',
      `"${name}" programını silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(id),
        },
      ]
    );
  };

  const renderProgram = ({ item }: any) => (
    <View style={styles.programCard}>
      <View style={styles.programIcon}>
        <Ionicons name="book" size={24} color="#2E7D32" />
      </View>
      <View style={styles.programInfo}>
        <Text style={styles.programName}>{item.name}</Text>
        {item.description ? (
          <Text style={styles.programDesc}>{item.description}</Text>
        ) : null}
        <View style={styles.programType}>
          <Ionicons name="pricetag" size={12} color="#666" />
          <Text style={styles.programTypeText}>{item.type}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item._id, item.name)}
      >
        <Ionicons name="trash-outline" size={22} color="#F44336" />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {programs?.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="book-outline" size={64} color="#BDBDBD" />
          <Text style={styles.emptyText}>Henüz ezber programı eklenmemiş</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/add-ezber-program')}
          >
            <Text style={styles.addButtonText}>Program Ekle</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={programs}
          renderItem={renderProgram}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
        />
      )}

      {/* Floating Add Button */}
      {programs && programs.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/add-ezber-program')}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      )}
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
  listContent: {
    padding: 16,
  },
  programCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  programIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  programInfo: {
    flex: 1,
    marginLeft: 12,
  },
  programName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  programDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  programType: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  programTypeText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  deleteButton: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#BDBDBD',
    marginTop: 16,
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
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
});
