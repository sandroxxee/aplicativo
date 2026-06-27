import { create } from 'zustand';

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
  orderBy?: string;
}

interface AppState {
  // Estado de Autenticação
  user: UserProfile | null;
  session: any | null;
  setSession: (session: any, userProfile: UserProfile | null) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  logout: () => void;

  // Favoritos (IDs dos Anúncios)
  favorites: string[];
  toggleFavorite: (anuncioId: string) => void;
  isFavorite: (anuncioId: string) => boolean;

  // Filtros de busca ativos no feed
  filters: SearchFilters;
  setFilters: (filters: Partial<SearchFilters>) => void;
  resetFilters: () => void;

  // Token de Push Notifications
  expoPushToken: string | null;
  setExpoPushToken: (token: string | null) => void;
}

const initialFilters: SearchFilters = {
  categoria: '',
  marca: '',
  estado: '',
  precoMin: '',
  precoMax: '',
  busca: '',
  orderBy: 'recentes',
};

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  session: null,
  favorites: [],
  expoPushToken: null,
  filters: initialFilters,

  setSession: (session, userProfile) => set({ session, user: userProfile }),
  
  updateProfile: (profile) => set((state) => ({
    user: state.user ? { ...state.user, ...profile } : null
  })),

  logout: () => set({ session: null, user: null }),

  toggleFavorite: (anuncioId) => set((state) => {
    const isFav = state.favorites.includes(anuncioId);
    return {
      favorites: isFav
        ? state.favorites.filter(id => id !== anuncioId)
        : [...state.favorites, anuncioId]
    };
  }),

  isFavorite: (anuncioId) => {
    return get().favorites.includes(anuncioId);
  },

  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),

  resetFilters: () => set({ filters: initialFilters }),

  setExpoPushToken: (token) => set({ expoPushToken: token }),
}));
