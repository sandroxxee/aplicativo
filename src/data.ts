export interface Truck {
  id: string;
  titulo: string;
  descricao: string;
  preco: number;
  marca: string;
  modelo: string;
  ano: number;
  km: number;
  cor: string;
  motor: string;
  cambio: string;
  categoria: 'truck' | 'carreta' | 'bitruck' | 'implemento';
  estado: string;
  cidade: string;
  status: 'pending' | 'approved' | 'expired';
  fotos: string[];
  telefone_whatsapp: string;
  verificado: boolean;
  user_id: string;
  created_at: string;
}

export const INITIAL_TRUCKS: Truck[] = [
  {
    id: 'tr-1',
    titulo: 'Scania R 450 6x2 Streamline',
    descricao: 'Scania R 450 Streamline em excelente estado de conservação, único dono, todas as revisões feitas em concessionária autorizada. Pneus 80% de vida, suspensão a ar, teto alto, cabine leito. Pronto para trabalhar. Sem detalhes de mecânica.',
    preco: 480000,
    marca: 'Scania',
    modelo: 'R 450 6x2 Streamline',
    ano: 2019,
    km: 345000,
    cor: 'Azul',
    motor: '13 Litros 6 Cilindros (450 cv)',
    cambio: 'Automático Opticruise',
    categoria: 'truck',
    estado: 'PR',
    cidade: 'Curitiba',
    status: 'approved',
    fotos: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80'
    ],
    telefone_whatsapp: '11999998888',
    verificado: true,
    user_id: 'usr-admin',
    created_at: '2026-06-24T10:00:00Z'
  },
  {
    id: 'tr-2',
    titulo: 'Volvo FH 540 6x4 Globetrotter',
    descricao: 'Volvo FH 540 Globetrotter engatado em rodocaçamba. Caminhão impecável, com apenas 180.000 km rodados, ar-condicionado digital, geladeira de cabine instalada, bancos em couro. Todo revisado, garantia de motor e câmbio pela concessionária.',
    preco: 620000,
    marca: 'Volvo',
    modelo: 'FH 540 6x4 Globetrotter',
    ano: 2021,
    km: 180000,
    cor: 'Branco',
    motor: 'D13K 540 cv Euro 6',
    cambio: 'I-Shift Inteligente',
    categoria: 'truck',
    estado: 'SP',
    cidade: 'Campinas',
    status: 'approved',
    fotos: [
      'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80'
    ],
    telefone_whatsapp: '19988887777',
    verificado: true,
    user_id: 'usr-2',
    created_at: '2026-06-23T14:30:00Z'
  },
  {
    id: 'tr-3',
    titulo: 'Mercedes-Benz Actros 2651 6x4',
    descricao: 'Mercedes Actros 2651 muito conservado. Equipado com freio retarder, defletor de ar original, laudo de vistoria 100% aprovado. Ideal para transporte de grãos e cargas pesadas em longas distâncias. Financiamento facilitado disponível.',
    preco: 510000,
    marca: 'Mercedes-Benz',
    modelo: 'Actros 2651 6x4',
    ano: 2020,
    km: 290000,
    cor: 'Cinza Metálico',
    motor: 'OM 460 LA (510 cv)',
    cambio: 'Powershift 3 de 12 marchas',
    categoria: 'truck',
    estado: 'RS',
    cidade: 'Passo Fundo',
    status: 'approved',
    fotos: [
      'https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
    ],
    telefone_whatsapp: '54977776666',
    verificado: false,
    user_id: 'usr-3',
    created_at: '2026-06-22T08:15:00Z'
  },
  {
    id: 'tr-4',
    titulo: 'Carreta Basculante Randon 3 Eixos',
    descricao: 'Carreta caçamba basculante Randon, 40 metros cúbicos na lata, ano 2022. Chassi impecável, sem trincas, pistão hidráulico reforçado sem vazamentos. Rodado a disco, vai sem pneus ou com pneus a negociar. Documentação em dia.',
    preco: 145000,
    marca: 'DAF', // Usando marcas conhecidas para filtrar ou implementando fabricante
    modelo: 'Caçamba Basculante Randon 40m³',
    ano: 2022,
    km: 0,
    cor: 'Preto',
    motor: 'N/A (Implemento Rodoviário)',
    cambio: 'N/A',
    categoria: 'implemento',
    estado: 'SC',
    cidade: 'Joinville',
    status: 'approved',
    fotos: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
    ],
    telefone_whatsapp: '47966665555',
    verificado: true,
    user_id: 'usr-2',
    created_at: '2026-06-21T11:45:00Z'
  },
  {
    id: 'tr-5',
    titulo: 'DAF XF 530 Super Space Cab',
    descricao: 'DAF XF 530 com cabine gigante Super Space Cab, a maior do mercado. Transmissão ZF TraXon com freio motor MX de 3 estágios. Extremamente confortável e econômico. Único dono, com histórico completo de revisões.',
    preco: 585000,
    marca: 'DAF',
    modelo: 'XF 530 Super Space Cab 6x2',
    ano: 2021,
    km: 210000,
    cor: 'Branco',
    motor: 'PACCAR MX-13 (530 cv)',
    cambio: 'ZF TraXon Automático',
    categoria: 'bitruck',
    estado: 'MG',
    cidade: 'Uberlândia',
    status: 'approved',
    fotos: [
      'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80'
    ],
    telefone_whatsapp: '34955554444',
    verificado: false,
    user_id: 'usr-admin',
    created_at: '2026-06-20T16:20:00Z'
  }
];

export const CATEGORIES_LIST = [
  { value: 'truck', label: 'Truck' },
  { value: 'carreta', label: 'Carreta' },
  { value: 'bitruck', label: 'Bitruck' },
  { value: 'implemento', label: 'Implemento' }
];

export const BRANDS_LIST = ['Scania', 'Volvo', 'Mercedes-Benz', 'MAN', 'DAF', 'Iveco', 'Volkswagen', 'Ford'];

export const STATES_LIST = ['SP', 'PR', 'SC', 'RS', 'MG', 'RJ', 'GO', 'BA', 'MS', 'MT'];

export interface EXPO_FILE {
  path: string;
  name: string;
  category: string;
  content: string;
}

export const EXPO_FILES_MOCK: EXPO_FILE[] = [
  {
    path: 'lib/supabase.ts',
    name: 'supabase.ts',
    category: 'Infra/Client',
    content: `import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://tvkqoeyhsynvehrpvtmx.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2a3FvZXloc3ludmVocnB2dG14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4Mzg2MzEsImV4cCI6MjA5NDQxNDYzMX0.mwAr-XUkAvmTumeu5JLAVwR0V4AsrSDpAIxsoYWdOtk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});`
  },
  {
    path: 'lib/store.ts',
    name: 'store.ts',
    category: 'Gerenciamento de Estado (Zustand)',
    content: `import { create } from 'zustand';

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  cidade?: string;
  estado?: string;
  foto_url?: string;
}

export interface SearchFilters {
  categoria: string;
  marca: string;
  estado: string;
  precoMin: string;
  precoMax: string;
  busca: string;
}

interface AppState {
  user: UserProfile | null;
  session: any | null;
  setSession: (session: any, userProfile: UserProfile | null) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  logout: () => void;
  favorites: string[];
  toggleFavorite: (anuncioId: string) => void;
  isFavorite: (anuncioId: string) => boolean;
  filters: SearchFilters;
  setFilters: (filters: Partial<SearchFilters>) => void;
  resetFilters: () => void;
  expoPushToken: string | null;
  setExpoPushToken: (token: string | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  session: null,
  favorites: [],
  expoPushToken: null,
  filters: { categoria: '', marca: '', estado: '', precoMin: '', precoMax: '', busca: '' },

  setSession: (session, userProfile) => set({ session, user: userProfile }),
  updateProfile: (profile) => set((state) => ({ user: state.user ? { ...state.user, ...profile } : null })),
  logout: () => set({ session: null, user: null }),
  toggleFavorite: (anuncioId) => set((state) => {
    const isFav = state.favorites.includes(anuncioId);
    return { favorites: isFav ? state.favorites.filter(id => id !== anuncioId) : [...state.favorites, anuncioId] };
  }),
  isFavorite: (anuncioId) => get().favorites.includes(anuncioId),
  setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  resetFilters: () => set({ filters: { categoria: '', marca: '', estado: '', precoMin: '', precoMax: '', busca: '' } }),
  setExpoPushToken: (token) => set({ expoPushToken: token }),
}));`
  },
  {
    path: 'lib/queries.ts',
    name: 'queries.ts',
    category: 'Cache e Fetching (React Query)',
    content: `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';

export interface Anuncio {
  id: string;
  titulo: string;
  descricao: string;
  preco: number;
  marca: string;
  modelo: string;
  ano: number;
  km: number;
  cor: string;
  motor: string;
  cambio: string;
  categoria: string;
  estado: string;
  cidade: string;
  status: 'pending' | 'approved' | 'expired';
  fotos: string[];
  telefone_whatsapp: string;
  user_id: string;
  created_at: string;
  verificado?: boolean;
}

export function useAnuncios(filters: any) {
  return useQuery<Anuncio[]>({
    queryKey: ['anuncios', filters],
    queryFn: async () => {
      let query = supabase.from('anuncios').select('*').eq('status', 'approved');
      if (filters.categoria) query = query.eq('categoria', filters.categoria);
      if (filters.marca) query = query.ilike('marca', filters.marca);
      if (filters.estado) query = query.eq('estado', filters.estado);
      const { data, error } = await query;
      if (error) throw error;
      return data as Anuncio[];
    }
  });
}`
  },
  {
    path: 'app/(tabs)/index.tsx',
    name: 'index.tsx (Feed)',
    category: 'Telas (Tab Feed)',
    content: `import React, { useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAnuncios } from '../../lib/queries';
import { useAppStore } from '../../lib/store';
import { AnuncioCard } from '../../components/AnuncioCard';
import { FiltrosBusca } from '../../components/FiltrosBusca';

export default function FeedScreen() {
  const router = useRouter();
  const { filters } = useAppStore();
  const { data: anuncios, isLoading, refetch } = useAnuncios(filters);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View className="flex-grow bg-slate-50">
      <FiltrosBusca />
      <FlatList
        data={anuncios}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AnuncioCard anuncio={item} onPress={() => router.push(\`/anuncio/\${item.id}\`)} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      />
    </View>
  );
}`
  },
  {
    path: 'components/BotaoWhatsApp.tsx',
    name: 'BotaoWhatsApp.tsx',
    category: 'Componentes Compartilhados',
    content: `import React from 'react';
import { TouchableOpacity, Text, Linking, Platform, Alert } from 'react-native';
import { MessageSquare } from 'lucide-react-native';

export const BotaoWhatsApp = ({ telefone, modeloVeiculo, onPressWebhook }) => {
  const handlePress = async () => {
    if (onPressWebhook) onPressWebhook();
    const numeroLimpo = telefone.replace(/\\D/g, '');
    const mensagem = encodeURIComponent(\`Olá! Vi seu anúncio no Caminhões à Venda e tenho interesse no \${modeloVeiculo}.\`);
    const url = \`https://wa.me/55\${numeroLimpo}?text=\${mensagem}\`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp.');
    }
  };

  return (
    <TouchableOpacity onPress={handlePress} className="bg-emerald-600 py-4 px-6 rounded-xl flex-row items-center justify-center space-x-2">
      <MessageSquare size={20} color="#ffffff" fill="#ffffff" />
      <Text className="text-white font-black">Falar no WhatsApp</Text>
    </TouchableOpacity>
  );
};`
  }
];
