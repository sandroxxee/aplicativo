import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Mail, Lock, LogIn, Chrome } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { useAppStore } from '../../lib/store';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (error) throw error;

      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Erro no Login', error.message || 'Credenciais inválidas.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      // Exemplo de fluxo OAuth com Google usando Supabase no Expo
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'caminhoesavenda://google-auth',
        },
      });
      if (error) throw error;
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao conectar com Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="bg-slate-50 px-6 py-12">
      <View className="items-center mb-8">
        <Text className="text-3xl font-black text-blue-600 tracking-tight">Caminhões à Venda</Text>
        <Text className="text-slate-500 font-medium text-sm mt-1">O seu marketplace de transporte pesado</Text>
      </View>

      <View className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <Text className="text-xl font-bold text-slate-800 mb-5">Entre na sua conta</Text>

        {/* Input Email */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-4 space-x-2.5">
          <Mail size={18} color="#64748b" />
          <TextInput
            placeholder="Endereço de e-mail"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Input Senha */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-2 space-x-2.5">
          <Lock size={18} color="#64748b" />
          <TextInput
            placeholder="Sua senha secreta"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            autoCapitalize="none"
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Recuperar Senha */}
        <TouchableOpacity onPress={() => router.push('/(auth)/recuperar-senha')} className="align-self-end mb-6">
          <Text className="text-blue-600 text-xs font-bold text-right">Esqueceu sua senha?</Text>
        </TouchableOpacity>

        {/* Botão Entrar */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
          className="bg-blue-600 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-blue-700 shadow-sm"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <LogIn size={18} color="#ffffff" />
              <Text className="text-white text-sm font-black uppercase tracking-wide">Entrar no Aplicativo</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Divisor */}
        <View className="flex-row items-center my-6">
          <View className="flex-1 h-[1px] bg-slate-200" />
          <Text className="mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ou continue com</Text>
          <View className="flex-1 h-[1px] bg-slate-200" />
        </View>

        {/* Botão Google */}
        <TouchableOpacity
          onPress={handleGoogleLogin}
          disabled={googleLoading}
          className="bg-white border border-slate-200 py-3.5 rounded-xl flex-row items-center justify-center space-x-2.5 active:bg-slate-50"
        >
          {googleLoading ? (
            <ActivityIndicator size="small" color="#1877f2" />
          ) : (
            <>
              <Chrome size={18} color="#1877f2" />
              <Text className="text-slate-700 text-sm font-bold">Conectar com o Google</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-center mt-8 space-x-1.5">
        <Text className="text-slate-500 font-medium text-sm">Ainda não tem conta?</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/cadastro')}>
          <Text className="text-blue-600 font-bold text-sm">Cadastre-se grátis</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
