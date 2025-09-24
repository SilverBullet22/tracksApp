import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { getDayIndex, getDayNumberAr } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { Calendar, CalendarFold, ChevronsLeft, ChevronsRight, DollarSign, Download, FileText, Timer, TrendingUp } from 'lucide-react-native';
import React, { useRef, useState } from 'react';

import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';


export default function ReportsScreen() {
  const { data } = useDataStore();
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

   const weekStart = new Date(selectedWeek);
    weekStart.setDate(weekStart.getDate() - getDayIndex(weekStart));
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

  const getWeeklyReport = () => {
    const start = new Date(weekStart.toDateString())
    const end = new Date(weekEnd.toDateString())


    const weeklyData: { [workerId: string]: { 
      name: string; 
      total: number; 
      days: number;
      dailyEarnings: { date: string; amount: number; trainNumber: string; client: string }[];
    } } = {};

    data.clients.forEach(client => {
      client.loads.forEach(load => {
        const loadDate = new Date(load.date);
        if (loadDate >= start && loadDate <= end) {
          load.workers.forEach(worker => {
            if (!weeklyData[worker.id]) {
              weeklyData[worker.id] = {
                name: worker.name,
                total: 0,
                days: 0,
                dailyEarnings: [],
              };
            }
            weeklyData[worker.id].total += load.amountPerWorker;
            weeklyData[worker.id].days += 1;
            weeklyData[worker.id].dailyEarnings.push({
              date: load.date,
              amount: load.amountPerWorker,
              trainNumber: load.trainNumber,
              client: client.name,
            });
          });
        }
      });
    });

    return Object.values(weeklyData);
  };



   const viewRef = useRef<any>('');
    
    const handleDownload = async() => {
      try {
        // الالتقاط
        const uri = await captureRef(viewRef, {
          format: 'png',
          quality: 1,
        });
  
        // طلب إذن الحفظ
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(uri);
          Alert.alert("تحميل الفاتورة",'تم حفظ الفاتورة كصورة في المعرض!');
        } else {
          Alert.alert('لم يتم منح الإذن للوصول إلى المعرض.');
        }
      } catch (error) {
        console.error('Error capturing invoice:', error);
      }
    };

  const generateInvoiceText = () => {
    const weekStart = new Date(selectedWeek);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: 'numeric',
      });
    };

    let invoice = `فاتورة أجور العمال الأسبوعية\n`;
    invoice += `من ${formatDate(weekStart)} إلى ${formatDate(weekEnd)}\n`;
    invoice += `تاريخ الإنشاء: ${formatDate(new Date())}\n`;
    invoice += `\n${'='.repeat(50)}\n\n`;

    const weeklyReport = getWeeklyReport();
    const totalWeeklyAmount = weeklyReport.reduce((sum, worker) => sum + worker.total, 0);

    weeklyReport.forEach((worker, index) => {
      invoice += `${index + 1}. العامل: ${worker.name}\n`;
      invoice += `   عدد أيام العمل: ${worker.days} يوم\n`;
      invoice += `   تفاصيل الأيام:\n`;
      
      worker.dailyEarnings.forEach((earning) => {
        const earningDate = new Date(earning.date);
        invoice += `     - ${formatDate(earningDate)}: ${earning.amount.toLocaleString()} د.ع`;
        invoice += ` (قاطرة ${earning.trainNumber} - ${earning.client})\n`;
      });
      
      invoice += `   الإجمالي: ${worker.total.toLocaleString()} د.ع\n\n`;
    });

    invoice += `${'='.repeat(50)}\n`;
    invoice += `إجمالي أجور الأسبوع: ${totalWeeklyAmount.toLocaleString()} د.ع\n`;
    invoice += `عدد العمال النشطين: ${weeklyReport.length} عامل\n`;
    
    return invoice;
  };

  const handleGenerateInvoice = async () => {
    try {
      setIsGeneratingReport(true);
      const invoiceText = generateInvoiceText();
      
      await Share.share({
        message: invoiceText,
        title: 'فاتورة أجور العمال الأسبوعية',
      });
    } catch (error) {
      Alert.alert('خطأ', 'فشل في إنشاء الفاتورة');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() - 7);
    setSelectedWeek(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() + 7);
    setSelectedWeek(newDate);
  };

  const goToCurrentWeek = () => {
    setSelectedWeek(new Date());
  };

  const formatWeekRange = () => {
    const weekStart = new Date(selectedWeek);
    weekStart.setDate(weekStart.getDate() - getDayIndex(weekStart));
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    return `( ${weekStart.toLocaleDateString('en-GB', { day: 'numeric' })} ${weekStart.toLocaleDateString('ar-GB', { month:"long" })} - ${ weekEnd.toLocaleDateString('en-GB',{ day: 'numeric'})} ${weekEnd.toLocaleDateString('ar-GB', { month: 'long'})} ) ${ weekEnd.toLocaleDateString('en-GB',{year: 'numeric' })}`;
  };

  const weeklyReport = getWeeklyReport();
  const totalWeeklyAmount = weeklyReport.reduce((sum, worker) => sum + worker.total, 0);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>التقارير الأسبوعية</Text>
        <Text style={styles.headerSubtitle}>تقرير أجور العمال</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        <ViewShot style={{backgroundColor:Colors.background}} ref={viewRef}>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>ملخص الأسبوع</Text>
            <View style={styles.summaryStats}>
              <View style={styles.summaryItem}>
                <TrendingUp size={24} color={Colors.success} />
                <Text style={styles.summaryNumber}>{weeklyReport.length}</Text>
                <Text style={styles.summaryLabel}>عامل نشط</Text>
              </View>
              <View style={styles.summaryItem}>
                <DollarSign size={24} color={Colors.primaryLight} />
                <Text style={styles.summaryNumber}>{totalWeeklyAmount.toLocaleString("en")}</Text>
                <Text style={styles.summaryLabel}>إجمالي الأجور</Text>
              </View>
            </View>
          </View>

          <View style={styles.reportCard}>
            <Text style={styles.reportTitle}>تفاصيل أجور العمال</Text>
            <View style={{alignItems:"center",borderBottomWidth:1, borderBottomColor:Colors.border,paddingBottom:10, justifyContent:"space-between", flexDirection:"row", gap:7}}>
                <View  style={{alignItems:"flex-start", gap:4}}>
                  <View style={styles.flexRow}>
                    <CalendarFold size={18} color={Colors.primaryLight} />
                    <Text style={[styles.infoText, {color:Colors.textSecondary}]}> من {formatDate(weekStart.toString())}</Text>
                  </View>
                  <View style={styles.flexRow}>
                    <Timer size={18} color={Colors.primaryLight} />
                    <Text style={[styles.infoText, {color:Colors.textSecondary}]}> يوم {getDayNumberAr(weekStart)}</Text>
                  </View>
                </View>
                <View style={{alignItems:"flex-start", gap:4}}>
                  <View style={styles.flexRow}>
                      <CalendarFold size={18} color={Colors.primaryLight} />
                      <Text style={[styles.infoText, {color:Colors.textSecondary}]}>الى  {formatDate(weekEnd.toString())}</Text>
                  </View><View style={styles.flexRow}>
                      <Timer size={18} color={Colors.primaryLight} />
                      <Text style={[styles.infoText, {color:Colors.textSecondary}]}>يوم {getDayNumberAr(weekEnd)}</Text>
                  </View>
                </View>
                
            </View>
            {weeklyReport.length > 0 ? (
              weeklyReport.map((worker, index) => (
                <View key={worker.name} style={[styles.workerRow, index>=weeklyReport.length-1&&{borderBottomWidth:0}]}>
                  <View style={styles.workerInfo}>
                    <Text style={styles.workerName}>{worker.name}</Text>
                    <Text style={styles.workerDays}>{worker.days} يوم عمل</Text>
                  </View>
                  <Text style={styles.workerAmount}>{worker.total.toLocaleString("en")} {"\ufdfc"}</Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyReport}>
                <FileText size={48} color={Colors.textSecondary} />
                <Text style={styles.emptyText}>لا توجد بيانات لهذا الأسبوع</Text>
              </View>
            )}
          </View>
        </ViewShot>
        

        <View style={styles.weekNavigation}>
          <TouchableOpacity style={styles.weekButton} onPress={goToPreviousWeek}>
            {/* <Text style={styles.weekButtonText}>الأسبوع السابق</Text> */}
            <ChevronsRight size={22} color={Colors.primaryLight}/>

          </TouchableOpacity>
          
          <TouchableOpacity style={styles.currentWeekButton} onPress={goToCurrentWeek}>
            <Calendar size={16} color={Colors.primaryLight} />
            <Text style={styles.currentWeekText}>{formatWeekRange()}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.weekButton} onPress={goToNextWeek}>
            {/* <Text style={styles.weekButtonText}>الأسبوع التالي</Text> */}
            <ChevronsLeft size={22} color={Colors.primaryLight}/>
          </TouchableOpacity>
        </View>

        {weeklyReport.length > 0 && (
          <TouchableOpacity 
            style={styles.exportButton}
            onPress={handleDownload}
            activeOpacity={0.5}
            disabled={isGeneratingReport}
          >
            <LinearGradient
              colors={Gradients.secondary}
              style={styles.exportGradient}
            >
              <Download size={20} color={Colors.surface} />
              <Text style={styles.exportText}>
                {isGeneratingReport ? 'جاري الإنشاء...' : 'إنشاء فاتورة'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}



 const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: '2-digit',
      year: 'numeric',
    });
  };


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
    fontFamily:"almaraiB",
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    // padding: 16,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 20,
    margin: 12,
    borderColor: Colors.border,
    borderWidth:0.6,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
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
    color: Colors.text,
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginTop: 4,
  },
  reportCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 20,
    margin: 12,
    marginTop:0,
    borderColor: Colors.border,
    borderWidth:0.6,
  },
  reportTitle: {
    fontSize: 17,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  workerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 14,
    fontFamily:"almaraiB",
    color: Colors.text,
  },
  workerDays: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  workerAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primaryLight,
  },
  emptyReport: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 15,
    fontFamily:"almaraiR",
    color: Colors.textSecondary,
    marginTop: 16,
  },
  exportButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    marginHorizontal:12

  },
  exportGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  exportText: {
    color: Colors.surface,
    fontSize: 14,
    fontFamily:"almaraiB",
    marginLeft: 8,
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginInline: 12,
    marginBottom: 16,
    backgroundColor: Colors.surface,
    borderWidth:0.6,
    borderColor:Colors.border ,
    borderRadius: 8,
    overflow:"hidden"


  },
  weekButton: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 12,
    

  },
  weekButtonText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    fontFamily:"almaraiB",

  },
  currentWeekButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    elevation: 1,
    shadowColor: Colors.border,
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  currentWeekText: {
    color: Colors.text,
    fontSize: 13,
    fontFamily:"almaraiB",
    marginLeft: 8,
    
  },



     flexRow:{
        flexDirection:"row",
        // flexGrow:1,
        gap:5,
        alignItems:"center",
        justifyContent:"center"
    },

    infoText:{
        fontSize:13,
        fontFamily:"almaraiB"
    },
});