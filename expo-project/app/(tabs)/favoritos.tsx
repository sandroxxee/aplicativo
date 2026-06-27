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
      <View className="bg-white pt-12 pb-4 px-4 border-b border-slate-100">
        <Text className="text-xl font-black text-slate-800">Meus Favoritos</Text>
        <Text className="text-xs text-slate-400 font-medium">Os veículos que você salvou para acompanhar</Text>
      </View>

      {favoritedList.length === 0 ? (
        <View className="flex-1 items-center justify-center p-8 bg-slate-50">
          <View className="w-16 h-16 bg-red-50 rounded-full items-center justify-center mb-4">
            <Heart size={28} color="#ef4444" fill="#ef4444" />
          </View>
          <Text className="text-lg font-bold text-slate-800 text-center">Nenhum favorito ainda</Text>
          <Text className="text-sm text-slate-400 mt-1 text-center mb-6">
            Navegue pelo feed e clique no coração nos anúncios que tiver interesse.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)')}
            className="bg-blue-600 px-6 py-3 rounded-xl flex-row items-center space-x-2 shadow-sm"
          >
            <Search size={16} color="#ffffff" />
            <Text className="text-white font-bold text-sm">Explorar Caminhões</Text>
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
