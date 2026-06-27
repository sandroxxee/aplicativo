import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Heart, Search } from 'lucide-react-native';
import { useAnuncios } from '../../lib/queries';
import { useAppStore } from '../../lib/store';
import { AnuncioCard } from '../../components/AnuncioCard';

export default function FavoritosScreen() {
  const router = useRouter();
  const { favorites } = useAppStore();
  const { data: anuncios, isLoading } = useAnuncios({});

  const favoritedList = anuncios ? anuncios.filter((a) => favorites.includes(a.id)) : [];

  return (
    <View className="flex-1 bg-slate-50">
      {/* Cabeçalho */}
      <View className="bg-white pt-12 pb-3.5 px-5 border-b border-slate-100">
        <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Seus caminhões salvos 💖</Text>
        <Text className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Meus Favoritos</Text>
      </View>

      {favoritedList.length === 0 ? (
        <View className="flex-1 items-center justify-center p-8 bg-slate-50">
          <View className="w-16 h-16 bg-rose-50 rounded-full items-center justify-center mb-4 border border-rose-100">
            <Heart size={26} color="#f43f5e" fill="#f43f5e" />
          </View>
          <Text className="text-lg font-black text-slate-800 text-center">Nenhum favorito ainda</Text>
          <Text className="text-xs text-slate-400 mt-1 text-center mb-6 leading-relaxed max-w-[280px]">
            Navegue pelo feed e clique no coração nos anúncios que tiver interesse.
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)')}
            className="bg-blue-600 px-6 py-3.5 rounded-2xl flex-row items-center space-x-2 shadow-md shadow-blue-500/20 active:bg-blue-700"
          >
            <Search size={15} color="#ffffff" />
            <Text className="text-white font-black text-xs uppercase tracking-wider">Explorar Caminhões</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoritedList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AnuncioCard
              anuncio={item}
              onPress={() => router.push(`/anuncio/${item.id}`)}
            />
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
