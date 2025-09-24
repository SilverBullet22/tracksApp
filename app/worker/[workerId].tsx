import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { getDayIndex } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Calendar, DollarSign, PhoneOutgoing, Trash2, TrendingUp, User } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface WorkerEarning {
  date: string;
  amount: number;
  trainNumber: string;
  clientName: string;
  loadId: string;
  clientId: string;
}

export default function WorkerDetailsScreen() {
  const { workerId } = useLocalSearchParams<{ workerId: string }>();
  const { data , deleteLoad, deleteWorker} = useDataStore();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  const worker = data.workers.find(w => w.id === workerId);

  
  const makeCall = (phone:string) =>{
    Linking.openURL(`tel:${phone}`)
  }


   const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - getDayIndex(weekStart));
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    // const selectedLoad = getLoadsByDateRange(client, weekStart, weekEnd)


 const handleDeleteClient = () => {
    const res=deleteWorker(worker?.id);
    if(res === "can not delete this worker"){
      Alert.alert(
          `لا يمكن حذف ${worker?.name}`,
            'هذا العامل مسجل في حملات من قبل ',
          [
            { text: 'موافق', style: 'cancel' },

          ]
        );

        return;
    }
    router.back();
  };


  const workerEarnings = useMemo(() => {
    if (!worker) return [];

    const earnings: WorkerEarning[] = [];
    
    data.clients.forEach(client => {
      client.loads.forEach(load => {
        const workerInLoad = load.workers.find(w => w.id === worker.id);
        if (workerInLoad) {
          earnings.push({
            date: load.date,
            amount: load.amountPerWorker,
            trainNumber: load.trainNumber,
            clientName: client.name,
            loadId: load.id,
            clientId: client.id,
          });
        }
      });
    });


    return earnings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [worker, data]);

  const filteredEarnings = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (selectedPeriod) {
      case 'week':
        return workerEarnings.filter(earning => new Date(earning.date) >= weekAgo);
      case 'month':
        return workerEarnings.filter(earning => new Date(earning.date) >= monthAgo);
      default:
        return workerEarnings;
    }
  }, [workerEarnings, selectedPeriod]);

  const totalEarnings = filteredEarnings.reduce((sum, earning) => sum + earning.amount, 0);
  const workingDays = filteredEarnings.length;
  const averageDaily = workingDays > 0 ? totalEarnings / workingDays : 0;

  if (!worker) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>العامل غير موجود</Text>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: 'numeric',
    });
  };

  const handleEarningPress = (clientId: string, loadId: string) => {
    router.push(`/client/${clientId}/load/${loadId}`);
  };

  const renderEarningItem = ({ item, index }: { item: WorkerEarning, index:number }) => (
    <TouchableOpacity
    activeOpacity={0.8}
      onPress={() => handleEarningPress(item.clientId, item.loadId)}
    >
      <LinearGradient
        colors={Gradients.primaryLight}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={styles.earningCard}
      >

        <View style={styles.earningHeader}>
          <View style={styles.earningInfo}>
            <Text style={styles.trainNumber}>قاطرة  {index+1}</Text>
            <Text style={styles.clientName}>{item.clientName}</Text>
          </View>
          <View style={styles.earningAmount}>
            <Text style={styles.amount}>{item.amount.toLocaleString("en")}</Text>
            <Text style={styles.currency}>ريال</Text>
          </View>
        </View>
        <View style={styles.earningDate}>
          <Calendar size={14} color={Colors.surface} />
          <Text style={styles.dateText}>{formatDate(item.date)}</Text>
        </View>

      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: false,
          
        }}
      />

      <LinearGradient
        colors={Gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.workerInfo}>
            
          <View style={{flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start"}}>
            <TouchableOpacity style={{marginTop:10}} onPress={handleDeleteClient}>
              <Trash2 size={22} color={Colors.surface}/>
            </TouchableOpacity>

            <View style={styles.avatarContainer}>
              <User size={32} color={Colors.surface} />
            </View>

            <TouchableOpacity style={{marginTop:10}} onPress={()=>makeCall(worker.phoneNumber)}>
              <PhoneOutgoing size={22} color={Colors.surface}/>
            </TouchableOpacity>
          </View>
          <View style={{alignItems:"center"}}>
            <Text style={styles.workerName}>{worker.name}</Text>
            <Text style={styles.workerSubtitle}>تفاصيل الأرباح والعمل</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.periodSelector}>
        <TouchableOpacity
          style={[styles.periodButton, selectedPeriod === 'week' && styles.activePeriod]}
          onPress={() => setSelectedPeriod('week')}
        >
          <Text style={[styles.periodText, selectedPeriod === 'week' && styles.activePeriodText]}>
            هذا الأسبوع
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, selectedPeriod === 'month' && styles.activePeriod]}
          onPress={() => setSelectedPeriod('month')}
        >
          <Text style={[styles.periodText, selectedPeriod === 'month' && styles.activePeriodText]}>
            هذا الشهر
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, selectedPeriod === 'all' && styles.activePeriod]}
          onPress={() => setSelectedPeriod('all')}
        >
          <Text style={[styles.periodText, selectedPeriod === 'all' && styles.activePeriodText]}>
            الكل
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <DollarSign size={24} color={Colors.primary} />
          <Text style={styles.statNumber}>{totalEarnings.toLocaleString("en").split(".")[0]}</Text>
          <Text style={styles.statLabel}>إجمالي الأرباح</Text>
        </View>
        
        <View style={styles.statCard}>
          <Calendar size={24} color={Colors.success} />
          <Text style={styles.statNumber}>{workingDays}</Text>
          <Text style={styles.statLabel}>أيام العمل</Text>
        </View>
        
        <View style={styles.statCard}>
          <TrendingUp size={24} color={Colors.secondary} />
          <Text style={styles.statNumber}>{averageDaily.toLocaleString("en").split(".")[0]}</Text>
          <Text style={styles.statLabel}>متوسط يومي</Text>
        </View>
      </View>

      <View style={styles.earningsSection}>
        {filteredEarnings.length > 0 ? (
          <FlatList
            data={filteredEarnings}
            keyExtractor={(item) => `${item.clientId}-${item.loadId}`}
            renderItem={renderEarningItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.earningsList}
          />
        ) : (
          <View style={styles.emptyEarnings}>
            <DollarSign size={48} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>لا توجد أرباح في هذه الفترة</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  backButton: {
    padding: 8,
  },
  header: {
    paddingTop: 35,
    paddingBottom:20,
    paddingHorizontal: 20,
  },
  workerInfo: {
    
    // alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  workerName: {
    fontSize: 23,
    fontFamily:"almaraiB",
    color: Colors.surface,
    marginBottom: 0,
  },
  workerSubtitle: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: 'rgba(255, 255, 255, 0.8)',
  },
  periodSelector: {
    flexDirection: 'row',
    // paddingHorizontal: 16,
    // paddingVertical: 16,
    justifyContent: "space-between",
    backgroundColor: Colors.border,
    marginVertical:15,
    borderRadius: 10,
    overflow:"hidden",
    marginHorizontal:12,
    borderWidth:0.6,
    borderColor: Colors.border

  },
  periodButton: {
    alignItems:"center",
    // paddingHorizontal: 20,
    paddingVertical: 12,
    // flexGrow:1,
    width:"33%",
    backgroundColor: Colors.surface,
    
    
  },
  activePeriod: {
    backgroundColor: Colors.primaryLight,
  },
  periodText: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
  },
  activePeriodText: {
    color: Colors.surface,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    gap:5,
    paddingVertical: 10,
    marginBottom:8,
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderColor: Colors.border,
    borderWidth:0.6,
    minWidth: 110,
    maxWidth:110,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  earningsSection: {
    flex: 1,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily:"almaraiB",
    color: Colors.text,
    marginBottom: 16,
  },
  earningsList: {
    paddingBottom: 20,
  },
  earningCard: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
    elevation: 2,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  earningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  earningInfo: {
    flex: 1,
  },
  trainNumber: {
    fontSize: 16,
    fontFamily:"almaraiB",
    color: Colors.surface,
    marginBottom: 4,
  },
  clientName: {
    fontSize: 14,
    fontFamily:"almaraiB",

    color: Colors.surface,
  },
  earningAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 18,
    fontFamily:"almaraiB",
  
    color: Colors.surface,
  },
  currency: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: Colors.surface,
    marginTop: 2,
  },
  earningDate: {
    flexDirection: 'row',
    alignItems: 'center',

  },
  dateText: {
    fontSize: 12,
    color: Colors.surface,
    marginLeft: 6,
  },
  emptyEarnings: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
});