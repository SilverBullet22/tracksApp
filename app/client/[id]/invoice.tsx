import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { getDayIndex, getDayNumberAr, getLoadsByDateRange } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { Stack, useLocalSearchParams } from 'expo-router';
import { CalendarArrowDown, CalendarArrowUp, CalendarFold, ChevronsLeft, ChevronsRight, User } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';

import DateTimePicker from '@react-native-community/datetimepicker';


const Invoice = () => {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { data } = useDataStore();
    const client = data.clients.find(c => c.id === id);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - getDayIndex(weekStart));
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);




    
    
    const [showFromCalender, setShowFromCalender] = useState(false);
    const [showToCalender, setShowToCalender] = useState(false);
    
    const [selectedFromDate, setSelectedFromDate] = useState(weekStart);
    const [selectedToDate, setSelectedToDate] = useState(weekEnd);
    const selectedLoad = getLoadsByDateRange(client, selectedFromDate, selectedToDate)
    // console.log("loadrrr", selectedLoad)
    
    
    
    const totalAmountOfDays = selectedLoad.reduce((sum, load) => sum + load.totalAmount, 0);

    const getTotalForWorker =(workerId:any)=>{
      let total = 0;
      selectedLoad.forEach(load => {
        const exists = load.workers.some(w => w.id === workerId);
        if(exists){
          total += load.amountPerWorker
        }
      })
      return total
    }

    
  const onChangeToDate = (event: any, selectedDate?: Date) => {      
      setShowToCalender(false);
      if (selectedDate) {
        setSelectedToDate(selectedDate);

      }
    };

     const onChangeFromDate = (event: any, selectedDate?: Date) => {      
      setShowFromCalender(false);
      if (selectedDate) {
        setSelectedFromDate(selectedDate);

      }
    };

    const formatFromToDate = (weekStart, weekEnd) =>{
      return `( ${weekStart.toLocaleDateString('en-GB', { day: 'numeric' })} ${weekStart.toLocaleDateString('ar-GB', { month:"long" })} - ${ weekEnd.toLocaleDateString('en-GB',{ day: 'numeric'})} ${weekEnd.toLocaleDateString('ar-GB', { month: 'long'})} )`;
    }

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
    // const amountPerWorker = selectedWorkers.length > 0 ? totalAmount / selectedWorkers.length : 0;

    const renderItem = ( item, index ) => (
        <View key={index} style={[styles.row, { flexDirection: 'row' , gap:5}]}>
        {/* Column 1: رقم القاطرة */}
        <View style={styles.colSmall}>
            <Text style={styles.loco}>{index+1}</Text>
        </View>

        {/* Column 2: اليوم + التاريخ */}
        <View style={styles.colLarge}>
            <Text style={styles.day}>{getDayNumberAr(item.date)}</Text>
            <Text style={styles.date}>{formatDate(item.date)}</Text>
        </View>

        {/* Column 3: المبلغ الاجمالي */}
        <View style={styles.colLarge}>
            <Currency value={item.totalAmount} />
        </View>

        {/* Column 4: العمال */}
        <View style={styles.colLarge}>
            <View style={{ marginTop: 0 }}>
            {item.workers.map((worker:any, index:number) => (
                <Text key={index} style={styles.worker}>{worker.name}</Text>
            ))} 
            </View>
        </View>

        {/* Column 5: أجرة العامل */}
        <View style={styles.colLarge}>
            <Text style={styles.workerFare}><Currency value={item.totalAmount/item.workers.length}/></Text>
        </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Stack.Screen options={{
                headerShown:false
            }}/>
            <LinearGradient
                colors={Gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>فاتورة الحمول</Text>
                <Text style={styles.headerSubtitle}>العميل: {client?.name}</Text>
            </LinearGradient>
            

            <ScrollView>

                <ViewShot style={styles.scrollContainer} ref={viewRef}>
                    <View style={{paddingVertical:14, paddingHorizontal:15, paddingBottom:8, gap:10}}>
                        <Text style={{textAlign:"center",fontSize:23,color:Colors.primaryLight, fontFamily:"almaraiB"}}>فاتورة</Text>

                        <View style={{flexDirection:"row", justifyContent:"space-between"}}>
                            <View style={{alignItems:"flex-start", width:"50%", gap:7}}>
                                <View style={styles.flexRow}>
                                    <User size={18} color={Colors.primaryLight} />
                                    <Text style={styles.infoText}>العميل: {client?.name}</Text>
                                </View>
                                <View style={styles.flexRow}>
                                    <CalendarFold size={18} color={Colors.primaryLight} />
                                    <Text style={[styles.infoText, {color:Colors.textSecondary}]}> من {formatDate(selectedFromDate.toString())}  |  {getDayNumberAr(selectedFromDate)}</Text>
                                </View>
                                <View style={styles.flexRow}>
                                    <CalendarFold size={18} color={Colors.primaryLight} />
                                    <Text style={[styles.infoText, {color:Colors.textSecondary}]}>الى  {formatDate(selectedToDate.toString())}  |  {getDayNumberAr(selectedToDate)}</Text>
                                </View>
                            </View>

                            <View style={{ gap:7, alignItems:"center", justifyContent:"center" ,width:"50%",borderStartWidth:1,borderColor:Colors.border,}}>
                                <Text style={[styles.infoText, {fontSize:17}]}>الاجمالي</Text>
                                <Text style={{fontFamily:"almaraiB", fontSize:20,color:Colors.primaryLight}}>{totalAmountOfDays?.toLocaleString("en")}</Text>


                            </View>

                        </View>
                    
                        
                    </View>
                    <View style={{borderRadius:8, overflow:"hidden", margin:5}}>
                        <View style={[styles.tableHeader, { flexDirection: 'row' , gap:5}]}>
                            <Text style={[styles.headerCell, styles.colSmall]}>ر.ق</Text>
                            <Text style={[styles.headerCell, styles.colLarge]}>اليوم / التاريخ</Text>
                            <Text style={[styles.headerCell, styles.colLarge]}>الإجمالي</Text>
                            <Text style={[styles.headerCell, styles.colLarge]}>العمال</Text>
                            <Text style={[styles.headerCell, styles.colLarge]}>أجرة العامل</Text>
                        </View>

                        <View>{selectedLoad.map((load, index)=> renderItem(load, index))}</View>
                    </View>


                    <View style={{flexDirection:"row", marginHorizontal:15, marginBottom:8, marginTop:3, alignItems:"center" , justifyContent:"center", flexWrap:"wrap", gap:4}}>
                      {
                        data.workers.map(item =>{
                           let c = getTotalForWorker(item.id)
                          if(c){
                            return(
                              <View  key={item.id} style={styles.workerPrice}>
                                <Text style={styles.workerPriceLabel}>{item.name}</Text>
                                <Text style={styles.workerPriceSubLabel}>{c.toLocaleString("en")}</Text>
                              </View>
                          )}else return null
                        })
                      }   

                    </View>

                  <View style={styles.devider} />
                      <View style={[styles.footer, {marginVertical:10}]}>
                        <Text style={styles.footerText}>شكراً لتعاملكم معنا</Text>
                      <Text style={[styles.footerText, {fontSize:12}]}>قام ببرمجة هذا التطبيق المهندس <Text style={{color:Colors.primaryLight}}>محمد ناصر باحارثة</Text></Text>
                  </View>

                </ViewShot>
                
            </ScrollView>
            
         
            <View style={styles.weekNavigation}>
              <TouchableOpacity style={styles.weekButton}>
                <ChevronsRight size={22} color={Colors.primaryLight}/>
              </TouchableOpacity>

               <TouchableOpacity style={styles.weekButton} onPress={()=>setShowFromCalender(true)}>
                <CalendarArrowDown size={22} color={Colors.primaryLight}/>
              </TouchableOpacity>
                {showFromCalender && (
                <DateTimePicker
                  value={selectedFromDate}
                  mode="date" 
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChangeFromDate}
                />
              )}
              
              <TouchableOpacity style={styles.currentWeekButton}>
                <Text style={styles.currentWeekText}>{formatFromToDate(selectedFromDate, selectedToDate)}</Text>
                <Text style={styles.currentWeekText}>{ selectedFromDate.toLocaleDateString('en-GB',{year: 'numeric' })}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.weekButton} onPress={()=>setShowToCalender(true)}>
                <CalendarArrowUp size={22} color={Colors.primaryLight}/>
              </TouchableOpacity>
               {showToCalender && (
                <DateTimePicker
                  value={selectedToDate}
                  mode="date" 
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChangeToDate}
                />
              )}

              <TouchableOpacity style={styles.weekButton}>
                <ChevronsLeft size={22} color={Colors.primaryLight}/>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.button} onPress={handleDownload}>
                <Text style={styles.buttonText}>تصدير كـ JPG</Text>
                
                </TouchableOpacity>
            </View>
        </View>
    )
}

function Currency({ value }:any) {
  return <Text style={styles.currency}>{value.toLocaleString("en")}</Text>;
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 16,
    fontFamily:"almaraiB",
    color: Colors.textSecondary,
  },
  
  content: {
    flex: 1,
  },
  header: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    paddingBottom:20
  },
  headerTitle: {
    fontSize: 22,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily:"almaraiB",
    textAlign: 'center',
  },

  scrollContainer:{
    backgroundColor:Colors.surface, 
    borderWidth:0.6,
    borderColor:Colors.border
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

  tableHeader: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: Colors.primaryLight,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  headerCell: {
    fontSize: 12,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
  },
  row: {
    paddingVertical: 6,
    marginHorizontal: 8,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  colSmall: {
    width: 30,
    alignItems: 'center',
    justifyContent:"center",

  },
  colLarge: {
    width: '21%',
    alignItems:"center",
    justifyContent:"center",
    paddingHorizontal: 4,
  },
  colLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  loco: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 2,
  },
  day: {
    fontSize: 11,
    fontFamily:"almaraiB",
    fontWeight: '500',
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight:500,
    marginTop: 2,
  },
  currency: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  worker: {
    fontFamily:"almaraiB",
    fontSize: 11,
  },
  workerFare: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },


  workerPrice:{
      backgroundColor:Colors.primaryLight+'08',
      paddingHorizontal:15,
      paddingVertical:4,
      borderRadius:5,
      width:"32.2%",
      justifyContent:"flex-start",
      alignItems:"center",
      borderWidth:0.5,
      borderColor:Colors.primaryLight+80
  },

  workerPriceLabel:{
      fontFamily:"almaraiB",
      fontSize:11
  },
  workerPriceSubLabel:{
    fontSize:12,
    fontWeight:"bold",
    color:Colors.textSecondary  
  },
  footer: {
    marginVertical:20,
    marginHorizontal:10
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontFamily:"almaraiB",
    fontSize: 14,
  },

  dateButton:{
    gap:4, 
    alignItems:"flex-start",
    backgroundColor:Colors.surface,
    paddingVertical:10,
    paddingHorizontal:20,
    flex:1,
    borderRadius:8,
    borderColor: Colors.primaryLight+60,
    borderWidth:1
  },

   devider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal:40
  },
   footerText: {
    fontSize: 13,
    textAlign:"center",
    fontFamily: 'almaraiB',
    color: Colors.textSecondary,
  },






  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginInline: 12,
    backgroundColor: Colors.surface,
    borderWidth:0.8,
    borderColor:Colors.border ,
    borderRadius: 8,
    overflow:"hidden",


  },
  weekButton: {
    paddingHorizontal: 10,
    paddingVertical: 12,

  },
  weekButtonText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    fontFamily:"almajraiB",

  },
  currentWeekButton: {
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
    fontSize: 12.5,
    fontFamily:"almaraiB",
    marginLeft: 8,
    
  },
});



export default Invoice
