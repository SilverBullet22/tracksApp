import { Colors, Gradients } from '@/constants/colors';
import { useDataStore } from '@/hooks/useDataStore';
import { Worker } from '@/types';
import { getDayNumberAr } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Calendar, Plus, Timer, Truck, Users, X } from 'lucide-react-native';
import React, { useState } from 'react';

import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function EditLoadScreen() {
  const { id, loadId } = useLocalSearchParams<{ id: string; loadId: string }>();
  const { data, updateLoad } = useDataStore();
  
  const client = data.clients.find(c => c.id === id);
  const load = client?.loads.find(l => l.id === loadId);

  const [selectedDate, setSelectedDate] = useState(load?.date);
  const [show, setShow] = useState(false);
  

  const [trainNumber, setTrainNumber] = useState(load?.trainNumber || '');
  const [quantity, setQuantity] = useState(load?.quantity.toString() || '');
  const [unitPrice, setUnitPrice] = useState(load?.unitPrice.toString() || '');
  const [selectedWorkers, setSelectedWorkers] = useState<Worker[]>(load?.workers || []);
  const [showWorkerSelection, setShowWorkerSelection] = useState(false);

 const onChange = (event: any, selectedDate?: Date) => {    
    setShow(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);

    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: 'numeric',
    });
  };

  if (!client || !load) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>الحمولة غير موجودة</Text>
      </View>
    );
  }

  const handleAddWorker = (worker: Worker) => {
    if (!selectedWorkers.find(w => w.id === worker.id)) {
      setSelectedWorkers([...selectedWorkers, worker]);
    }
    setShowWorkerSelection(false);
  };

  const handleRemoveWorker = (workerId: string) => {
    setSelectedWorkers(selectedWorkers.filter(w => w.id !== workerId));
  };

  const handleSave = () => {

    if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0) {
      Alert.alert('خطأ', 'يرجى إدخال كمية صحيحة');
      return;
    }

    if (!unitPrice || isNaN(Number(unitPrice)) || Number(unitPrice) <= 0) {
      Alert.alert('خطأ', 'يرجى إدخال سعر الوحدة');
      return;
    }

    if (selectedWorkers.length === 0) {
      Alert.alert('خطأ', 'يرجى اختيار عامل واحد على الأقل');
      return;
    }

    const quantityNum = Number(quantity);
    const unitPriceNum = Number(unitPrice);
    const totalAmount = quantityNum * unitPriceNum;
    const amountPerWorker = totalAmount / selectedWorkers.length;

    const updatedLoad = {
      ...load,
      date:selectedDate,
      quantity: quantityNum,
      unitPrice: unitPriceNum,
      totalAmount,
      workers: selectedWorkers,
      amountPerWorker,
    };

    updateLoad(client.id, load.id, updatedLoad);
    router.back();
  };

  const totalAmount = quantity && unitPrice ? Number(quantity) * Number(unitPrice) : 0;
  const amountPerWorker = selectedWorkers.length > 0 ? totalAmount / selectedWorkers.length : 0;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown:false
        }}
          
      />

        <LinearGradient
          colors={Gradients.primaryLight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>تعديل بيانات الحمولة</Text>
          <Text style={styles.headerSubtitle}>العميل: {client.name}</Text>
        </LinearGradient>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <View style={styles.inputIcon}>
              <Truck size={20} color={Colors.primaryLight} />
            </View>
            
              <Text style={styles.input}>رقم القاطرة: {trainNumber}</Text>
          </View>

          <View style={styles.inputGroup}>
          
            <TouchableOpacity activeOpacity={0.5} onPress={() => setShow(true)}  style={[styles.input, {flexDirection:"row", justifyContent:"space-between"}]}>
              <View style={{flexDirection:"row", gap:6, alignItems:"center"}}>
                <Calendar size={20} color={Colors.primaryLight} />
                <Text style={styles.selectedDate}>التاريخ: {formatDate(selectedDate.toDateString())}</Text>
              </View>

              <View style={{flexDirection:"row", gap:3 ,alignItems:"center"}}>
                <Timer size={20} color={Colors.primaryLight} />
                <Text style={styles.selectedDate}>يوم {getDayNumberAr(selectedDate)}</Text>
              </View>

            </TouchableOpacity>
              {show && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date" 
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChange}
                />
              )}
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <TextInput
                style={styles.input}
                placeholder="الكمية"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                textAlign="right"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <TextInput
                style={styles.input}
                placeholder="سعر الوحدة"
                value={unitPrice}
                onChangeText={setUnitPrice}
                keyboardType="numeric"
                textAlign="right"
              />
            </View>
          </View>

          <View style={styles.calculationCard}>
            <Text style={styles.calculationTitle}>الحسابات</Text>
            <View style={styles.calculationRow}>
              <Text style={styles.calculationLabel}>المبلغ الإجمالي:</Text>
              <Text style={styles.calculationValue}>{totalAmount.toLocaleString("en")} {"\ufdfc"}</Text>
            </View>
            <View style={styles.calculationRow}>
              <Text style={styles.calculationLabel}>نصيب كل عامل:</Text>
              <Text style={styles.calculationValue}>{amountPerWorker.toLocaleString("en").split(".")[0]} {"\ufdfc"}</Text>
            </View>
          </View>

          <View style={styles.workersSection}>
            <Text style={styles.sectionTitle}>العمال المشاركون</Text>
            <View style={{flexDirection:"row", flexWrap:"wrap"}}>

              {selectedWorkers.map((worker) => (
                <View key={worker.id} style={styles.workerChip}>
                  <Text style={styles.workerName}>{worker.name}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveWorker(worker.id)}
                    style={styles.removeWorkerButton}
                  >
                    <X size={16} color={Colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.addWorkerButton}
              onPress={() => setShowWorkerSelection(true)}
            >
              <Plus size={20} color={Colors.primary} />
              <Text style={styles.addWorkerText}>إضافة عامل</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <LinearGradient
            colors={Gradients.success}
            style={styles.saveGradient}
          >
            <Text style={styles.saveText}>حفظ التعديلات</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {showWorkerSelection && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>اختيار عامل</Text>
            <ScrollView style={styles.workersList}>
              {data.workers.map((worker) => (
                <TouchableOpacity
                  key={worker.id}
                  style={styles.workerOption}
                  onPress={() => handleAddWorker(worker)}
                >
                  <Users size={20} color={Colors.primaryLight} />
                  <Text style={styles.workerOptionText}>{worker.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowWorkerSelection(false)}
            >
              <Text style={styles.modalCloseText}>إغلاق</Text>
            </TouchableOpacity>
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
    fontSize: 24,
    fontFamily:"almaraiB",
    color: Colors.surface,
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily:"almaraiB",
    textAlign: 'center',
  },
  form: {
    padding: 15,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth:0.6,
    borderColor: Colors.primaryLight
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 14,
    color: Colors.text,
    fontFamily:"almaraiB"
  },
  selectedDate:{
    fontFamily:"almaraiB", 
    fontSize:14, 
    alignItems:"center",
    color: Colors.textSecondary},
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  calculationCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 20,
    marginVertical: 16,
    borderWidth:0.6,
    borderColor: Colors.border
  },
  calculationTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  calculationLabel: {
    fontFamily:"almaraiB",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  calculationValue: {
    fontSize: 16,
    fontWeight: 700,
    color: Colors.primaryLight,
  },
  workersSection: {
    marginTop: 16,
    backgroundColor: Colors.surface,
    padding:20,
    borderRadius:8,
    borderColor:Colors.border,
    borderWidth:0.6
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  workerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight+15,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 8,
    marginRight: 8,
    alignSelf: 'flex-start',
  },
  workerName: {
    fontSize: 13,
    fontFamily:"almaraiB",
    color: Colors.primaryLight,
    marginRight: 8,
  },
  removeWorkerButton: {
    padding: 2,
  },
  addWorkerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 2,
    borderColor: Colors.textSecondary,
    borderStyle: 'dashed',
  },
  addWorkerText: {
    fontSize: 14,
    color: Colors.primary,
    fontFamily:"almaraiB",
    marginLeft: 8,
    fontWeight: '600',
  },
  saveButton: {
    margin: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  saveGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveText: {
    color: Colors.surface,
    fontSize: 15,
    fontFamily:"almaraiB"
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
    borderRadius: 8,
    padding: 24,
    margin: 20,
    maxHeight: '70%',
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily:"almaraiB",
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  workersList: {
    maxHeight: 300,
  },
  workerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  workerOptionText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 12,
    fontFamily:"almaraiB"

  },
  modalCloseButton: {
    backgroundColor: Colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 16,
  },
  modalCloseText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    fontFamily:"almaraiB"
  },
});