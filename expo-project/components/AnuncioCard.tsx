import React from 'react';
import { View, Text, Image, TouchableOpacity, Share } from 'react-native';
import { Heart, MapPin, Calendar, Gauge, Share2, ShieldCheck } from 'lucide-react-native';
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
        message: `Olhe este caminhão no Caminhões à Venda: ${anuncio.marca} ${anuncio.modelo} ${anuncio.ano} por ${formatPrice(anuncio.preco)}. Acesse https://caminhoesavenda.com/anuncio/${anuncio.id}`,
      });
    } catch (error) {
      console.log('Erro ao compartilhar', error);
    }
  };

  const CARD_LABELS: Record<string, string> = {
    caminhao: '🚛 Caminhão', cavalo_mecanico: '🏍️ Cavalo', van: '🚐 Van', pickup: '🛻 Pickup',
    carreta: '📦 Carreta', graneleira: '🌾 Graneleira', cacamba: '⛏️ Caçamba', bau: '📋 Baú', bitrem: '🔗 Bitrem',
    pneus: '🛞 Pneus', rodas: '⚙️ Rodas', motores: '🔧 Motor', cabines: '🪟 Cabine', lonas: '🏗️ Lona', pecas_reposicao: '🔩 Reposição',
    oficina: '🔨 Oficina', guincho: '🚨 Guincho', autopecas: '🏪 Autopeça',
    vagas: '💼 Vaga', fretes: '📋 Frete'
  };

  const VEICULOS = ['caminhao', 'cavalo_mecanico', 'van', 'pickup'];
  const IMPLEMENTOS = ['carreta', 'graneleira', 'cacamba', 'bau', 'bitrem'];
  const PECAS_CATS = ['pneus', 'rodas', 'motores', 'cabines', 'lonas', 'pecas_reposicao'];
  const SERVICOS_CATS = ['oficina', 'guincho', 'autopecas'];

  const getCategoryStyle = (cat: string) => {
    if (VEICULOS.includes(cat)) return { bg: 'bg-blue-600', text: 'text-white' };
    if (IMPLEMENTOS.includes(cat)) return { bg: 'bg-purple-600', text: 'text-white' };
    if (PECAS_CATS.includes(cat)) return { bg: 'bg-amber-500', text: 'text-white' };
    if (SERVICOS_CATS.includes(cat)) return { bg: 'bg-emerald-600', text: 'text-white' };
    if (cat === 'vagas' || cat === 'fretes') return { bg: 'bg-indigo-600', text: 'text-white' };
    return { bg: 'bg-slate-600', text: 'text-white' };
  };

  const catStyle = getCategoryStyle(anuncio.categoria);

  const cardBorderClass = anuncio.destaque 
    ? "border-amber-400 bg-amber-50/5 shadow-xl shadow-amber-500/5" 
    : "border-slate-100/60 shadow-lg shadow-slate-100/50";

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onPress={onPress}
      className={`bg-white rounded-3xl overflow-hidden mb-5 border ${cardBorderClass} active:scale-[0.99] transition-all duration-200`}
      accessibilityLabel={`Anúncio de ${anuncio.marca} ${anuncio.modelo}, preço: ${formatPrice(anuncio.preco)}`}
    >
      {/* Imagem do veículo */}
      <View className="relative h-56 w-full bg-slate-100">
        <Image
          source={{ uri: anuncio.fotos[0] || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80' }}
          className="h-full w-full object-cover"
          resizeMode="cover"
        />

        {/* Badges Container Flutuantes */}
        <View className="absolute top-3.5 left-3.5 flex-row space-x-1.5">
          {anuncio.verificado && (
            <View className="bg-blue-600 px-3 py-1 rounded-full shadow-md flex-row items-center space-x-1">
              <ShieldCheck size={10} color="#ffffff" />
              <Text className="text-[8px] font-black text-white uppercase tracking-widest">Verificado</Text>
            </View>
          )}
          {anuncio.destaque && (
            <View className="bg-amber-500 px-3 py-1 rounded-full shadow-md">
              <Text className="text-[8px] font-black text-white uppercase tracking-widest">🌟 Destaque</Text>
            </View>
          )}
        </View>

        {/* Badge Categoria */}
        <View className={`absolute bottom-3.5 left-3.5 ${catStyle.bg} px-3 py-1 rounded-full shadow-md`}>
          <Text className={`text-[8px] font-black uppercase tracking-widest ${catStyle.text}`}>{CARD_LABELS[anuncio.categoria] || anuncio.categoria}</Text>
        </View>

        {/* Ações Rápidas */}
        <View className="absolute top-3.5 right-3.5">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(anuncio.id);
            }}
            className="w-9 h-9 bg-white/95 rounded-full items-center justify-center shadow-md active:scale-90 transition-all"
          >
            <Heart size={16} color={isFavorite ? '#f43f5e' : '#64748b'} fill={isFavorite ? '#f43f5e' : 'none'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Conteúdo */}
      <View className="p-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-1">
            <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">
              {anuncio.marca}
            </Text>
            <Text className="text-base font-black text-slate-800 tracking-tight mt-0.5 leading-snug" numberOfLines={1}>
              {anuncio.modelo}
            </Text>
          </View>
        </View>

        {/* Atributos: Ano, KM e Localização com Tags */}
        <View className="flex-row flex-wrap gap-1.5 mt-3">
          <View className="flex-row items-center space-x-1 bg-slate-50 px-2.5 py-1 rounded-xl">
            <Calendar size={11} color="#3b82f6" />
            <Text className="text-[9px] text-slate-500 font-extrabold">{anuncio.ano}</Text>
          </View>
          
          <View className="flex-row items-center space-x-1 bg-slate-50 px-2.5 py-1 rounded-xl">
            <Gauge size={11} color="#10b981" />
            <Text className="text-[9px] text-slate-500 font-extrabold">
              {anuncio.km === 0 ? 'Zero KM' : `${anuncio.km.toLocaleString('pt-BR')} km`}
            </Text>
          </View>

          <View className="flex-row items-center space-x-1 bg-slate-50 px-2.5 py-1 rounded-xl max-w-[150px]">
            <MapPin size={11} color="#f43f5e" />
            <Text className="text-[9px] text-slate-500 font-extrabold truncate" numberOfLines={1}>
              {anuncio.cidade} - {anuncio.estado}
            </Text>
          </View>
        </View>

        {/* Preço e Compartilhar */}
        <View className="flex-row justify-between items-center mt-4 pt-3 border-t border-slate-100">
          <View>
            <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Valor do veículo</Text>
            <Text className="text-lg font-black text-blue-600 tracking-tight">
              {formatPrice(anuncio.preco)}
            </Text>
          </View>
          
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleShare}
            className="w-9 h-9 rounded-2xl bg-blue-50/30 border border-blue-100/30 items-center justify-center active:bg-blue-50"
          >
            <Share2 size={14} color="#1877f2" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
