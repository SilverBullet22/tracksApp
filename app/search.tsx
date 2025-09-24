import Input from '@/components/Input';
import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { Client, Load } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Calendar, Search, Truck, Users } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

interface SearchResult {
  load: Load;
  client: Client;
}

export default function SearchScreen() {
  const { data } = useDataStore();
  const [searchQuery, setSearchQuery] = useState('');


  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const results: SearchResult[] = [];
    const query = searchQuery.toLowerCase().trim();

    data.clients.forEach(client => {
      client.loads.forEach(load => {
        const searchableText = [
          load.date,
          load.quantity.toString(),
          load.unitPrice.toString(),
          load.totalAmount.toString(),
          client.name,
          ...load.workers.map(w => w.name),
        ].join(' ').toLowerCase();

        if (searchableText.includes(query)) {
          results.push({ load, client });
        }
      });
    });

    return results.sort((a, b) => new Date(b.load.date).getTime() - new Date(a.load.date).getTime());
  }, [searchQuery, data]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: "2-digit",
      day: 'numeric',
    });
  };

  const handleLoadPress = (clientId: string, loadId: string) => {
    router.push(`/client/${clientId}/load/${loadId}`);
  };

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => handleLoadPress(item.client.id, item.load.id)}
    >
      <View style={styles.resultHeader}>
        <View style={styles.trainInfo}>
          <Truck size={16} color={Colors.primary} />
          <Text style={styles.trainNumber}>{item.load.trainNumber}</Text>
        </View>
        <View style={styles.dateInfo}>
          <Calendar size={16} color={Colors.textSecondary} />
          <Text style={styles.date}>{formatDate(item.load.date)}</Text>
        </View>
      </View>

      <Text style={styles.clientName}>{item.client.name}</Text>

      <View style={styles.resultDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>الكمية:</Text>
          <Text style={styles.detailValue}>{item.load.quantity}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>المبلغ:</Text>
          <Text style={styles.detailValue}>{item.load.totalAmount.toLocaleString("en")} {"\uFDFC"}</Text>
        </View>
      </View>

      <View style={styles.workersInfo}>
        <Users size={16} color={Colors.secondary} />
        <Text style={styles.workersText}>
          {item.load.workers.map(w => w.name).join(', ')}
        </Text>
      </View>

      <View style={styles.statusBadge}>
        <View style={[
          styles.statusIndicator,
          { backgroundColor: item.load.isPaid ? Colors.success : Colors.warning }
        ]} />
        <Text style={styles.statusText}>
          {item.load.isPaid ? 'تم الدفع' : 'لم يتم الدفع'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      <LinearGradient
        colors={Gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>البحث في الحمولات</Text>
        <Text style={styles.headerSubtitle}>ابحث بأي معلومة: رقم القاطرة، التاريخ، العميل، العامل</Text>
      </LinearGradient>


      

      <View style={styles.searchContainer}>
        <Input styles={styles} setSearchQuery={setSearchQuery} searchQuery={searchQuery} />
      </View>

      {searchQuery.trim() === '' ? (
        <View style={styles.emptyState}>
          <Search size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>ابدأ البحث</Text>
          <Text style={styles.emptySubtitle}>
            اكتب في مربع البحث للعثور على الحمولات
          </Text>
        </View>
      ) : searchResults.length === 0 ? (
        <View style={styles.emptyState}>
          <Search size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>لا توجد نتائج</Text>
          <Text style={styles.emptySubtitle}>
            لم يتم العثور على حمولات تطابق البحث
          </Text>
        </View>
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => `${item.client.id}-${item.load.id}`}
          renderItem={renderSearchResult}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButton: {
    padding: 8,
  },
  header: {
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom:20

  },
  headerTitle: {
    fontSize: 21,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily:"almaraiR",
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 20,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth:0.6,
    borderColor: Colors.border

  },
  searchInput: {
    flex: 1,
    fontFamily:"almaraiB",
    fontSize: 13,
    color: Colors.text,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    color: Colors.text,
    marginTop: 16,
    fontFamily:"almaraiB",
    marginBottom: 5,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily:"almaraiB",
    textAlign: 'center',
  },
  resultsList: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  resultCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trainNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 6,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'right',
  },
  resultDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginRight: 6,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  workersInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  workersText: {
    fontSize: 12,
    color: Colors.secondary,
    fontFamily:"almaraiB",

    marginLeft: 6,
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontFamily:"almaraiB",
  
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});