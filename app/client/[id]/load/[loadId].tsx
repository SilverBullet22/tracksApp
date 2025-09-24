import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { getDayNumberAr } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Edit3,
  Package,
  TimerReset,
  Trash2,
  Truck,
  User
} from 'lucide-react-native';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function LoadDetailScreen() {
  const { id, loadId } = useLocalSearchParams<{ id: string; loadId: string }>();
  const { data, updateLoad, deleteLoad } = useDataStore();
  
  const client = data.clients.find(c => c.id === id);
  const load = client?.loads.find(l => l.id === loadId);

  if (!client || !load) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>الحمولة غير موجودة</Text>
      </View>
    );
  }

  const handleTogglePayment = () => {
    Alert.alert(
      load.isPaid ? 'إلغاء الدفع' : 'تأكيد الدفع',
      load.isPaid 
        ? 'هل تريد إلغاء حالة الدفع لهذه الحمولة؟'
        : 'هل تم دفع أجور هذه الحمولة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: load.isPaid ? 'إلغاء الدفع' : 'تأكيد الدفع',
          onPress: () => {
            updateLoad(client.id, load.id, { 
              ...load, 
              isPaid: !load.isPaid,
              paymentDate: !load.isPaid ? new Date().toISOString().split('T')[0] : undefined
            });
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذه الحمولة؟ لا يمكن التراجع عن هذا الإجراء.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: () => {
            deleteLoad(client.id, load.id);
            router.back();
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: `قاطرة ${load.trainNumber}`,
          headerStyle: { backgroundColor: Colors.primaryLight },
          headerTintColor: Colors.surface,
          headerTitleStyle: {fontSize:20, fontFamily: 'almaraiB' },
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => router.push(`/client/${client.id}/load/${load.id}/edit`)}
              >
                <Edit3 size={20} color={Colors.surface} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={handleDelete}
              >
                <Trash2 size={20} color={Colors.surface} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={load.isPaid ? Gradients.success : Gradients.warning}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statusCard}
        >
          <View style={styles.statusIcon}>
            {load.isPaid ? (
              <CheckCircle size={32} color={Colors.surface} />
            ) : (
              <Clock size={32} color={Colors.surface} />
            )}
          </View>
          <Text style={styles.statusTitle}>
            {load.isPaid ? 'تم الدفع' : 'في انتظار الدفع'}
          </Text>
          <Text style={styles.statusSubtitle}>
            {load.isPaid && load.paymentDate 
              ? `تم الدفع في ${formatDate(load.paymentDate)}`
              : 'لم يتم دفع الأجور بعد'
            }
          </Text>
        </LinearGradient>

        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>تفاصيل الحمولة</Text>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Truck size={20} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>رقم القاطرة</Text>
              <Text style={styles.detailValue}>{load.trainNumber}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <User size={20} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>صاحب الحمولة</Text>
              <Text style={styles.detailValue}>{client.name}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <TimerReset size={20} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>يوم الحمولة</Text>
              <Text style={styles.detailValue}>{getDayNumberAr(load.date)}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Calendar size={20} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>تاريخ الحمولة</Text>
              <Text style={styles.detailValue}>{formatDate(load.date)}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.quantityIcon}>
                <Package size={20} color={Colors.primary} />
              </Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>الكمية</Text>
              <Text style={styles.detailValue}>{load.quantity} وحدة</Text>
            </View>
          </View>

          <View style={[styles.detailRow, {borderBottomWidth:0}]}>
            <View style={styles.detailIcon}>
              <DollarSign size={20} color={Colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>سعر الوحدة</Text>
              <Text style={styles.detailValue}>{load.unitPrice.toLocaleString("en")} ريال</Text>
            </View>
          </View>
        </View>

        <View style={styles.calculationCard}>
          <Text style={styles.cardTitle}>الحسابات المالية</Text>
          
          <View style={styles.calculationRow}>
            <Text style={styles.calculationLabel}>المبلغ الإجمالي:</Text>
            <Text style={styles.calculationValue}>{load.totalAmount.toLocaleString("en")} {"\ufdfc"}</Text>
          </View>
          
          <View style={styles.calculationRow}>
            <Text style={styles.calculationLabel}>عدد العمال:</Text>
            <Text style={styles.calculationValue}>{load.workers.length} عامل</Text>
          </View>
          
          <View style={[styles.calculationRow, styles.highlightRow]}>
            <Text style={styles.calculationLabel}>نصيب كل عامل:</Text>
            <Text style={[styles.calculationValue, styles.highlightValue]}>
              {load.amountPerWorker.toLocaleString("en")} {"\uFDFC"}
            </Text>
          </View>
        </View>

        <View style={styles.workersCard}>
          <Text style={styles.cardTitle}>العمال المشاركون</Text>
          
          {load.workers.map((worker, index) => (
            <View key={worker.id} style={styles.workerRow}>
              <View style={styles.workerIcon}>
                <User size={20} color={Colors.primary} />
              </View>
              <View style={styles.workerInfo}>
                <Text style={styles.workerName}>{worker.name}</Text>
                <Text style={styles.workerAmount}>
                  {load.amountPerWorker.toLocaleString("en").split(".")[0]} {"\uFDFC"}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
        activeOpacity={0.5} 
          style={[styles.paymentButton, load.isPaid ? styles.unpaidButton : styles.paidButton]}
          onPress={handleTogglePayment}
        >
          <LinearGradient
            colors={load.isPaid ? Gradients.warning : Gradients.success}
            style={styles.paymentGradient}
          >
            {load.isPaid ? (
              <Clock size={20} color={Colors.surface} />
            ) : (
              <CheckCircle size={20} color={Colors.surface} />
            )}
            <Text style={styles.paymentText}>
              {load.isPaid ? 'إلغاء الدفع' : 'تأكيد الدفع'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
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
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: 16,
    padding: 4,
  },
  content: {
    flex: 1,
  },
  statusCard: {
    marginVertical: 15,
    marginHorizontal:10,
    borderRadius:8,
    padding: 24,
    alignItems: 'center',
  },
  statusIcon: {
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.surface,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  detailsCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    padding: 20,
   borderColor: Colors.border,
   borderWidth:0.6
  },
  cardTitle: {
    fontSize: 17,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  quantityIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primaryLight,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontFamily:"almaraiB",
  },
  calculationCard: {
    backgroundColor: Colors.surface,
    paddingTop:20,
    marginHorizontal: 12,
    marginBottom: 16,
    borderRadius: 8,
    overflow:"hidden",
    paddingHorizontal: 16,
    borderColor: Colors.border,
   borderWidth:0.6
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingBlock:10
  },
  calculationLabel: {
    fontSize: 14,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
  },
  calculationValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  highlightRow: {
    backgroundColor: `${Colors.primaryLight}20`,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginTop: 8,
    paddingBlock:15
  },
  highlightValue: {
    color: Colors.primaryLight,
    fontSize: 16,
  },
  workersCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: 12,
    marginBottom: 16,
    borderRadius: 8,
    padding: 20,
    borderWidth:0.6,
    borderColor: Colors.border
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  workerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 14,
    fontFamily:"almaraiB",
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  workerAmount: {
    fontSize: 14,
    color: Colors.primaryLight,
    fontWeight: 'bold',
  },
  paymentButton: {
    margin: 16,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 32,
  },
  paidButton: {},
  unpaidButton: {},
  paymentGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  paymentText: {
    color: Colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});