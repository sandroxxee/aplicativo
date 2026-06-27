import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Alert, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { User, Phone, MapPin, Mail, LogOut, CheckCircle, Clock, AlertTriangle, Edit2, Save, ShieldAlert, Check, X } from 'lucide-react-native';
import { useAppStore } from '../../lib/store';
import { useMeusAnuncios, useAnunciosPendentes, useModerarAnuncio, Anuncio } from '../../lib/queries';
import { supabase } from '../../lib/supabase';

export default function ContaScreen() {
  const router = useRouter();
  const { user, logout, updateProfile } = useAppStore();
  const { data: meusAnuncios, isLoading: loadingAnuncios } = useMeusAnuncios(user?.id);

  const [editMode, setEditMode] = useState(false);
  const [nome, setNome] = useState(user?.nome || '');
  const [telefone, setTelefone] = useState(user?.telefone || '');
  const [cidade, setCidade] = useState(user?.cidade || '');
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.email?.includes('admin') || user?.email === 'admin@caminhoesavenda.com';

  const { data: pendentes, isLoading: loadingPendentes } = useAnunciosPendentes();
  const moderarMutation = useModerarAnuncio();

  const handleAprovar = async (id: string) => {
    try {
      await moderarMutation.mutateAsync({ id, status: 'approved' });
      Alert.alert('Sucesso 🎉', 'Anúncio aprovado e publicado com sucesso!');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível aprovar o anúncio.');
    }
  };

  const handleReprovar = async (id: string) => {
    try {
      await moderarMutation.mutateAsync({ id, status: 'rejected' });
      Alert.alert('Sucesso ❌', 'Anúncio recusado e removido com sucesso!');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível recusar o anúncio.');
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      logout();
      router.replace('/(auth)/login');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível desconectar.');
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      // Atualiza metadados do usuário no Supabase Auth
      const { error } = await supabase.auth.updateUser({
        data: {
          nome,
          telefone,
          cidade,
        },
      });

      if (error) throw error;

      updateProfile({ nome, telefone, cidade });
      setEditMode(false);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
    } catch (err: any) {
      Alert.alert('Erro ao salvar', err.message || 'Erro de conexão.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: Anuncio['status']) => {
    switch (status) {
      case 'approved':
        return (
          <View className="bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md flex-row items-center space-x-1">
            <CheckCircle size={10} color="#10b981" />
            <Text className="text-[9px] font-bold text-emerald-800 uppercase">Ativo</Text>
          </View>
        );
      case 'pending':
        return (
          <View className="bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-md flex-row items-center space-x-1">
            <Clock size={10} color="#f59e0b" />
            <Text className="text-[9px] font-bold text-amber-800 uppercase">Aguardando</Text>
          </View>
        );
      default:
        return (
          <View className="bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-md flex-row items-center space-x-1">
            <AlertTriangle size={10} color="#f43f5e" />
            <Text className="text-[9px] font-bold text-rose-800 uppercase">Expirado</Text>
          </View>
        );
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  };

  if (!user) {
    return (
      <View className="flex-1 justify-center items-center p-8 bg-slate-50">
        <User size={48} color="#94a3b8" />
        <Text className="text-lg font-bold text-slate-800 mt-4">Acesse sua conta</Text>
        <Text className="text-sm text-slate-400 mt-1 mb-6 text-center">
          Você precisa estar logado para ver seu perfil, publicar e gerenciar anúncios.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          className="bg-blue-600 px-8 py-3.5 rounded-xl shadow-sm"
        >
          <Text className="text-white font-black text-sm uppercase">Fazer Login ou Cadastrar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="flex-1 bg-slate-50">
      {/* Informações do Perfil */}
      <View className="bg-white px-5 pt-12 pb-8 border-b border-slate-100/80 items-center shadow-sm shadow-slate-100/30">
        <View className="relative">
          <Image
            source={{ uri: user.foto_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' }}
            className="w-24 h-24 rounded-full border-4 border-slate-100 bg-slate-100 shadow-sm"
          />
          <TouchableOpacity className="absolute bottom-0 right-0 bg-blue-600 w-8 h-8 rounded-full items-center justify-center border-2 border-white shadow-sm">
            <Edit2 size={12} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {editMode ? (
          <View className="w-full mt-5 space-y-3.5">
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Nome"
              placeholderTextColor="#94a3b8"
              className="bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-xl text-sm font-semibold text-slate-800"
            />
            <TextInput
              value={telefone}
              onChangeText={setTelefone}
              placeholder="Telefone"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              className="bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-xl text-sm font-semibold text-slate-800"
            />
            <TextInput
              value={cidade}
              onChangeText={setCidade}
              placeholder="Cidade"
              placeholderTextColor="#94a3b8"
              className="bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-xl text-sm font-semibold text-slate-800"
            />
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSaveProfile}
              disabled={saving}
              className="bg-blue-600 py-3.5 rounded-xl flex-row justify-center items-center space-x-2 shadow-md shadow-blue-500/20"
            >
              {saving ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Save size={14} color="#ffffff" />
                  <Text className="text-white font-black text-xs uppercase tracking-wider">Salvar Alterações</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View className="items-center mt-4">
            <Text className="text-xl font-black text-slate-900">{user.nome}</Text>
            <Text className="text-xs text-slate-400 font-bold font-mono mt-0.5">{user.email}</Text>
            
            <View className="flex-row items-center space-x-3.5 mt-4">
              <View className="flex-row items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                <Phone size={12} color="#475569" />
                <Text className="text-xs text-slate-600 font-extrabold">{user.telefone || 'Não informado'}</Text>
              </View>
              <View className="flex-row items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                <MapPin size={12} color="#475569" />
                <Text className="text-xs text-slate-600 font-extrabold">{user.cidade || 'Não informado'}</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setEditMode(true)}
              className="mt-5 border border-blue-200 bg-blue-50/20 px-5 py-2 rounded-full active:bg-blue-50"
            >
              <Text className="text-blue-600 font-black text-[10px] uppercase tracking-widest">Editar Perfil</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* PAINEL DE MODERAÇÃO (Somente Admins) */}
      {isAdmin && (
        <View className="mt-6 px-5">
          <View className="bg-blue-600/10 border border-blue-200/50 p-4 rounded-3xl mb-4 flex-row items-center space-x-2.5">
            <ShieldAlert size={18} color="#1877f2" />
            <View className="flex-1">
              <Text className="text-blue-800 text-xs font-black uppercase tracking-wider">Painel do Moderador</Text>
              <Text className="text-[10px] text-blue-600 font-semibold mt-0.5">Aprove ou recuse novos anúncios cadastrados</Text>
            </View>
          </View>

          <Text className="text-sm font-black text-slate-900 mb-3.5">Fila de Aprovação ({pendentes?.length || 0})</Text>

          {loadingPendentes ? (
            <ActivityIndicator size="small" color="#1877f2" className="py-6" />
          ) : pendentes && pendentes.length === 0 ? (
            <View className="bg-white p-6 rounded-3xl border border-slate-100/70 items-center justify-center shadow-sm mb-4">
              <Text className="text-slate-400 font-bold text-xs text-center">Nenhum anúncio aguardando aprovação! 🎉</Text>
            </View>
          ) : (
            <View className="space-y-3 mb-6">
              {pendentes?.map((anuncio) => (
                <View key={anuncio.id} className="bg-white p-3.5 rounded-3xl border border-slate-100 flex-row items-center shadow-sm">
                  <Image
                    source={{ uri: anuncio.fotos[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=200&q=80' }}
                    className="w-16 h-16 rounded-2xl bg-slate-50 mr-3"
                  />
                  <View className="flex-1 mr-2">
                    <Text className="text-[9px] font-black text-blue-600 uppercase leading-none">{anuncio.marca}</Text>
                    <Text className="text-xs font-black text-slate-800 tracking-tight mt-1 leading-snug" numberOfLines={1}>
                      {anuncio.modelo}
                    </Text>
                    <Text className="text-xs font-black text-slate-900 mt-1">
                      {formatPrice(anuncio.preco)}
                    </Text>
                  </View>
                  <View className="flex-row space-x-2">
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleAprovar(anuncio.id)}
                      className="w-9 h-9 bg-emerald-500 rounded-xl items-center justify-center shadow-sm"
                    >
                      <Check size={16} color="#ffffff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleReprovar(anuncio.id)}
                      className="w-9 h-9 bg-rose-500 rounded-xl items-center justify-center shadow-sm"
                    >
                      <X size={16} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Lista de anúncios do Usuário */}
      <View className="mt-6 px-5">
        <Text className="text-sm font-black text-slate-900 mb-3.5">Meus Anúncios Publicados</Text>

        {loadingAnuncios ? (
          <ActivityIndicator size="small" color="#1877f2" className="py-8" />
        ) : meusAnuncios && meusAnuncios.length === 0 ? (
          <View className="bg-white p-8 rounded-3xl border border-slate-100 items-center justify-center shadow-sm">
            <Text className="text-slate-400 font-bold text-sm text-center">Você ainda não publicou nenhum anúncio.</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/anunciar')}
              className="mt-4 bg-blue-600 px-5 py-3 rounded-xl shadow-sm shadow-blue-500/20"
            >
              <Text className="text-white font-black text-xs uppercase tracking-wider">Começar a Vender</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="space-y-3">
            {meusAnuncios?.map((anuncio) => (
              <View key={anuncio.id} className="bg-white p-3.5 rounded-2xl border border-slate-100/70 flex-row items-center shadow-sm">
                <Image
                  source={{ uri: anuncio.fotos[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=200&q=80' }}
                  className="w-16 h-16 rounded-xl bg-slate-50 mr-3"
                />
                <View className="flex-1 mr-2">
                  <Text className="text-[9px] font-black text-blue-600 uppercase leading-none">{anuncio.marca}</Text>
                  <Text className="text-sm font-black text-slate-800 tracking-tight mt-1 leading-snug" numberOfLines={1}>
                    {anuncio.modelo}
                  </Text>
                  <Text className="text-sm font-black text-slate-900 mt-1">
                    {formatPrice(anuncio.preco)}
                  </Text>
                </View>
                <View className="items-end">
                  {getStatusBadge(anuncio.status)}
                  <Text className="text-[9px] text-slate-400 font-extrabold mt-2.5 font-mono">
                    {new Date(anuncio.created_at).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Botão Logout */}
      <View className="px-5 mt-8">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogout}
          className="bg-rose-500/10 border border-rose-200/50 rounded-2xl p-4 flex-row items-center justify-center space-x-2 active:bg-rose-500/20"
        >
          <LogOut size={15} color="#f43f5e" />
          <Text className="text-rose-600 font-black text-xs uppercase tracking-widest">Desconectar Conta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
