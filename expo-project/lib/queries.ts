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
  categoria: string; // veículos: caminhao, cavalo_mecanico, van, pickup | implementos: carreta, graneleira, cacamba, bau, bitrem | peças: pneus, rodas, motores, cabines, lonas, pecas_reposicao | serviços: oficina, guincho, autopecas | vagas, fretes
  estado: string;
  cidade: string;
  status: 'pending' | 'approved' | 'expired' | 'rejected';
  fotos: string[];
  telefone_whatsapp: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  verificado?: boolean;
  
  // Propriedades opcionais para Peças, Serviços e Vagas
  condicao?: 'novo' | 'usado'; 
  compatibilidade?: string;
  requisitos?: string;
  denuncias?: number;
}

// Hook para buscar anúncios com filtros, busca textual e ordenação ordenada
export function useAnuncios(filters: {
  categoria?: string;
  marca?: string;
  estado?: string;
  precoMin?: string;
  precoMax?: string;
  busca?: string;
  orderBy?: string; // preco_asc, preco_desc, km_asc, recentes
}) {
  return useQuery<Anuncio[]>({
    queryKey: ['anuncios', filters],
    queryFn: async () => {
      let query = supabase
        .from('anuncios')
        .select('*')
        .eq('status', 'approved');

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

      // Força anúncios em Destaque no topo primeiro
      query = query.order('destaque', { ascending: false });

      // Configuração de Ordenação secundária
      if (filters.orderBy === 'preco_asc') {
        query = query.order('preco', { ascending: true });
      } else if (filters.orderBy === 'preco_desc') {
        query = query.order('preco', { ascending: false });
      } else if (filters.orderBy === 'km_asc') {
        query = query.order('km', { ascending: true });
      } else {
        query = query.order('created_at', { ascending: false });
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
            categoria: t.carroceria?.toLowerCase().includes('carreta') ? 'carreta' : 'caminhao',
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

// Hook para criar um anúncio com detecção de anúncios duplicados
export function useCriarAnuncio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (novoAnuncio: Omit<Anuncio, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
      // 1. Checa duplicidade do mesmo usuário para o mesmo caminhão/peça
      const { data: existentes, error: checkError } = await supabase
        .from('anuncios')
        .select('id')
        .eq('user_id', novoAnuncio.user_id)
        .eq('marca', novoAnuncio.marca)
        .eq('modelo', novoAnuncio.modelo)
        .eq('ano', novoAnuncio.ano)
        .eq('preco', novoAnuncio.preco)
        .in('status', ['approved', 'pending']);

      if (checkError) throw checkError;

      if (existentes && existentes.length > 0) {
        throw new Error('DUPLICATE_AD');
      }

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

// Hook para buscar anúncios pendentes para moderação (exclusivo para Admins)
export function useAnunciosPendentes() {
  return useQuery<Anuncio[]>({
    queryKey: ['anuncios-pendentes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anuncios')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Anuncio[];
    },
  });
}

// Hook para o Administrador aprovar ou rejeitar anúncios pendentes
export function useModerarAnuncio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => {
      const { data, error } = await supabase
        .from('anuncios')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Anuncio;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anuncios'] });
      queryClient.invalidateQueries({ queryKey: ['anuncios-pendentes'] });
    },
  });
}

// Hook para denunciar anúncio suspeito (se atingir 3 denúncias, vai para revisão automática)
export function useReportarAnuncio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, motivo }: { id: string; motivo: string }) => {
      const { data: anuncio, error: fetchError } = await supabase
        .from('anuncios')
        .select('denuncias')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const count = (anuncio?.denuncias || 0) + 1;
      const novoStatus = count >= 3 ? 'pending' : 'approved'; // Volta para pendente se tiver muitas denúncias

      const { data, error } = await supabase
        .from('anuncios')
        .update({ 
          denuncias: count,
          status: novoStatus
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data, autoModerated: count >= 3 };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anuncios'] });
      queryClient.invalidateQueries({ queryKey: ['anuncio'] });
    },
  });
}

// ============================================================
// SISTEMA DE ASSINATURAS / PLANOS DE LOJISTAS
// ============================================================

export interface Plan {
  id: string;
  nome: string;
  slug: string;
  limite_anuncios: number;
  preco_mensal: number;
  destaque_incluso: boolean;
  descricao: string;
}

export interface UserPlanLimit {
  user_id: string;
  plan_slug: string;
  plan_nome: string;
  limite_anuncios: number;
  preco_mensal: number;
  destaque_incluso: boolean;
  subscription_status: string;
  expires_at: string;
  is_active: boolean;
}

// Hook para buscar todos os planos disponíveis
export function usePlans() {
  return useQuery<Plan[]>({
    queryKey: ['plans'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('preco_mensal', { ascending: true });

      if (error) throw error;
      return data as Plan[];
    },
    staleTime: 1000 * 60 * 30, // Cache de 30 minutos (planos mudam raramente)
  });
}

// Hook para buscar a assinatura ativa do usuário logado
export function useUserSubscription(userId?: string) {
  return useQuery<UserPlanLimit | null>({
    queryKey: ['user-subscription', userId],
    queryFn: async () => {
      if (!userId) return null;

      const { data, error } = await supabase
        .from('user_plan_limits')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.log('Assinatura não encontrada, usando plano grátis:', error.message);
        return null;
      }

      return data as UserPlanLimit | null;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // Cache de 5 minutos
  });
}

// Função auxiliar que calcula o limite de anúncios do usuário
export function getAdLimit(subscription: UserPlanLimit | null | undefined): number {
  if (!subscription) return 1; // Plano grátis padrão
  if (!subscription.is_active) return 1; // Assinatura expirada
  return subscription.limite_anuncios;
}

// Função auxiliar que verifica se o destaque está incluso no plano
export function hasDestaqueIncluso(subscription: UserPlanLimit | null | undefined): boolean {
  if (!subscription) return false;
  if (!subscription.is_active) return false;
  return subscription.destaque_incluso;
}
