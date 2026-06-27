import React from 'react';
import { View, Text, Image, TouchableOpacity, Share } from 'react-native';
import { Heart, MapPin, Calendar, Gauge, Share2 } from 'lucide-react-native';
import { useAppStore } from '../lib/store';
import { Anuncio } from '../lib/queries';

interface AnuncioCardProps {
  anuncio: Anuncio;
  onPress: () => void;
}

export const AnuncioCard: React.FC<AnuncioCardProps> = ({ anuncio, onPress }) => {
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const isFavorite = useAppStore((state) => state.favorites.includes(anuncio.id));

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    });
  };

  const handleShare = async (e: any) => {
    e.stopPropagation();
    try {
      await Share.share({
        message: `Olhe este caminhão no Caminhões à Venda: ${anuncio.marca} ${anuncio.modelo} ${anuncio.ano} por ${formatPrice(anuncio.preco)}. Acesse caminhoesavenda.com/anuncio/${anuncio.id}`,
      });
    } catch (error) {
      console.log('Erro ao compartilhar', error);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      className="bg-white rounded-2xl overflow-hidden mb-4 border border-slate-100 shadow-sm"
      accessibilityLabel={`Anúncio de ${anuncio.marca} ${anuncio.modelo}, preço: ${formatPrice(anuncio.preco)}`}
    >
      {/* Imagem do veículo */}
      <View className="relative h-48 w-full bg-slate-100">
        <Image
          source={{ uri: anuncio.fotos[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80' }}
          className="h-full w-full object-cover"
          resizeMode="cover"
        />

        {/* Badge Verificado */}
        {anuncio.verificado && (
          <View className="absolute top-3 left-3 bg-blue-600 px-2.5 py-1 rounded-full shadow-sm">
            <Text className="text-[10px] font-bold text-white uppercase tracking-wider">Verificado</Text>
          </View>
        )}

        {/* Badge Categoria */}
        <View className="absolute bottom-3 left-3 bg-slate-900/75 px-2.5 py-1 rounded-md">
          <Text className="text-[10px] font-bold text-white uppercase tracking-wider">{anuncio.categoria}</Text>
        </View>

        {/* Ações Rápidas */}
        <View className="absolute top-3 right-3 flex-row space-x-2">
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(anuncio.id);
            }}
            className="w-9 h-9 bg-white/95 rounded-full items-center justify-center shadow-sm"
          >
            <Heart size={18} color={isFavorite ? '#ef4444' : '#64748b'} fill={isFavorite ? '#ef4444' : 'none'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Conteúdo */}
      <View className="p-4">
        <Text className="text-xs font-bold text-blue-600 uppercase tracking-wide">
          {anuncio.marca}
        </Text>
        <Text className="text-lg font-bold text-slate-800 tracking-tight mt-0.5 leading-tight" numberOfLines={1}>
          {anuncio.modelo}
        </Text>

        {/* Atributos: Ano e KM */}
        <View className="flex-row items-center mt-2.5 space-x-4">
          <View className="flex-row items-center space-x-1">
            <Calendar size={14} color="#64748b" />
            <Text className="text-xs text-slate-500 font-medium">{anuncio.ano}</Text>
          </View>
          <View className="flex-row items-center space-x-1">
            <Gauge size={14} color="#64748b" />
            <Text className="text-xs text-slate-500 font-medium">
              {anuncio.km === 0 ? 'Zero KM' : `${anuncio.km.toLocaleString('pt-BR')} km`}
            </Text>
          </View>
          <View className="flex-row items-center space-x-1">
            <MapPin size={14} color="#64748b" />
            <Text className="text-xs text-slate-500 font-medium" numberOfLines={1}>
              {anuncio.cidade} - {anuncio.estado}
            </Text>
          </View>
        </View>

        {/* Preço e Compartilhar */}
        <View className="flex-row justify-between items-center mt-4 pt-3 border-t border-slate-50">
          <Text className="text-xl font-black text-slate-900">
            {formatPrice(anuncio.preco)}
          </Text>
          <TouchableOpacity
            onPress={handleShare}
            className="p-1.5 rounded-lg bg-slate-50 active:bg-slate-100"
          >
            <Share2 size={16} color="#64748b" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
