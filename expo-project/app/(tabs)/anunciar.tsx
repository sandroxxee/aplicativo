import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, Plus, Trash2, Check, ArrowRight } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useAppStore } from '../../lib/store';
import { useCriarAnuncio, useMeusAnuncios, useUserSubscription, getAdLimit } from '../../lib/queries';
import { supabase } from '../../lib/supabase';

const CATEGORIAS = [
  'caminhao', 'cavalo_mecanico', 'van', 'pickup',
  'carreta', 'graneleira', 'cacamba', 'bau', 'bitrem',
  'pneus', 'rodas', 'motores', 'cabines', 'lonas', 'pecas_reposicao',
  'oficina', 'guincho', 'autopecas',
  'vagas', 'fretes'
];
const CATEGORIA_LABELS: Record<string, string> = {
  caminhao: '🚛 Caminhão',
  cavalo_mecanico: '🏍️ Cavalo Mecânico',
  van: '🚐 Van',
  pickup: '🛻 Pickup',
  carreta: '📦 Carreta',
  graneleira: '🌾 Graneleira',
  cacamba: '⛏️ Caçamba',
  bau: '📋 Baú',
  bitrem: '🔗 Bitrem',
  pneus: '🛞 Pneus',
  rodas: '⚙️ Rodas',
  motores: '🔧 Motor',
  cabines: '🪟 Cabine',
  lonas: '🏗️ Lona',
  pecas_reposicao: '🔩 Peça de Reposição',
  oficina: '🔨 Oficina',
  guincho: '🚨 Guincho',
  autopecas: '🏪 Autopeça',
  vagas: '💼 Vaga de Emprego',
  fretes: '📋 Frete / Carga'
};
const VEICULOS = ['caminhao', 'cavalo_mecanico', 'van', 'pickup'];
const IMPLEMENTOS = ['carreta', 'graneleira', 'cacamba', 'bau', 'bitrem'];
const PECAS = ['pneus', 'rodas', 'motores', 'cabines', 'lonas', 'pecas_reposicao'];
const SERVICOS = ['oficina', 'guincho', 'autopecas'];
const MARCAS = ['Scania', 'Volvo', 'Mercedes-Benz', 'MAN', 'DAF', 'Iveco', 'Volkswagen', 'Ford', 'Toyota', 'Hyundai', 'Fiat', 'Renault'];

export default function AnunciarScreen() {
  const router = useRouter();
  const { user } = useAppStore();
  const criarAnuncioMutation = useCriarAnuncio();
  const { data: meusAnuncios } = useMeusAnuncios(user?.id);
  const { data: subscription } = useUserSubscription(user?.id);

  const [categoria, setCategoria] = useState('caminhao');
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

  // Novos estados opcionais para Peças, Serviços e Vagas
  const [condicao, setCondicao] = useState<'novo' | 'usado'>('usado');
  const [compatibilidade, setCompatibilidade] = useState('');
  const [requisitos, setRequisitos] = useState('');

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

  const uploadImagensSupabase = async (uris: string[]): Promise<string[]> => {
    const urls: string[] = [];
    
    for (const uri of uris) {
      const fileName = `${user?.id || 'public'}_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const filePath = `anuncios/${fileName}`;

      try {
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

    // Validação de limite de anúncios baseada no plano do Supabase
    const limiteAnuncios = getAdLimit(subscription);
    const totalAnunciosAtivos = meusAnuncios ? meusAnuncios.filter(a => a.status === 'approved' || a.status === 'pending').length : 0;
    const planoAtual = subscription?.plan_nome || 'Grátis';

    if (totalAnunciosAtivos >= limiteAnuncios) {
      Alert.alert(
        "Limite do Plano Atingido 🚀",
        `Seu plano "${planoAtual}" permite até ${limiteAnuncios} anúncio(s) ativo(s) e você já possui ${totalAnunciosAtivos}. Faça upgrade para anunciar mais!\n\n📦 Lojista Básico: 10 anúncios (R$ 99,90/mês)\n⭐ Lojista Avançado: 50 anúncios (R$ 199,90/mês)\n♾️ Lojista Ilimitado: sem limite (R$ 349,90/mês)`,
        [
          { text: "Assinar pelo WhatsApp 💬", onPress: () => {
              Linking.openURL(`https://wa.me/5541999998888?text=Olá,%20tenho%20o%20plano%20${encodeURIComponent(planoAtual)}%20e%20gostaria%20de%20fazer%20upgrade%20para%20anunciar%20mais%20caminhões!`);
            } 
          },
          { text: "Entendido", style: "cancel" }
        ]
      );
      return;
    }

    const isVeh = VEICULOS.includes(categoria) || IMPLEMENTOS.includes(categoria);

    if (isVeh) {
      if (!categoria || !marca || !modelo || !ano || !preco || !estado || !cidade || !telefone) {
        Alert.alert('Campos obrigatórios', 'Por favor, preencha Categoria, Marca, Modelo, Ano, Preço, Estado, Cidade e Telefone.');
        return;
      }
    } else {
      if (!categoria || !modelo || !preco || !estado || !cidade || !telefone) {
        Alert.alert('Campos obrigatórios', 'Por favor, preencha Categoria, Título/Modelo, Preço, Estado, Cidade e Telefone.');
        return;
      }
    }

    setLoading(true);
    try {
      const fotosUrls = fotos.length > 0 
        ? await uploadImagensSupabase(fotos) 
        : ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'];

      await criarAnuncioMutation.mutateAsync({
        titulo: isVeh ? `${marca} ${modelo} ${ano}` : `${modelo}`,
        descricao,
        preco: parseFloat(preco),
        marca: isVeh ? marca : (CATEGORIA_LABELS[categoria]?.replace(/^[^\w]+/, '').trim() || 'Outros'),
        modelo,
        ano: ano ? parseInt(ano) : new Date().getFullYear(),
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
        condicao: PECAS.includes(categoria) ? condicao : undefined,
        compatibilidade: PECAS.includes(categoria) ? compatibilidade : undefined,
        requisitos: (categoria === 'vagas' || categoria === 'fretes') ? requisitos : undefined,
      });

      Alert.alert(
        'Anúncio Enviado!',
        'Seu anúncio foi cadastrado com sucesso e está aguardando aprovação do administrador do Caminhões à Venda.',
        [{ text: 'Ver Meus Anúncios', onPress: () => router.replace('/(tabs)/conta') }]
      );
    } catch (error: any) {
      if (error.message === 'DUPLICATE_AD') {
        Alert.alert(
          'Anúncio Duplicado 🚫',
          'Você já cadastrou um anúncio idêntico (mesma marca, modelo, ano e preço). Para evitar fraudes e poluição do feed, anúncios repetidos são proibidos no portal.'
        );
      } else {
        Alert.alert('Erro ao publicar', error.message || 'Não foi possível salvar o anúncio.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 120 }} className="flex-1 bg-slate-50">
      {/* Cabeçalho */}
      <View className="bg-white pt-12 pb-3.5 px-5 border-b border-slate-100 mb-4">
        <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Venda rápido e fácil 💰</Text>
        <Text className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Criar Anúncio</Text>
      </View>

      <View className="px-5 space-y-4">
        {/* Bloco de Fotos */}
        <View className="bg-white rounded-3xl p-4 border border-slate-100/70 shadow-sm">
          <Text className="text-xs font-black text-slate-900 mb-1">Fotos do Anúncio ({fotos.length}/10)</Text>
          <Text className="text-[10px] text-slate-400 font-semibold mb-3">Envie fotos reais. A primeira será a principal de capa.</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={selecionarImagens}
              disabled={processandoImagens}
              className="w-24 h-24 bg-blue-50/50 border border-dashed border-blue-200 rounded-2xl justify-center items-center mr-3"
            >
              {processandoImagens ? (
                <ActivityIndicator size="small" color="#1877f2" />
              ) : (
                <>
                  <Camera size={24} color="#1877f2" />
                  <Text className="text-[10px] font-extrabold text-blue-600 mt-1">Adicionar</Text>
                </>
              )}
            </TouchableOpacity>

            {fotos.map((uri, idx) => (
              <View key={idx} className="relative w-24 h-24 mr-3 rounded-2xl overflow-hidden bg-slate-100">
                <Image source={{ uri }} className="w-full h-full object-cover" />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => removerFoto(idx)}
                  className="absolute top-1.5 right-1.5 bg-black/60 w-6 h-6 rounded-full items-center justify-center"
                >
                  <Trash2 size={11} color="#ffffff" />
                </TouchableOpacity>
                {idx === 0 && (
                  <View className="absolute bottom-0 left-0 right-0 bg-blue-600 py-0.5 items-center">
                    <Text className="text-[8px] font-black text-white uppercase tracking-wider">Capa</Text>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Informações Básicas */}
        <View className="bg-white rounded-3xl p-4 border border-slate-100/70 shadow-sm space-y-4">
          <Text className="text-xs font-black text-slate-900 border-b border-slate-50 pb-2.5">Informações Gerais</Text>

          {/* Categoria */}
          <View>
            <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-2">Categoria *</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIAS.map((cat) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  key={cat}
                  onPress={() => setCategoria(cat)}
                  className={`px-4 py-2.5 rounded-2xl border items-center shadow-sm ${
                    categoria === cat ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <Text className={`text-[9px] font-black uppercase tracking-widest ${categoria === cat ? 'text-white' : 'text-slate-600'}`}>
                    {CATEGORIA_LABELS[cat] || cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Marca e Modelo (Veículos) */}
          {(VEICULOS.includes(categoria) || IMPLEMENTOS.includes(categoria)) && (
            <>
              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Marca *</Text>
                  <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                    <TextInput
                      value={marca}
                      onChangeText={setMarca}
                      placeholder="Ex: Scania"
                      placeholderTextColor="#cbd5e1"
                      className="text-slate-800 text-sm font-semibold outline-none"
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Modelo *</Text>
                  <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                    <TextInput
                      value={modelo}
                      onChangeText={setModelo}
                      placeholder="Ex: R 450"
                      placeholderTextColor="#cbd5e1"
                      className="text-slate-800 text-sm font-semibold outline-none"
                    />
                  </View>
                </View>
              </View>

              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Ano Modelo *</Text>
                  <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                    <TextInput
                      value={ano}
                      onChangeText={setAno}
                      placeholder="Ex: 2018"
                      placeholderTextColor="#cbd5e1"
                      keyboardType="numeric"
                      className="text-slate-800 text-sm font-semibold outline-none"
                    />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">KM Rodados *</Text>
                  <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                    <TextInput
                      value={km}
                      onChangeText={setKm}
                      placeholder="Ex: 345000"
                      placeholderTextColor="#cbd5e1"
                      keyboardType="numeric"
                      className="text-slate-800 text-sm font-semibold outline-none"
                    />
                  </View>
                </View>
              </View>
            </>
          )}

          {/* Peças e Acessórios */}
          {PECAS.includes(categoria) && (
            <>
              <View>
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Título / Nome da Peça *</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={modelo}
                    onChangeText={setModelo}
                    placeholder="Ex: Pneu Michelin 295"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>

              <View>
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Condição da Peça *</Text>
                <View className="flex-row space-x-3.5">
                  {['novo', 'usado'].map((cond) => (
                    <TouchableOpacity
                      key={cond}
                      onPress={() => setCondicao(cond as any)}
                      className={`flex-1 py-3 rounded-2xl border items-center shadow-sm ${
                        condicao === cond ? 'bg-blue-600 border-blue-600' : 'bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <Text className={`text-[10px] font-black uppercase tracking-wider ${condicao === cond ? 'text-white' : 'text-slate-600'}`}>
                        {cond === 'novo' ? 'Novo' : 'Usado'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Compatibilidade (Opcional)</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={compatibilidade}
                    onChangeText={setCompatibilidade}
                    placeholder="Ex: Compatível com Volvo FH 2015 a 2022"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>
            </>
          )}

          {/* Serviços */}
          {SERVICOS.includes(categoria) && (
            <View>
              <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Título do Serviço *</Text>
              <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                <TextInput
                  value={modelo}
                  onChangeText={setModelo}
                  placeholder="Ex: Alinhamento de Chassi e Guincho"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm font-semibold outline-none"
                />
              </View>
            </View>
          )}

          {/* Vagas / Empregos */}
          {(categoria === 'vagas' || categoria === 'fretes') && (
            <>
              <View>
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Cargo da Vaga / Serviço de Carga *</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={modelo}
                    onChangeText={setModelo}
                    placeholder="Ex: Motorista Carreteiro Categoria E"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>

              <View>
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Requisitos exigidos</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={requisitos}
                    onChangeText={setRequisitos}
                    placeholder="Ex: CNH E, experiência de 2 anos na carteira"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>
            </>
          )}

          {/* Preço (Todos) */}
          <View>
            <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">
              {categoria === 'vagas' ? 'Salário Oferecido (R$) *' : categoria === 'fretes' ? 'Valor do Frete (R$) *' : 'Preço / Valor (R$) *'}
            </Text>
            <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
              <TextInput
                value={preco}
                onChangeText={setPreco}
                placeholder="Ex: 480000"
                placeholderTextColor="#cbd5e1"
                keyboardType="numeric"
                className="text-slate-800 text-sm font-black outline-none"
              />
            </View>
          </View>
        </View>

        {/* Informações Mecânicas/Ficha (Somente Veículos) */}
        {(VEICULOS.includes(categoria) || IMPLEMENTOS.includes(categoria)) && (
          <View className="bg-white rounded-3xl p-4 border border-slate-100/70 shadow-sm space-y-4">
            <Text className="text-xs font-black text-slate-900 border-b border-slate-50 pb-2.5">Especificações Técnicas</Text>

            <View className="flex-row space-x-3">
              <View className="flex-1">
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Cor</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={cor}
                    onChangeText={setCor}
                    placeholder="Ex: Branco"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Câmbio</Text>
                <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                  <TextInput
                    value={cambio}
                    onChangeText={setCambio}
                    placeholder="Ex: Automático"
                    placeholderTextColor="#cbd5e1"
                    className="text-slate-800 text-sm font-semibold outline-none"
                  />
                </View>
              </View>
            </View>

            <View>
              <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Motorização (Ex: 450 cv)</Text>
              <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                <TextInput
                  value={motor}
                  onChangeText={setMotor}
                  placeholder="Ex: 13 Litros 6 Cilindros"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm font-semibold outline-none"
                />
              </View>
            </View>
          </View>
        )}

        {/* Localização e Contato */}
        <View className="bg-white rounded-3xl p-4 border border-slate-100/70 shadow-sm space-y-4">
          <Text className="text-xs font-black text-slate-900 border-b border-slate-50 pb-2.5">Localização e Contato</Text>

          <View className="flex-row space-x-3">
            <View className="w-24">
              <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">UF *</Text>
              <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3 items-center">
                <TextInput
                  value={estado}
                  onChangeText={setEstado}
                  placeholder="UF"
                  placeholderTextColor="#cbd5e1"
                  maxLength={2}
                  autoCapitalize="characters"
                  className="text-slate-800 text-sm text-center font-black outline-none"
                />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">Cidade *</Text>
              <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
                <TextInput
                  value={cidade}
                  onChangeText={setCidade}
                  placeholder="Ex: Curitiba"
                  placeholderTextColor="#cbd5e1"
                  className="text-slate-800 text-sm font-semibold outline-none"
                />
              </View>
            </View>
          </View>

          <View>
            <Text className="text-[10px] font-black text-slate-500 uppercase tracking-wide mb-1.5">WhatsApp para Vendas *</Text>
            <View className="bg-slate-50/50 border border-slate-200 rounded-2xl px-4 py-3">
              <TextInput
                value={telefone}
                onChangeText={setTelefone}
                placeholder="Ex: 41999998888"
                placeholderTextColor="#cbd5e1"
                keyboardType="phone-pad"
                className="text-slate-800 text-sm font-semibold outline-none"
              />
            </View>
          </View>
        </View>

        {/* Descrição */}
        <View className="bg-white rounded-3xl p-4 border border-slate-100/70 shadow-sm">
          <Text className="text-xs font-black text-slate-900 mb-1">Descrição Detalhada</Text>
          <Text className="text-[10px] text-slate-400 font-semibold mb-3">Descreva bem o que está anunciando para vender mais rápido.</Text>
          <View className="bg-slate-50/50 border border-slate-200 rounded-2xl p-4 min-h-[120px]">
            <TextInput
              value={descricao}
              onChangeText={setDescricao}
              placeholder="Detalhe o estado de conservação, garantias ou condições..."
              placeholderTextColor="#cbd5e1"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="text-slate-800 text-sm font-medium outline-none h-full"
            />
          </View>
        </View>

        {/* Botão Publicar */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handlePublish}
          disabled={loading}
          className="bg-blue-600 py-4 rounded-2xl flex-row items-center justify-center space-x-2 shadow-lg shadow-blue-500/25 active:bg-blue-700 mt-2 mb-6"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Text className="text-white text-xs font-black uppercase tracking-widest">Publicar Anúncio</Text>
              <ArrowRight size={15} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
