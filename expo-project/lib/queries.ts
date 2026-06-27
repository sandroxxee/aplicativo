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

      // Se houver dados no Supabase, retorna eles
      if (data && data.length > 0) {
        return data as Anuncio[];
      }

      // FALLBACK: Se o Supabase estiver vazio ou der erro, busca direto na API do Site
      try {
        const response = await fetch('https://www.caminhoesavenda.com/api/anuncios');
        const siteData = await response.json();
        if (siteData && siteData.trucks) {
          return siteData.trucks.map((t: any) => ({
            id: t.id,
            titulo: t.titulo || `${t.marca} ${t.modelo}`,
            descricao: t.descricao || 'Anúncio do site oficial.',
            preco: t.preco || 0,
            marca: t.marca,
            modelo: t.modelo,
            ano: t.ano_modelo || 2020,
            km: t.quilometragem || 0,
            cor: t.cor || 'Branco',
            motor: t.motor || '',
            cambio: t.cambio || '',
            categoria: t.carroceria?.toLowerCase().includes('carreta') ? 'carreta' : 'truck',
            estado: t.estado,
            cidade: t.cidade,
            status: 'approved',
            fotos: t.truck_images?.map((img: any) => img.image_url) || [],
            telefone_whatsapp: t.whatsapp || '',
            user_id: 'site',
            created_at: t.created_at || new Date().toISOString(),
            updated_at: t.created_at || new Date().toISOString(),
          }));
        }
      } catch (e) {
        console.error('Erro no fallback do site:', e);
      }

      if (error) throw error;
      return [];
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
