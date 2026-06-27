import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, User, Phone, CheckCircle } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function CadastroScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastro = async () => {
    if (!nome || !email || !senha || !telefone) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Senha Curta', 'A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: {
          data: {
            nome,
            telefone,
            role: 'seller', // default role
          },
        },
      });

      if (error) throw error;

      Alert.alert(
        'Conta Criada!',
        'Seu cadastro foi realizado com sucesso. Enviamos um e-mail de confirmação para ativar sua conta.',
        [{ text: 'Entrar', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (error: any) {
      Alert.alert('Erro no Cadastro', error.message || 'Houve um problema ao criar sua conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="bg-slate-50 px-6 py-12">
      <View className="items-center mb-6">
        <Text className="text-2xl font-black text-slate-800 tracking-tight">Criar Nova Conta</Text>
        <Text className="text-slate-500 font-medium text-sm mt-1">Anuncie e compre com total segurança</Text>
      </View>

      <View className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        {/* Nome Completo */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-4 space-x-2.5">
          <User size={18} color="#64748b" />
          <TextInput
            placeholder="Seu nome completo"
            placeholderTextColor="#94a3b8"
            value={nome}
            onChangeText={setNome}
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Email */}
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

        {/* Telefone WhatsApp */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-4 space-x-2.5">
          <Phone size={18} color="#64748b" />
          <TextInput
            placeholder="WhatsApp (Ex: 11999998888)"
            placeholderTextColor="#94a3b8"
            value={telefone}
            onChangeText={setTelefone}
            keyboardType="phone-pad"
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Senha */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 flex-row items-center mb-6 space-x-2.5">
          <Lock size={18} color="#64748b" />
          <TextInput
            placeholder="Defina uma senha (min 6 digitos)"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            autoCapitalize="none"
            className="flex-1 text-slate-800 text-sm outline-none"
          />
        </View>

        {/* Botão Registrar */}
        <TouchableOpacity
          onPress={handleCadastro}
          disabled={loading}
          className="bg-blue-600 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-blue-700 shadow-sm"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <CheckCircle size={18} color="#ffffff" />
              <Text className="text-white text-sm font-black uppercase tracking-wide">Finalizar Cadastro</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-center mt-6 space-x-1.5">
        <Text className="text-slate-500 font-medium text-sm">Já possui uma conta?</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text className="text-blue-600 font-bold text-sm">Fazer login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
