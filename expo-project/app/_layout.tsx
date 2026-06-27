import React, { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useFonts, Manrope_400Regular, Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAppStore } from '../lib/store';
import { supabase } from '../lib/supabase';
import * as Notifications from 'expo-notifications';
import { View, ActivityIndicator } from 'react-native';

const queryClient = new QueryClient();

// Configura comportamento padrão de recebimento de notificações push
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function RootLayout() {
  const router = useRouter();
  const { setSession, setExpoPushToken } = useAppStore();

  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  // Listener para monitorar a autenticação do Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session, {
          id: session.user.id,
          email: session.user.email!,
          nome: session.user.user_metadata?.nome || 'Usuário',
        });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setSession(session, {
          id: session.user.id,
          email: session.user.email!,
          nome: session.user.user_metadata?.nome || 'Usuário',
        });
      } else {
        setSession(null, null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Registrar para Push Notifications do Expo
  useEffect(() => {
    async function registerForPushNotificationsAsync() {
      let token;
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Permissão para push notifications não concedida.');
        return;
      }
      
      try {
        token = (await Notifications.getExpoPushTokenAsync()).data;
        setExpoPushToken(token);
      } catch (e) {
        console.log('Erro ao buscar push token:', e);
      }
    }

    registerForPushNotificationsAsync();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#1877f2" />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#ffffff',
          },
          headerTitleStyle: {
            fontFamily: 'Manrope_700Bold',
            fontSize: 18,
            color: '#0f172a',
          },
          headerTintColor: '#1877f2',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#f8fafc' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="anuncio/[id]" options={{ title: 'Detalhes do Caminhão' }} />
      </Stack>
    </QueryClientProvider>
  );
}
