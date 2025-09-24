import { ClientCard } from '@/components/ClientCard';
import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Crown, Plus, Search, TrendingUp, Users } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function HomeScreen() {
  const { data, addClient, isLoading } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');

  const filteredClients = data.clients.filter(client =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddClient = () => {
    if (newClientName.trim()) {
    const exists = data.clients.some(
      (c) =>
        c.name.trim() === newClientName.trim()
    );

    if (exists) {
      Alert.alert("لا يمكن اضافة هذا العميل","هذا العميل موجود من قبل")
    }else{
      addClient({ name: newClientName.trim(), loads: [] });
    }
      setNewClientName('');
      setShowAddClient(false);
    }
  };

  const totalClients = data.clients.length;
  const totalLoads = data.clients.reduce((sum, client) => sum + client.loads.length, 0);
  const totalAmount = data.clients.reduce(
    (sum, client) => sum + client.loads.reduce((loadSum, load) => loadSum + load.totalAmount, 0),
    0
  );
  

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container]}>
      <LinearGradient
            colors={Gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <View style={styles.headerTop}>
              <TouchableOpacity
                style={styles.globalProfileButton}
                onPress={() => router.push("/myProfile")}
              >
                <Crown size={20} color={Colors.surface} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>حساب أجور العمال</Text>
              <TouchableOpacity
                style={styles.globalSearchButton}
                onPress={() => router.push('/search')}
              >
                <Search size={20} color={Colors.surface} />
              </TouchableOpacity>
            </View>
            <Text style={styles.headerSubtitle}>إدارة حمولات القواطر</Text>
            
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <Users size={24} color={Colors.surface} />
                <Text style={styles.statNumber}>{totalClients}</Text>
                <Text style={styles.statLabel}>عميل</Text>
              </View>
              
              <View style={styles.statCard}>
                <TrendingUp size={24} color={Colors.surface} />
                <Text style={styles.statNumber}>{totalLoads}</Text>
                <Text style={styles.statLabel}>حمولة</Text>
              </View>
              
              <View style={styles.statCard}>
                <Text style={styles.statCurrency}>{"\ufdfc"}</Text>
                <Text style={styles.statNumber}>{(totalAmount / 1000).toFixed(0)} <Text style={{fontFamily:"almaraiB", fontSize:14}}>الف</Text></Text>
                <Text style={styles.statLabel}>إجمالي</Text>
              </View>
            </View>
          </LinearGradient>


      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} style={{marginRight:4}} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="البحث عن عميل..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
        </View>
      </View>

      <FlatList
        data={filteredClients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ClientCard
            client={item}
            onPress={() => router.push(`/client/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Users size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>لا يوجد عملاء</Text>
            <Text style={styles.emptySubtitle}>اضغط على + لإضافة عميل جديد</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddClient(true)}
      >
        <LinearGradient
          colors={Gradients.secondary}
          style={styles.fabGradient}
        >
          <Plus size={24} color={Colors.surface} />
        </LinearGradient>
      </TouchableOpacity>

      {showAddClient && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>إضافة عميل جديد</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="اسم العميل"
              value={newClientName}
              onChangeText={setNewClientName}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddClient(false);
                  setNewClientName('');
                }}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddClient}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    fontFamily:"almaraiB",
    fontSize: 18,
    color: Colors.textSecondary,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 30,
    paddingHorizontal: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  globalSearchButton: {
    position: 'absolute',
    right: 5,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  globalProfileButton: {
    position: 'absolute',
    left: 5,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 25,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily:"almaraiR",
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    marginHorizontal: 10,

  },
  statCard: {
    alignItems: 'center',
    paddingVertical: 16,
    minWidth: 80,
  },
  statNumber: {
    fontSize: 20,
    color: Colors.surface,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  statCurrency: {
    fontSize: 17,
    color: Colors.surface,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 14,
    paddingVertical:20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderColor: Colors.border,
    borderWidth:1.5
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.text,
  },
  listContainer: {
    paddingBottom: 100,
    marginHorizontal:10,
    gap:10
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