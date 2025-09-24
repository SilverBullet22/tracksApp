import { LoadCard } from '@/components/LoadCard';
import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { getDayNumberAr } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Edit3, FileText, Plus, Search, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, updateClient, deleteClient, deleteLoad } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const insets = useSafeAreaInsets();

  const [showAddClient, setShowAddClient] = useState(false);
  const [clientName, setClientName] = useState('');


  const client = data.clients.find(c => c.id === id);

  if (!client) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>العميل غير موجود</Text>
      </View>
    );
  }

  const loads = client.loads.sort((a, b)=> Number(new Date(b.date)) - Number(new Date(a.date)))

  const filteredLoads = loads.filter(load =>{
    const d = new Date(load.date)
    d.toDateString()
    
    return load.workers.some(worker => worker.name.toLowerCase().includes(searchQuery.toLowerCase()))||
    load.totalAmount.toString().includes(searchQuery.toLowerCase())||
    getDayNumberAr(load.date).includes(searchQuery.toLowerCase())||
    d.toLocaleDateString("ar-GB", {month:"long"}).toString().includes(searchQuery.toLocaleLowerCase())
});

  const handleDeleteClient = () => {
    Alert.alert(
          'تأكيد الحذف',
          `هل أنت متأكد من حذف بيانات العميل ${client.name}؟ لا يمكن التراجع عن هذا الإجراء.`,
          [
            { text: 'إلغاء', style: 'cancel' },
            {
              text: 'حذف',
              style: 'destructive',
              onPress: () => {
                deleteClient(client.id);
                router.back();

              },
            },
          ]
        );
  };

  const handleDeleteLoad = (loadId: string) => {
    deleteLoad(client.id, loadId);
  };

    const handleSave = () => {
      if (!clientName.trim()) {
        Alert.alert('خطأ', 'يرجى إدخال اسم العميل');
        return;
      }
  
      updateClient(client.id, { name: clientName.trim() });
      router.back();
      setClientName("")
    };

  const totalAmount = client.loads.reduce((sum, load) => sum + load.totalAmount, 0);
  const unpaidLoads = client.loads.filter(load => !load.isPaid).length;

  return (
    <View style={[styles.container]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: client.name,
          headerStyle: { backgroundColor: Colors.primaryLight },
          headerTintColor: Colors.surface,
          headerTitleStyle: { fontSize:18, fontFamily:"almaraiB"},
          headerRight: () => (
            <View style={styles.headerActions}>

              {client.loads.length ?
              <TouchableOpacity
                  style={styles.headerButton}
                  onPress={() => router.push(`/client/${client.id}/invoice`)}
                >
                  <FileText size={20} color={Colors.surface} />
                </TouchableOpacity>:null
              }
             
              <TouchableOpacity
                style={styles.headerButton}
                onPress={()=>setShowAddClient(true)}
              >
                <Edit3 size={20} color={Colors.surface} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerButton}
                onPress={handleDeleteClient}
              >
                <Trash2 size={20} color={Colors.surface} />
              </TouchableOpacity>

              
            </View>
          ),
        }}
      />

      <LinearGradient
        colors={Gradients.primaryLight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.summaryCard}
      >
        <View style={styles.summaryStats}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{client.loads.length}</Text>
            <Text style={styles.summaryLabel}>حمولة</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{totalAmount.toLocaleString("en")}</Text>
            <Text style={styles.summaryLabel}>إجمالي المبلغ</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{unpaidLoads}</Text>
            <Text style={styles.summaryLabel}>غير مدفوعة</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} style={{marginRight: 4,}} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="البحث في الحمولات..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
        </View>
      </View>

      <FlatList
        data={filteredLoads}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <LoadCard
            index={index}
            load={item}
            onPress={() => router.push(`/client/${client.id}/load/${item.id}`)}
            onLongPress={() => handleDeleteLoad(item.id)}
          />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>لا توجد حمولات</Text>
            <Text style={styles.emptySubtitle}>اضغط على + لإضافة حمولة جديدة</Text>
          </View>
        }
      />
      

    {client.loads.length ?
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.7}
          onPress={() => router.push(`/client/${client.id}/invoice`)}

      >
        <LinearGradient
          colors={Gradients.primaryLight}
          style={styles.fabGradient}
        >
            <FileText size={24} color={Colors.surface} />

        </LinearGradient>
      </TouchableOpacity>
      :null}

      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.fab, client.loads.length ? {bottom:90}:null]}
        onPress={() => router.push(`/client/${client.id}/add-load`)}

        >
          <LinearGradient
            colors={Gradients.warning}
            style={styles.fabGradient}
          >
            <Plus size={24} color={Colors.surface} />
          </LinearGradient>
        </TouchableOpacity>




       {showAddClient && (
          <View style={styles.modal}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>تعديل بيانات العميل</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="اسم العميل"
                value={clientName}
                onChangeText={setClientName}
                autoFocus
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddClient(false);
                    setClientName('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>إلغاء</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={handleSave}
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
    paddingTop:20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: 16,
    padding: 4,
  },
  summaryCard: {
    marginHorizontal:12,
    marginBottom:16
,    borderRadius: 8,
    padding: 20,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.surface,
  },
  summaryLabel: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth:0.6,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontFamily:"almaraiB"

  },
  listContainer: {
    paddingBottom: 100,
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
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily:"almaraiR",
    color: Colors.textSecondary,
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
    borderRadius:8,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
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
    backgroundColor: Colors.primaryLight,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    fontFamily:"almaraiB",
    fontSize:13,
    
  },
  confirmButtonText: {
    fontSize:13,
    color: Colors.surface,
    textAlign: 'center',
    fontFamily:"almaraiB",
    
  },
});