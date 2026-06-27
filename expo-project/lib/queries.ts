import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
  categoria: string; // truck, carreta, bitruck, implemento
  estado: string;
  cidade: string;
  status: 'pending' | 'approved' | 'expired';
  fotos: string[];
  telefone_whatsapp: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  verificado?: boolean;
}

// Hook para buscar anúncios com filtros e busca textuale
export function useAnuncios(filters: {
  categoria?: string;
  marca?: string;
  estado?: string;
  precoMin?: string;
  precoMax?: string;
  busca?: string;
}) {
  return useQuery<Anuncio[]>({
    queryKey: ['anuncios', filters],
    queryFn: async () => {
      let query = supabase
        .from('anuncios')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (filters.categoria) {
        query = query.eq('categoria', filters.categoria);
      }
      if (filters.marca) {
        query = query.ilike('marca', filters.marca);
      }
      if (filters.estado) {
        query = query.eq('estado', filters.estado);
      }
      if (filters.precoMin) {
        query = query.gte('preco', parseFloat(filters.precoMin));
      }
      if (filters.precoMax) {
        query = query.lte('preco', parseFloat(filters.precoMax));
      }
      if (filters.busca) {
        query = query.or(`titulo.ilike.%${filters.busca}%,modelo.ilike.%${filters.busca}%,marca.ilike.%${filters.busca}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Anuncio[];
    },
    staleTime: 1000 * 60 * 5, // Cache por 5 minutos
  });
}

// Hook para buscar um anúncio específico
export function useAnuncio(id: string) {
  return useQuery<Anuncio>({
    queryKey: ['anuncio', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anuncios')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Anuncio;
    },
    enabled: !!id,
  });
}

// Hook para buscar anúncios do próprio usuário logado
export function useMeusAnuncios(userId?: string) {
  return useQuery<Anuncio[]>({
    queryKey: ['meus-anuncios', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('anuncios')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Anuncio[];
    },
    enabled: !!userId,
  });
}

// Hook para criar um anúncio
export function useCriarAnuncio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (novoAnuncio: Omit<Anuncio, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
      const { data, error } = await supabase
        .from('anuncios')
        .insert([{ ...novoAnuncio, status: 'pending' }])
        .select()
        .single();

      if (error) throw error;
      return data as Anuncio;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anuncios'] });
    },
  });
}
