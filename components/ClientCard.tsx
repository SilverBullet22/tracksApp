import { Colors, Gradients } from '@/constants/colors';
import { Client } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, DollarSign, Users } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ClientCardProps {
  client: Client;
  onPress: () => void;
}

export const ClientCard: React.FC<ClientCardProps> = ({ client, onPress }) => {
  const totalLoads = client.loads.length;
  const totalAmount = client.loads.reduce((sum, load) => sum + load.totalAmount, 0);
  const unpaidLoads = client.loads.filter(load => !load.isPaid).length;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.container}>
      <LinearGradient
        colors={Gradients.primaryLight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <Text style={styles.clientName}>{client.name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{totalLoads}</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Calendar size={16} color={Colors.surface} />
            <Text style={styles.statText}>{totalLoads} حمولة</Text>
          </View>
          
          <View style={styles.statItem}>
            <DollarSign size={16} color={Colors.surface} />
            <Text style={styles.statText}>{totalAmount.toLocaleString('en')} {"\ufdfc"}</Text>
          </View>
          
          {unpaidLoads > 0 && (
            <View style={styles.statItem}>
              <Users size={16} color={Colors.gold} />
              <Text style={[styles.statText, { color: Colors.gold }]}>
                {unpaidLoads} غير مدفوعة
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {    
    borderRadius: 12,
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  gradient: {
    padding: 20,
    borderRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  clientName: {
    fontSize: 17,
    fontFamily:"almaraiB",
    color: Colors.surface,
    flex: 1,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 12,
  },
  badgeText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statText: {
    color: Colors.surface,
    fontSize: 13,
    fontFamily:"almaraiR",
    marginLeft: 6,
  },
});