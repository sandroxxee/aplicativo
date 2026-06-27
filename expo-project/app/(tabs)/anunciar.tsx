import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, Plus, Trash2, Check, ArrowRight } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useAppStore } from '../../lib/store';
import { useCriarAnuncio } from '../../lib/queries';
import { supabase } from '../../lib/supabase';

const CATEGORIAS = ['truck', 'carreta', 'bitruck', 'implemento'];
const MARCAS = ['Scania', 'Volvo', 'Mercedes-Benz', 'MAN', 'DAF', 'Iveco', 'Volkswagen', 'Ford'];

export default function AnunciarScreen() {
  const router = useRouter();
  const { user } = useAppStore();
  const criarAnuncioMutation = useCriarAnuncio();

  const [categoria, setCategoria] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [ano, setAno] = useState('');
  const [km, setKm] = useState('');
  const [preco, setPreco] = useState('');
  const [cor, setCor] = useState('');
  const [motor, setMotor] = useState('');
  const [cambio, setCambio] = useState('');
  const [estado, setEstado] = useState('');
  const [cidade, setCidade] = useState('');
  const [descricao, setDescricao] = useState('');
  const [telefone, setTelefone] = useState(user?.telefone || '');
  const [fotos, setFotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [processandoImagens, setProcessandoImagens] = useState(false);

  const compressImage = async (uri: string): Promise<string> => {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );
      return result.uri;
    } catch (err) {
      console.log('Erro ao comprimir imagem:', err);
      return uri;
    }
  };

  const selecionarImagens = async () => {
    if (fotos.length >= 10) {
      Alert.alert('Limite atingido', 'Você pode enviar no máximo 10 fotos.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar sua galeria de fotos.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.9,
      selectionLimit: 10 - fotos.length,
    });

    if (!resultado.canceled && resultado.assets) {
      setProcessandoImagens(true);
      try {
        const uris = resultado.assets.map(asset => asset.uri);
        // Processa e otimiza todas as fotos em paralelo
        const processadas = await Promise.all(uris.map(uri => compressImage(uri)));
        setFotos([...fotos, ...processadas]);
      } catch (err) {
        Alert.alert('Erro', 'Ocorreu um erro ao otimizar as fotos selecionadas.');
      } finally {
        setProcessandoImagens(false);
      }
    }
  };

  const removerFoto = (index: number) => {
    setFotos(fotos.filter((_, idx) => idx !== index));
  };

  // Simulação de upload das imagens para o Supabase Storage Bucket 'fotos-anuncios'
  const uploadImagensSupabase = async (uris: string[]): Promise<string[]> => {
    const urls: string[] = [];
    
    for (const uri of uris) {
      const fileName = `${user?.id || 'public'}_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const filePath = `anuncios/${fileName}`;

      try {
        // No React Native, convertemos a URI local em Blob antes de subir
        const resposta = await fetch(uri);
        const blob = await resposta.blob();

        const { data, error } = await supabase.storage
          .from('fotos-anuncios')
          .upload(filePath, blob, {
            contentType: 'image/jpeg',
            upsert: true,
          });

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('fotos-anuncios')
          .getPublicUrl(filePath);

        urls.push(publicUrl);
      } catch (err) {
        console.log('Erro ao fazer upload da imagem:', err);
        // Fallback para imagem placeholder caso ocorra erro no upload
        urls.push('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80');
      }
    }
    
    return urls;
  };

  const handlePublish = async () => {
    if (!user) {
      Alert.alert('Login necessário', 'Você precisa estar logado para publicar um anúncio.', [
        { text: 'Fazer Login', onPress: () => router.push('/(auth)/login') }
      ]);
      return;
    }

    if (!categoria || !marca || !modelo || !ano || !preco || !estado || !cidade || !telefone) {
      Alert.alert('Campos obrigatórios', 'Por favor, preencha Categoria, Marca, Modelo, Ano, Preço, Estado, Cidade e Telefone.');
      return;
    }

    setLoading(true);
    try {
      // 1. Upload de imagens para o Supabase Storage
      const fotosUrls = fotos.length > 0 
        ? await uploadImagensSupabase(fotos) 
        : ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'];

      // 2. Salva anúncio no banco com status 'pending' (aguardando aprovação)
      await criarAnuncioMutation.mutateAsync({
        titulo: `${marca} ${modelo} ${ano}`,
        descricao,
        preco: parseFloat(preco),
        marca,
        modelo,
        ano: parseInt(ano),
        km: km ? parseInt(km) : 0,
        cor,
        motor,
        cambio,
        categoria,
        estado,
        cidade,
        fotos: fotosUrls,
        telefone_whatsapp: telefone,
        user_id: user.id,
      });

      Alert.alert(
        'Anúncio Enviado!',
        'Seu anúncio foi cadastrado com sucesso e está aguardando aprovação do administrador do Caminhões à Venda.',
        [{ text: 'Ver Meus Anúncios', onPress: () => router.replace('/(tabs)/conta') }]
      );
    } catch (error: any) {
      Alert.alert('Erro ao publicar', error.message || 'Não foi possível salvar o anúncio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 120 }} className="flex-1 bg-slate-50">
      {/* Cabeçalho */}
      <View className="bg-white pt-12 pb-4 px-4 border-b border-slate-100 mb-4">
        <Text className="text-xl font-black text-slate-800">Publicar Novo Anúncio</Text>
        <Text className="text-xs text-slate-400 font-medium">Cadastre seu caminhão no maior marketplace de pesados</Text>
      </View>

      <View className="px-4 space-y-4">
        {/* Bloco de Fotos */}
        <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
          <Text className="text-sm font-bold text-slate-800 mb-1">Fotos do Veículo ({fotos.length}/10)</Text>
          <Text className="text-xs text-slate-400 mb-3">Envie até 10 fotos reais. A primeira será a principal.</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            <TouchableOpacity
              onPress={selecionarImagens}
              disabled={processandoImagens}
              className="w-24 h-24 bg-blue-50/50 border border-dashed border-blue-200 rounded-xl justify-center items-center mr-3"
            >
              {processandoImagens ? (
                <ActivityIndicator size="small" color="#1877f2" />
              ) : (
                <>
                  <Camera size={24} color="#1877f2" />
                  <Text className="text-[10px] font-bold text-blue-600 mt-1">Adicionar</Text>
                </>
              )}
            </TouchableOpacity>

            {fotos.map((uri, idx) => (
              <View key={idx} className="relative w-24 h-24 mr-3 rounded-xl overflow-hidden bg-slate-100">
                <Image source={{ uri }} className="w-full h-full object-cover" />
                <TouchableOpacity
                  onPress={() => removerFoto(idx)}
                  className="absolute top-1 right-1 bg-black/60 w-6 h-6 rounded-full items-center justify-center"
                >
                  <Trash2 size={12} color="#ffffff" />
                </TouchableOpacity>
                {idx === 0 && (
                  <View className="absolute bottom-0 left-0 right-0 bg-blue-600 py-0.5 items-center">
                    <Text className="text-[8px] font-bold text-white uppercase">Capa</Text>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Informações Básicas */}
        <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3.5">
          <Text className="text-sm font-bold text-slate-800 mb-1 border-b border-slate-50 pb-2">Informações Gerais</Text>

          {/* Categoria */}
          <View>
            <Text className="text-xs font-bold text-slate-600 mb-1.5">Categoria *</Text>
            <View className="flex-row space-x-2">
              {CATEGORIAS.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategoria(cat)}
                  className={`flex-1 py-2.5 rounded-lg border items-center ${
                    categoria === cat ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text className={`text-xs font-bold uppercase ${categoria === cat ? 'text-white' : 'text-slate-600'}`}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Marca e Modelo */}
          <View className="flex-row space-x-3 mt-1">
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Marca *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={marca}
                  onChangeText={setMarca}
                  placeholder="Ex: Scania"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm outline-none font-medium"
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Modelo *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={modelo}
                  onChangeText={setModelo}
                  placeholder="Ex: R 450 Streamline"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm outline-none font-medium"
                />
              </View>
            </View>
          </View>

          {/* Ano e KM */}
          <View className="flex-row space-x-3 mt-1">
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Ano de Fabricação *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={ano}
                  onChangeText={setAno}
                  placeholder="Ex: 2018"
                  placeholderTextColor="#cbd5e1"
                  keyboardType="numeric"
                  className="text-slate-800 text-sm outline-none font-medium"
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">KM Rodados *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={km}
                  onChangeText={setKm}
                  placeholder="Ex: 345000"
                  placeholderTextColor="#cbd5e1"
                  keyboardType="numeric"
                  className="text-slate-800 text-sm outline-none font-medium"
                />
              </View>
            </View>
          </View>

          {/* Preço */}
          <View className="mt-1">
            <Text className="text-xs font-bold text-slate-600 mb-1">Preço (R$) *</Text>
            <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
              <TextInput
                value={preco}
                onChangeText={setPreco}
                placeholder="Ex: 480000"
                placeholderTextColor="#cbd5e1"
                keyboardType="numeric"
                className="text-slate-800 text-sm outline-none font-bold"
              />
            </View>
          </View>
        </View>

        {/* Informações Mecânicas/Ficha */}
        <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3.5">
          <Text className="text-sm font-bold text-slate-800 mb-1 border-b border-slate-50 pb-2">Especificações Técnicas</Text>

          <View className="flex-row space-x-3">
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Cor</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={cor}
                  onChangeText={setCor}
                  placeholder="Ex: Branco"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm outline-none"
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Câmbio</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={cambio}
                  onChangeText={setCambio}
                  placeholder="Ex: Automático"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm outline-none"
                />
              </View>
            </View>
          </View>

          <View>
            <Text className="text-xs font-bold text-slate-600 mb-1">Motorização (Ex: 450 cv)</Text>
            <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
              <TextInput
                value={motor}
                onChangeText={setMotor}
                placeholder="Ex: 13 Litros 6 Cilindros"
                placeholderTextColor="#cbd5e1"
                className="text-slate-800 text-sm outline-none"
              />
            </View>
          </View>
        </View>

        {/* Localização e Contato */}
        <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3.5">
          <Text className="text-sm font-bold text-slate-800 mb-1 border-b border-slate-50 pb-2">Localização e Contato</Text>

          <View className="flex-row space-x-3">
            <View className="w-20">
              <Text className="text-xs font-bold text-slate-600 mb-1">Estado *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 items-center">
                <TextInput
                  value={estado}
                  onChangeText={setEstado}
                  placeholder="UF"
                  placeholderTextColor="#cbd5e1"
                  maxLength={2}
                  autoCapitalize="characters"
                  className="text-slate-800 text-sm text-center outline-none font-bold"
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-slate-600 mb-1">Cidade *</Text>
              <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
                <TextInput
                  value={cidade}
                  onChangeText={setCidade}
                  placeholder="Ex: Curitiba"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm outline-none font-medium"
                />
              </View>
            </View>
          </View>

          <View>
            <Text className="text-xs font-bold text-slate-600 mb-1">WhatsApp para Vendas *</Text>
            <View className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
              <TextInput
                value={telefone}
                onChangeText={setTelefone}
                placeholder="Ex: 41999998888"
                placeholderTextColor="#cbd5e1"
                keyboardType="phone-pad"
                className="text-slate-800 text-sm outline-none font-semibold"
              />
            </View>
          </View>
        </View>

        {/* Descrição */}
        <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
          <Text className="text-sm font-bold text-slate-800 mb-1">Descrição do Veículo</Text>
          <Text className="text-xs text-slate-400 mb-3">Escreva sobre histórico, manutenções, pneus, etc.</Text>
          <View className="bg-slate-50 border border-slate-200 rounded-lg p-3 min-h-[100px]">
            <TextInput
              value={descricao}
              onChangeText={setDescricao}
              placeholder="Detalhe as qualidades do seu caminhão..."
              placeholderTextColor="#cbd5e1"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="text-slate-800 text-sm outline-none h-full"
            />
          </View>
        </View>

        {/* Botão Publicar */}
        <TouchableOpacity
          onPress={handlePublish}
          disabled={loading}
          className="bg-blue-600 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-blue-700 shadow-md"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Text className="text-white text-base font-black uppercase tracking-wider">Publicar Anúncio</Text>
              <ArrowRight size={18} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
