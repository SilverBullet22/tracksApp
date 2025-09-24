// App.js

import { Colors, Gradients } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { AlignJustify, PhoneOutgoing } from 'lucide-react-native';
import React from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function MyProfile() {
   const makeCall = (phone:string) =>{
      Linking.openURL(`tel:${phone}`)
    }
  
  return (
    <>
      <LinearGradient
        colors={Gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.globalProfileButton}
              onPress={() => makeCall("774708627")}
            >
              <PhoneOutgoing size={20} color={Colors.surface} />
            </TouchableOpacity>
            <Image
              source={require("@/assets/images/profImg.jpg") } // يمكنك تغيير الرابط بصورة شخصية
              style={styles.profileImage}
            />
            <TouchableOpacity
              style={styles.globalSearchButton}
              onPress={() => router.push('/')}
            >
              <AlignJustify size={20} color={Colors.surface} />
            </TouchableOpacity>
          </View>
           <Text style={styles.name}>محمد ناصر باحارثه</Text>
          <Text style={styles.title}>مهندس ومطور تطبيقات ومواقع إلكترونية</Text>
      

        </LinearGradient>

    <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>

      

     <View style={styles.contentContainer}>
        <View style={styles.section}>
            <Text style={styles.sectionTitle}># من أنا</Text>
            <Text style={styles.text}>
              مرحبًا، أنا محمد باحارثه، مهندس برمجيات ومطور تقني شغوف بابتكار حلول رقمية متطورة تخدم الأفراد والشركات. أمتلك خبرة واسعة في تصميم وتطوير التطبيقات والمواقع التي تجمع بين الأداء العالي والتصميم العصري والتجربة السلسة للمستخدم.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}># التقنيات التي أستخدمها</Text>
            <Text style={styles.text}> React Native, Flutter 📱</Text>
            <Text style={styles.text}> HTML, CSS, JavaScript, React 🌐</Text>
            <Text style={styles.text}> Node.js, .NET, Python 🧠</Text>
            <Text style={styles.text}> Java, C# 💻</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}># رؤيتي</Text>
            <Text style={styles.text}>
              أسعى دائمًا لتقديم خدمات رقمية تواكب العصر، سواء كان الهدف تطبيقًا يخدم نشاطًا تجاريًا، أو موقعًا يُعزز الحضور الإلكتروني، أو نظامًا تقنيًا يُنظم العمل ويوفر الوقت والجهد.
            </Text>
          </View>
          <View style={[styles.section, {paddingBottom:30}]}>
            <Text style={styles.sectionTitle}># هل تبحث عن مطوّر؟</Text>
            <Text style={styles.text}>
              إذا كنت تبحث عن شخص يترجم فكرتك إلى مشروع حقيقي وفعّال، فأنت في المكان الصحيح.
            </Text>
          </View>
     </View>

      
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 30,
    paddingHorizontal: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: "flex-start",
    justifyContent: 'center',
    marginBottom: 8,
  },
  globalSearchButton: {
    position: 'absolute',
    right: 5,
    padding: 8,
    // backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  globalProfileButton: {
    position: 'absolute',
    left: 5,
    padding: 8,
    // backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 100,
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  name: {
    textAlign: 'center',
    fontSize: 21,
    color: Colors.surface,
    fontFamily:'almaraiB',
  },
  title: {
    textAlign: 'center',
    marginTop:2,
    fontSize: 14,
    color: Colors.surface,
    fontFamily:'almaraiR',
  },
  contentContainer:{
    padding:15
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily:'almaraiB',
    color: Colors.primaryLight,
    marginBottom: 10,
    
  },
  text: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 26,
    fontFamily:'almaraiR',
  },
});
