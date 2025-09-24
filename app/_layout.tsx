import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Font from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { I18nManager, StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Enable RTL layout for Arabic
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <>
      <StatusBar barStyle={"light-content"} backgroundColor={"transparent"} />
      
      <Stack screenOptions={{ headerBackTitle: "رجوع" }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="client/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="client/[id]/add-load" options={{ headerShown: false }} />
        <Stack.Screen name="client/[id]/edit" options={{ headerShown: false }} />
        <Stack.Screen name="client/[id]/load/[loadId]" options={{ headerShown: false }} />
        <Stack.Screen name="myProfile" options={{ headerShown: false }} />
        <Stack.Screen name='search' options={{headerShown:false}} />
      </Stack>
    </>

  );
}

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false)
  useEffect(() => {
    async function prepare() {
      try {
        await Font.loadAsync({
          "almaraiB": require("@/assets/fonts/Almarai-Bold.ttf"),
          "almaraiR": require("@/assets/fonts/Almarai-Regular.ttf"),
        })
      } catch (error) {
        console.warn(error)
      }finally{
        setAppIsReady(true)
        await SplashScreen.hideAsync()

      }
    }
    prepare()
  }, []);



  if(!appIsReady){
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={styles.container}>
        <RootLayoutNav/>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});