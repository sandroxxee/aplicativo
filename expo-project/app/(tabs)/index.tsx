import React, { useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SlidersHorizontal, PlusCircle, AlertCircle } from 'lucide-react-native';
import { useAnuncios } from '../../lib/queries';
import { useAppStore } from '../../lib/store';
import { AnuncioCard } from '../../components/AnuncioCard';
import { FiltrosBusca } from '../../components/FiltrosBusca';
import { BannerPatrocinado } from '../../components/BannerPatrocinado';

export default function FeedScreen() {
  const router = useRouter();
  const { filters } = useAppStore();
  
  // Consome os dados reativos via React Query
  const { data: anuncios, isLoading, isError, refetch } = useAnuncios(filters);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Renderiza Esqueleto de carregamento premium
  const renderSkeleton = () => (
    <View className="p-4 space-y-4">
      {[1, 2, 3].map((i) => (
        <View key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <View className="h-48 w-full bg-slate-200 animate-pulse" />
          <View className="p-4 space-y-2">
            <View className="h-4 w-1/4 bg-slate-200 rounded animate-pulse" />
            <View className="h-6 w-3/4 bg-slate-200 rounded animate-pulse mt-1" />
            <View className="flex-row space-x-4 mt-2">
              <View className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
              <View className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
              <View className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <View className="flex-1 bg-slate-50">
      {/* Cabeçalho do App */}
      <View className="bg-white pt-12 pb-4 px-5 flex-row justify-between items-center border-b border-slate-100/50 shadow-sm shadow-slate-100/10">
        <View>
          <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Parceiro da estrada! 🚛</Text>
          <Text className="text-xl font-black text-slate-900 tracking-tight mt-0.5">Caminhões à Venda</Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/(tabs)/anunciar')}
          className="bg-blue-600 px-4 py-2.5 rounded-2xl flex-row items-center space-x-1.5 shadow-md shadow-blue-500/25 active:scale-95 transition-all"
        >
          <PlusCircle size={14} color="#ffffff" />
          <Text className="text-white text-[10px] font-black uppercase tracking-wider">Vender</Text>
        </TouchableOpacity>
      </View>

      {/* Componente Reutilizável de Busca e Filtros Avançados */}
      <FiltrosBusca />

      {/* Listagem de Veículos */}
      {isLoading ? (
        renderSkeleton()
      ) : isError ? (
        <View className="flex-1 items-center justify-center p-8">
          <AlertCircle size={40} color="#ef4444" />
          <Text className="text-base font-bold text-slate-800 mt-3 text-center">Houve um problema de conexão</Text>
          <Text className="text-xs text-slate-400 mt-1 text-center mb-6">Não foi possível carregar os anúncios do Supabase.</Text>
          <TouchableOpacity onPress={() => refetch()} className="bg-blue-600 px-6 py-2.5 rounded-lg shadow-sm">
            <Text className="text-white font-bold text-xs uppercase">Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      ) : anuncios && anuncios.length === 0 ? (
        <View className="flex-1 items-center justify-center p-8">
          <Text className="text-lg font-bold text-slate-700 mt-4 text-center">Nenhum caminhão encontrado</Text>
          <Text className="text-sm text-slate-400 mt-1 text-center mb-6">Tente ajustar seus filtros de busca para ver novos veículos.</Text>
        </View>
      ) : (
        <FlatList
          data={anuncios}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => {
            const showBanner = index === 1 || (index > 1 && (index - 1) % 3 === 0);
            return (
              <View>
                <AnuncioCard
                  anuncio={item}
                  onPress={() => router.push(`/anuncio/${item.id}`)}
                />
                {showBanner && <BannerPatrocinado />}
              </View>
            );
          }}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#1877f2']}
              tintColor="#1877f2"
            />
          }
        />
      )}
    </View>
  );
}
