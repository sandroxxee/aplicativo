import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Share, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Heart, Share2, Calendar, Gauge, Shield, Hammer } from 'lucide-react-native';
import { useAnuncio, useReportarAnuncio } from '../../lib/queries';
import { useAppStore } from '../../lib/store';
import { GaleriaFotos } from '../../components/GaleriaFotos';
import { BotaoWhatsApp } from '../../components/BotaoWhatsApp';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';

export default function AnuncioDetalheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { toggleFavorite, favorites } = useAppStore();

  const { data: anuncio, isLoading, isError } = useAnuncio(id);
  const isFav = favorites.includes(id);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    });
  };

  const [sharingPhoto, setSharingPhoto] = useState(false);

  const shareLink = async () => {
    if (!anuncio) return;
    try {
      await Share.share({
        message: `Confira este caminhão no Caminhões à Venda: ${anuncio.marca} ${anuncio.modelo} ${anuncio.ano} por ${formatPrice(anuncio.preco)}. Acesse: https://www.caminhoesavenda.com/anuncio/${anuncio.id}`,
      });
    } catch (error) {
      console.log('Erro ao compartilhar link', error);
    }
  };

  const copyWhatsAppTemplate = async () => {
    if (!anuncio) return;
    const cleanPhone = (anuncio.telefone_whatsapp || '').replace(/\D/g, '');
    const waLink = `https://wa.me/55${cleanPhone}`;
    
    const message = `🔥 *OPORTUNIDADE DE VENDA* 🔥
   
🚛 *${anuncio.marca.toUpperCase()} ${anuncio.modelo.toUpperCase()}*

💰 *Preço:* ${formatPrice(anuncio.preco)}
📅 *Ano:* ${anuncio.ano}
🛣️ *Km:* ${anuncio.km === 0 ? 'Zero km' : `${anuncio.km.toLocaleString('pt-BR')} km`}
⚙️ *Câmbio:* ${anuncio.cambio || 'Automático'}
📍 *Local:* ${anuncio.cidade} - ${anuncio.estado}

📝 *Descrição:*
${anuncio.descricao || 'Veículo em excelente estado de conservação, pronto para trabalhar!'}

💬 *Falar direto no WhatsApp:*
👉 ${waLink}

🔍 *Confira mais fotos no app:*
🔗 https://www.caminhoesavenda.com/anuncio/${anuncio.id}

Divulgado via *Caminhões à Venda Mobile* 🌐`;

    try {
      await Clipboard.setStringAsync(message);
      Alert.alert("Sucesso! 🎉", "Ficha formatada copiada para a área de transferência. Agora é só colar nos grupos de WhatsApp!");
    } catch (error) {
      console.log('Erro ao copiar ficha', error);
      Alert.alert("Erro", "Não foi possível copiar a ficha.");
    }
  };

  const sharePhoto = async () => {
    if (!anuncio) return;
    if (!anuncio.fotos || anuncio.fotos.length === 0) {
      Alert.alert("Erro", "Este anúncio não possui fotos para compartilhar.");
      return;
    }
    
    setSharingPhoto(true);
    try {
      const imageUrl = anuncio.fotos[0];
      const filename = `anuncio_${anuncio.id}_photo.jpg`;
      const localUri = `${FileSystem.cacheDirectory}${filename}`;
      
      const { uri } = await FileSystem.downloadAsync(imageUrl, localUri);
      
      await Sharing.shareAsync(uri, {
        mimeType: 'image/jpeg',
        dialogTitle: `Compartilhar foto do ${anuncio.modelo}`,
        UTI: 'public.jpeg'
      });
    } catch (error) {
      console.log('Erro ao compartilhar foto', error);
      Alert.alert("Erro", "Ocorreu um erro ao baixar e compartilhar a foto do veículo.");
    } finally {
      setSharingPhoto(false);
    }
  };

  const reportarAnuncioMutation = useReportarAnuncio();

  const submitReport = async (motivo: string) => {
    if (!anuncio) return;
    try {
      const result = await reportarAnuncioMutation.mutateAsync({ id: anuncio.id, motivo });
      if (result.autoModerated) {
        Alert.alert("Agradecemos o aviso! 🎉", "Este anúncio atingiu o limite de denúncias dos motoristas e foi suspenso temporariamente para revisão.", [
          { text: "Voltar ao Feed", onPress: () => router.replace('/(tabs)') }
        ]);
      } else {
        Alert.alert("Denúncia Enviada! 👍", "Obrigado por ajudar a manter o portal seguro. Nossa equipe vai verificar o anúncio em instantes.");
      }
    } catch (err) {
      Alert.alert("Erro", "Não foi possível registrar sua denúncia.");
    }
  };

  const handleReport = () => {
    if (!anuncio) return;
    Alert.alert(
      "Reportar Anúncio",
      "Qual o motivo da irregularidade deste anúncio?",
      [
        { text: "Fraude / Preço Falso 🚫", onPress: () => submitReport("fraude") },
        { text: "Já foi vendido 🚛", onPress: () => submitReport("vendido") },
        { text: "Anúncio Duplicado 📋", onPress: () => submitReport("duplicado") },
        { text: "Outro Motivo ⚠️", onPress: () => submitReport("outro") },
        { text: "Cancelar", style: "cancel" }
      ]
    );
  };

  const handleShare = () => {
    if (!anuncio) return;
    
    Alert.alert(
      "Compartilhar Veículo",
      "Escolha como deseja divulgar este anúncio:",
      [
        {
          text: "🔗 Compartilhar Link do Anúncio",
          onPress: shareLink
        },
        {
          text: "📋 Copiar Ficha para WhatsApp",
          onPress: copyWhatsAppTemplate
        },
        {
          text: "📸 Compartilhar Foto do Veículo",
          onPress: sharePhoto
        },
        {
          text: "Cancelar",
          style: "cancel"
        }
      ]
    );
  };

  const notifySellerInterest = async () => {
    // Simula disparo de webhook ou envio de push notification para o vendedor
    console.log(`Push Notification enviada para vendedor ${anuncio?.user_id} informando sobre clique de whatsapp.`);
  };

  if (isLoading) {
    return (
      <View className="flex-grow justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#1877f2" />
        <Text className="text-slate-500 font-medium text-xs mt-2">Carregando dados do veículo...</Text>
      </View>
    );
  }

  if (isError || !anuncio) {
    return (
      <View className="flex-grow justify-center items-center p-8 bg-slate-50">
        <Text className="text-lg font-bold text-slate-800 text-center">Anúncio não encontrado</Text>
        <Text className="text-sm text-slate-400 mt-1 mb-6 text-center">
          Este caminhão pode ter sido vendido ou o link está quebrado.
        </Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-blue-600 px-6 py-2.5 rounded-lg shadow-sm">
          <Text className="text-white font-bold text-xs uppercase">Voltar ao Feed</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      {sharingPhoto && (
        <View className="absolute inset-0 bg-slate-900/60 z-50 justify-center items-center">
          <ActivityIndicator size="large" color="#ffffff" />
          <Text className="text-white font-bold text-xs mt-3">Baixando imagem de alta qualidade...</Text>
        </View>
      )}
      {/* Botões do Topo Flutuantes (caso queira customizar) */}
      <View className="absolute top-12 left-4 right-4 z-10 flex-row justify-between">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 bg-white/95 rounded-full items-center justify-center shadow-md border border-slate-100"
        >
          <ArrowLeft size={18} color="#0f172a" />
        </TouchableOpacity>
        <View className="flex-row space-x-2.5">
          <TouchableOpacity
            onPress={handleShare}
            className="w-10 h-10 bg-white/95 rounded-full items-center justify-center shadow-md border border-slate-100"
          >
            <Share2 size={16} color="#0f172a" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => toggleFavorite(anuncio.id)}
            className="w-10 h-10 bg-white/95 rounded-full items-center justify-center shadow-md border border-slate-100"
          >
            <Heart size={18} color={isFav ? '#ef4444' : '#64748b'} fill={isFav ? '#ef4444' : 'none'} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Carrossel de Fotos Swipable */}
        <GaleriaFotos fotos={anuncio.fotos} />

        {/* Detalhes Principais */}
        <View className="p-4 bg-white border-b border-slate-100 shadow-sm">
          <View className="flex-row justify-between items-start">
            <View className="flex-1 mr-3">
              <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{anuncio.marca}</Text>
              <Text className="text-2xl font-black text-slate-900 tracking-tight leading-tight mt-1">
                {anuncio.modelo}
              </Text>
            </View>
            {anuncio.verificado && (
              <View className="bg-blue-50 border border-blue-200 rounded-full px-2.5 py-1 flex-row items-center space-x-1">
                <Shield size={12} color="#1877f2" fill="#1877f2" />
                <Text className="text-[9px] font-black text-blue-800 uppercase tracking-wide">Verificado</Text>
              </View>
            )}
          </View>

          {/* Preço */}
          <View className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-4 flex-row justify-between items-center">
            <View>
              <Text className="text-[8px] font-black text-slate-400 uppercase tracking-wider">Valor do veículo</Text>
              <Text className="text-2xl font-black text-slate-900 mt-0.5">{formatPrice(anuncio.preco)}</Text>
            </View>
            <View className="bg-blue-600/10 px-3 py-1.5 rounded-xl border border-blue-200/20">
              <Text className="text-blue-600 text-[9px] font-black uppercase tracking-widest">Oportunidade</Text>
            </View>
          </View>

          {/* Localização */}
          <View className="flex-row items-center space-x-1.5 mt-4 pt-3 border-t border-slate-100">
            <MapPin size={15} color="#475569" />
            <Text className="text-xs text-slate-600 font-extrabold">
              {anuncio.cidade} - {anuncio.estado}
            </Text>
          </View>
        </View>

        {/* Atributos Rápidos */}
        <View className="flex-row bg-white border-b border-slate-100 p-4 justify-around">
          <View className="items-center">
            <Calendar size={20} color="#64748b" />
            <Text className="text-xs text-slate-400 font-medium mt-1">Ano Modelo</Text>
            <Text className="text-sm font-bold text-slate-800 mt-0.5">{anuncio.ano}</Text>
          </View>
          <View className="items-center border-x border-slate-100 px-8">
            <Gauge size={20} color="#64748b" />
            <Text className="text-xs text-slate-400 font-medium mt-1">Quilometragem</Text>
            <Text className="text-sm font-bold text-slate-800 mt-0.5">
              {anuncio.km === 0 ? 'Zero KM' : `${anuncio.km.toLocaleString('pt-BR')} km`}
            </Text>
          </View>
          <View className="items-center">
            <Hammer size={20} color="#64748b" />
            <Text className="text-xs text-slate-400 font-medium mt-1">Categoria</Text>
            <Text className="text-sm font-bold text-slate-800 mt-0.5 capitalize">{anuncio.categoria}</Text>
          </View>
        </View>

        {/* Ficha Técnica */}
        <View className="bg-white p-4 mt-3 border-y border-slate-100 shadow-sm">
          <Text className="text-sm font-bold text-slate-800 mb-3 border-b border-slate-50 pb-2">Ficha Técnica</Text>
          
          <View className="space-y-2.5">
            <View className="flex-row justify-between py-1 border-b border-slate-50">
              <Text className="text-xs text-slate-400 font-bold uppercase">Motor</Text>
              <Text className="text-xs text-slate-700 font-bold">{anuncio.motor || 'Padrão de Fábrica'}</Text>
            </View>
            <View className="flex-row justify-between py-1 border-b border-slate-50">
              <Text className="text-xs text-slate-400 font-bold uppercase">Câmbio</Text>
              <Text className="text-xs text-slate-700 font-bold">{anuncio.cambio || 'Manual'}</Text>
            </View>
            <View className="flex-row justify-between py-1">
              <Text className="text-xs text-slate-400 font-bold uppercase">Cor externa</Text>
              <Text className="text-xs text-slate-700 font-bold capitalize">{anuncio.cor || 'Não informada'}</Text>
            </View>
          </View>
        </View>

        {/* Descrição */}
        <View className="bg-white p-4 mt-3 border-y border-slate-100 shadow-sm">
          <Text className="text-sm font-bold text-slate-800 mb-2 border-b border-slate-50 pb-2">Descrição do Anunciante</Text>
          <Text className="text-sm text-slate-600 font-medium leading-relaxed">
            {anuncio.descricao || 'O anunciante preferiu não inserir uma descrição detalhada para este veículo.'}
          </Text>
        </View>

        {/* Botão de Denúncia */}
        <View className="px-5 mt-6 mb-4 items-center">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleReport}
            className="flex-row items-center space-x-1.5 border border-rose-200 bg-rose-50/20 px-4 py-2.5 rounded-2xl active:bg-rose-55"
          >
            <Text className="text-rose-600 font-black text-[10px] uppercase tracking-widest">⚠️ Denunciar Anúncio Suspeito</Text>
          </TouchableOpacity>
          <Text className="text-[9px] text-slate-400 font-extrabold mt-3 text-center leading-normal max-w-[280px]">
            Se você notar qualquer irregularidade, fraude, preço falso ou duplicidade, denuncie. Anúncios com 3 denúncias são retirados do ar automaticamente.
          </Text>
        </View>
      </ScrollView>

      {/* Rodapé Fixo com Botão Falar no WhatsApp */}
      <View className="absolute bottom-0 left-0 right-0 bg-white p-4 border-t border-slate-100 shadow-lg flex-row items-center justify-between">
        <View>
          <Text className="text-[10px] text-slate-400 font-bold uppercase">Preço à vista</Text>
          <Text className="text-xl font-black text-slate-900 leading-tight">{formatPrice(anuncio.preco)}</Text>
        </View>
        <View className="w-[60%]">
          <BotaoWhatsApp
            telefone={anuncio.telefone_whatsapp}
            modeloVeiculo={`${anuncio.marca} ${anuncio.modelo}`}
            onPressWebhook={notifySellerInterest}
          />
        </View>
      </View>
    </View>
  );
}
