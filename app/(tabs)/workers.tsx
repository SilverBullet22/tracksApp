import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { PhoneOutgoing, Plus, Search, User } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';


export default function WorkersScreen() {
  const { data, addWorker } = useDataStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newPhoneNumber, setNewPhoneNumber] = useState('');

  const makeCall = (phone:string) =>{
    Linking.openURL(`tel:${phone}`)
  }

  const filteredWorkers = data.workers.filter(worker =>
    worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    worker.phoneNumber.toLowerCase().includes(searchQuery.toLowerCase()) 
  );

  

  const handleAddWorker = () => {
    if (newWorkerName.trim()) {
      const res = addWorker({ name: newWorkerName.trim(), phoneNumber:newPhoneNumber.trim() });
      if(res === "already existed")
          Alert.alert(
            `لا يمكن اضافة ${newWorkerName}`,
              'هذا العامل موجود مسبقا',
            [
              { text: 'موافق', style: 'cancel' },

            ]
          );
      setNewWorkerName('');
      setNewPhoneNumber('')
      setShowAddWorker(false);
    }
  };

  const renderWorkerItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.workerCard}
      onPress={() => router.push(`/worker/${item.id}`)}
    >
      <View style={styles.workerInfo}>
        <View style={styles.badge}>
          <User size={20} color={Colors.accent} />
        </View>
        <View style={{flex:1}}>
          <Text style={styles.workerName}>{item.name}</Text>
          <Text style={styles.phoneNumber}>{item.phoneNumber}</Text>
        </View>
        <TouchableOpacity style={{ padding:10}} onPress={()=>makeCall(item?.phoneNumber)}>
          <PhoneOutgoing size={18} color={Colors.accent} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>إدارة العمال</Text>
        <Text style={styles.headerSubtitle}>قائمة العمال المسجلين</Text>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search style={{marginRight: 4}} size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="البحث عن عامل..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
        </View>
      </View>

      <FlatList
        data={filteredWorkers}
        keyExtractor={(item) => item.id}
        renderItem={renderWorkerItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <User size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>لا يوجد عمال</Text>
            <Text style={styles.emptySubtitle}>اضغط على + لإضافة عامل جديد</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddWorker(true)}
      >
        <LinearGradient
          colors={Gradients.secondary}
          style={styles.fabGradient}
        >
          <Plus size={24} color={Colors.surface} />
        </LinearGradient>
      </TouchableOpacity>

      {showAddWorker && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>إضافة عامل جديد</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="اسم العامل"
              value={newWorkerName}
              onChangeText={setNewWorkerName}
              textAlign="right"
              autoFocus
            />
            <TextInput
              style={styles.modalInput}
              placeholder="رقم الهاتف"
              value={newPhoneNumber}
              onChangeText={setNewPhoneNumber}
              textAlign="right"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddWorker(false);
                  setNewWorkerName('');
                }}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddWorker}
              >
                <Text style={styles.confirmButtonText}>إضافة</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 25,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily:"almaraiR",
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth:0.6,
    borderColor: Colors.border
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.text,
    
  },
  listContainer: {
    paddingBottom: 100,
  },
  workerCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal:6,
    borderWidth:0.5,
    borderColor: Colors.border  
  },
  workerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: Colors.accent+15,
    width:40,
    marginLeft:8,
    alignItems:"center",
    justifyContent:"center",
    height:40,
    borderRadius: 50,
  },
  workerName: {
    fontSize: 15,
    fontFamily:"almaraiB",
    color: Colors.text,
    marginLeft: 12,
  },
  phoneNumber:{
    color: Colors.textSecondary,
    marginLeft:12

  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily:"almaraiR",
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    elevation: 8,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 24,
    margin: 20,
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    fontFamily:"almaraiB",
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 13,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: Colors.border,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
  },
  cancelButtonText: {
    fontSize:12,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  confirmButtonText: {
    fontSize:12,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
  },
});