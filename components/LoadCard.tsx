import { Colors } from '@/constants/colors';
import { Load } from '@/types';
import { getDayNumberAr } from "@/utils/index.js";
import { Calendar, CheckCircle, Clock, DollarSign, Truck, Users } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface LoadCardProps {
  load: Load;
  onPress: () => void;
  onLongPress?: () => void;
}

export const LoadCard: React.FC<LoadCardProps> = ({ load, index, onPress, onLongPress }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: 'numeric',
    });
  };
  
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.5}
      style={[styles.container, load.isPaid ? styles.paidContainer : styles.unpaidContainer]}
    >
     
      <View style={styles.header}>
        <View style={styles.trainInfo}>
          <Truck size={20} color={Colors.text} />
          <Text style={styles.trainNumber}>قاطرة {index+1}</Text>
        </View>
        <View style={[styles.statusBadge, load.isPaid ? styles.paidBadge : styles.unpaidBadge]}>
          {load.isPaid ? (
            <CheckCircle size={16} color={Colors.success} />
          ) : (
            <Clock size={16} color={Colors.warning} />
          )}
          <Text style={[styles.statusText, load.isPaid ? styles.paidText : styles.unpaidText]}>
            {load.isPaid ? 'مدفوعة' : 'غير مدفوعة'}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <View style={{flexDirection:"row",alignItems:"center", gap:5}}>
            <Calendar size={16} color={Colors.text} />
            <Text style={styles.day}>{getDayNumberAr(load.date)}</Text>
          </View>
          <Text style={styles.detailText}>{formatDate(load.date)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.quantityText}>{load.quantity} وحدة</Text>
          <Text style={styles.priceText}>× {load.unitPrice.toLocaleString("en")} {"\uFDFC"}</Text>
        </View>

        <View style={styles.detailRow}>
          <Users size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText}>{load.workers.length} عامل</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.amountContainer}>
          <DollarSign size={18} color={Colors.primaryLight} />
          <Text style={styles.totalAmount}>{load.totalAmount.toLocaleString("en")} {"\ufdfc"}</Text>
        </View>
        <Text style={styles.perWorkerAmount}>
          {load.amountPerWorker.toLocaleString("en")} <Text style={{fontFamily:"almaraiR"}}>ريال لكل عامل </Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 8,
    padding: 16,
    borderWidth:0.6,
    borderColor: Colors.border,
    borderLeftWidth: 4,
  },
  paidContainer: {
    borderLeftColor: Colors.success,
  },
  unpaidContainer: {
    borderLeftColor: Colors.warning,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trainNumber: {
    fontSize: 14,
    fontFamily:"almaraiB",
    color: Colors.text,
    marginLeft: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paidBadge: {
    backgroundColor: `${Colors.success}20`,
  },
  unpaidBadge: {
    backgroundColor: `${Colors.warning}20`,
  },
  statusText: {
    fontSize: 11,
    fontFamily:"almaraiB",
    marginLeft: 4,
  },
  paidText: {
    color: Colors.success,
  },
  unpaidText: {
    color: Colors.warning,
  },
  details: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    justifyContent: 'space-between',
  },
  day:{
    fontSize:13,
    color: Colors.text,
    fontFamily:"almaraiB"
  },
  detailText: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  quantityText: {
    fontSize: 14,
    color: Colors.text,
    fontFamily:"almaraiB",
    fontWeight: '600',
  },
  priceText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primaryLight,
    marginLeft: 6,
  },
  perWorkerAmount: {
    fontSize: 12,
    alignItems:"center",
    color: Colors.textSecondary,
    textAlign: 'right',
    
  },
});