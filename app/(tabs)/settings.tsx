import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Database,
  Download,
  Info,
  Share2,
  Shield,
  Trash2,
  Upload
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SettingsScreen() {
  const { data,clearAllData, exportData, importData } = useDataStore();
  const [isExporting, setIsExporting] = useState(false);

  const handleExportData = async () => {
    try {
      setIsExporting(true);
      const jsonData = await exportData();
      if (jsonData) {
        await Share.share({
          message: jsonData,
          title: 'نسخة احتياطية من بيانات التطبيق',
        });
      }
    } catch (error) {
      Alert.alert('خطأ', 'فشل في تصدير البيانات');
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: () => {
            clearAllData()
            Alert.alert('تم', 'تم حذف جميع البيانات');
          },
        },
      ]
    );
  };

  const totalClients = data.clients.length;
  const totalLoads = data.clients.reduce((sum, client) => sum + client.loads.length, 0);
  const totalWorkers = data.workers.length;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>الإعدادات</Text>
        <Text style={styles.headerSubtitle}>إدارة البيانات والنسخ الاحتياطي</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>إحصائيات البيانات</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Database size={24} color={Colors.primary} />
              <Text style={styles.statNumber}>{totalClients}</Text>
              <Text style={styles.statLabel}>عميل</Text>
            </View>
            <View style={styles.statItem}>
              <Shield size={24} color={Colors.success} />
              <Text style={styles.statNumber}>{totalLoads}</Text>
              <Text style={styles.statLabel}>حمولة</Text>
            </View>
            <View style={styles.statItem}>
              <Info size={24} color={Colors.warning} />
              <Text style={styles.statNumber}>{totalWorkers}</Text>
              <Text style={styles.statLabel}>عامل</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>النسخ الاحتياطي</Text>
          
          <TouchableOpacity activeOpacity={0.7}
            style={styles.settingItem}
            onPress={handleExportData}
            disabled={isExporting}
          >
            <View style={styles.settingIcon}>
              <Download size={24} color={Colors.success} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>تصدير البيانات</Text>
              <Text style={styles.settingSubtitle}>
                إنشاء نسخة احتياطية من جميع البيانات
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Upload size={24} color={Colors.primary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>استيراد البيانات</Text>
              <Text style={styles.settingSubtitle}>
                استعادة البيانات من نسخة احتياطية
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إدارة البيانات</Text>
          
          <TouchableOpacity activeOpacity={0.7} style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Share2 size={24} color={Colors.secondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>مشاركة التطبيق</Text>
              <Text style={styles.settingSubtitle}>
                مشاركة التطبيق مع الآخرين
              </Text>
            </View>
          </TouchableOpacity>


          <TouchableOpacity activeOpacity={0.7}
            style={styles.settingItem}
            onPress={handleClearData}
          >
            <View style={[styles.settingIcon, styles.dangerIcon]}>
              <Trash2 size={24} color={Colors.danger} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.dangerText]}>
                حذف جميع البيانات
              </Text>
              <Text style={styles.settingSubtitle}>
                حذف جميع العملاء والحمولات والعمال
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} onPress={()=>router.push("/myProfile")} style={[styles.settingItem, {position:"relative"}]}>
            <View style={styles.settingIcon}>
              <Share2 size={24} color={Colors.secondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>معلومات عن المبرمج</Text>
              <Text style={styles.settingSubtitle}>
                 المبرمج: محمد ناصر باحارثه
              </Text>
              <Text style={[styles.settingSubtitle, {marginTop:3}]}>
                 هاتف: 774708627
              </Text>

            </View>
              <ChevronLeft style={{position:"absolute", right:10}} size={26} color={Colors.secondary}/>

          </TouchableOpacity>
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appName}>حساب أجور العمال</Text>
          <Text style={styles.appVersion}>الإصدار 1.0.0</Text>
          <Text style={styles.appDescription}>
            تطبيق لإدارة وحساب أجور عمال حمول القواطر
          </Text>
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 16,
  },
  statsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 20,
    marginBottom: 24,
    borderColor: Colors.border,
    borderWidth:0.6,
  },
  statsTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.accent,
    textAlign: 'center',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginTop: 4,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily:"almaraiB",
    color: Colors.text,
    marginBottom: 8,
  },
  settingItem: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: Colors.border,
    borderWidth:0.6,
    shadowColor: Colors.text,
  },
  settingIcon: {
    width: 48,
    height: 48,
    borderRadius: 30,
    backgroundColor: `${Colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  dangerIcon: {
    backgroundColor: `${Colors.danger}20`,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontFamily:"almaraiB",
    marginBottom: 4,
  },
  dangerText: {
    color: Colors.danger,
  },
  settingSubtitle: {
    fontSize: 13,
    fontFamily:"almaraiR",
    color: Colors.textSecondary,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  appName: {
    fontSize: 17,
    fontFamily: "almaraiB",
    color: Colors.accent,
    marginBottom: 8,
  },
  appVersion: {
    fontSize: 13,
    fontFamily:"almaraiR",
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  appDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily:"almaraiR",
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});