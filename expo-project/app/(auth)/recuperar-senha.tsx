import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, ArrowLeft, Send } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function RecuperarSenhaScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRecuperar = async () => {
    if (!email) {
      Alert.alert('E-mail necessário', 'Por favor, insira o e-mail de cadastro.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'caminhoesavenda://reset-password',
      });

      if (error) throw error;

      Alert.alert(
        'E-mail enviado!',
        'Se este e-mail estiver cadastrado, você receberá um link seguro para definir uma nova senha.',
        [{ text: 'Ok', onPress: () => router.push('/(auth)/login') }]
      );
    } catch (error: any) {
      Alert.alert('Erro ao enviar', error.message || 'Houve um problema de conexão.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="bg-slate-50 px-6 py-12">
      <TouchableOpacity
        onPress={() => router.back()}
        className="absolute top-12 left-6 flex-row items-center space-x-1 py-2 px-3 bg-white border border-slate-100 rounded-lg shadow-sm"
      >
        <ArrowLeft size={16} color="#64748b" />
        <Text className="text-slate-600 text-xs font-bold">Voltar</Text>
      </TouchableOpacity>

      <View className="items-center mb-8">
        <Text className="text-2xl font-black text-slate-800 tracking-tight">Recuperar Senha</Text>
        <Text className="text-slate-500 font-medium text-sm mt-1 text-center px-4">
          Insira seu e-mail abaixo e enviaremos as instruções de redefinição
        </Text>
      </View>

      <View className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        {/* Email */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-6 space-x-2.5">
          <Mail size={18} color="#64748b" />
          <TextInput
            placeholder="Seu e-mail cadastrado"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Botão Enviar */}
        <TouchableOpacity
          onPress={handleRecuperar}
          disabled={loading}
          className="bg-blue-600 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-blue-700 shadow-sm"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Send size={16} color="#ffffff" />
              <Text className="text-white text-sm font-black uppercase tracking-wide">Enviar Link Seguro</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
