import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import { motion, AnimatePresence } from 'motion/react';
import {
  Truck,
  Heart,
  Share2,
  MessageSquare,
  PlusCircle,
  Bell,
  User,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Gauge,
  Eye,
  Edit3,
  Phone,
  MapPin,
  Sparkles,
  RefreshCw,
  FileCode,
  Database,
  Send,
  Check,
  CheckCircle,
  Clock,
  AlertTriangle,
  Trash2,
  Camera,
  Save,
  Lock,
  Mail,
  ShieldAlert,
  Download,
  Copy,
  Mic,
  MicOff,
  Wifi,
  WifiOff,
  Map,
  Terminal,
  Settings,
  Globe,
  BarChart3,
  TrendingUp,
  Zap,
  Share2,
  Megaphone
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  INITIAL_TRUCKS,
  CATEGORIES_LIST,
  BRANDS_LIST,
  STATES_LIST,
  EXPO_FILES_MOCK,
  Truck as TruckType
} from './data';

export default function App() {
  // --- ESTADO GLOBAL SIMULADO ---
  const [trucks, setTrucks] = useState<TruckType[]>(INITIAL_TRUCKS);
  const [favorites, setFavorites] = useState<string[]>(['tr-1', 'tr-4']);
  const [currentScreen, setCurrentScreen] = useState<'feed' | 'details' | 'favorites' | 'announce' | 'notifications' | 'account' | 'login' | 'cadastro' | 'recuperar'>('feed');
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);
  
  // Perfil de Usuário Logado (ou null se deslogado)
  const [user, setUser] = useState<{ id: string; nome: string; email: string; telefone: string; cidade: string; estado: string; foto_url: string } | null>({
    id: 'usr-admin',
    nome: 'Geraldo Transportes',
    email: 'geraldo.estrada@gmail.com',
    telefone: '11995551212',
    cidade: 'Londrina',
    estado: 'PR',
    foto_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  });

  // Filtros Ativos na busca do Simulador
  const [filters, setFilters] = useState({
    categoria: '',
    marca: '',
    estado: '',
    precoMin: '',
    precoMax: '',
    busca: ''
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // --- BUSCA INTELIGENTE GEMINI ---
  const [isGeminiSearching, setIsGeminiSearching] = useState(false);
  const [geminiResult, setGeminiResult] = useState<{
    explanation: string;
    matchedIds: string[];
    parsedFilters: {
      marca?: string | null;
      maxPreco?: number | null;
      minAno?: number | null;
      maxKm?: number | null;
      estado?: string | null;
    };
  } | null>(null);

  const handleGeminiSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsGeminiSearching(true);
    setGeminiResult(null);
    addDeviceLog('info', `Iniciando busca inteligente para o pedido: "${searchQuery}"`, 'Gemini');

    try {
      const response = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: searchQuery,
          trucks: trucks
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao processar busca inteligente.');
      }

      const data = await response.json();
      setGeminiResult(data);
      addDeviceLog('success', `Busca interpretada: "${data.explanation}" (Encontrou ${data.matchedIds.length} caminhões)`, 'Gemini');
      triggerPushToast('Busca Inteligente Ativa! ✨', `Interpretado: ${data.explanation}`);
    } catch (error: any) {
      console.error('Erro na busca inteligente:', error);
      addDeviceLog('error', `Falha na busca inteligente: ${error.message}`, 'Gemini');
      triggerPushToast('Erro na Busca Inteligente ⚠️', error.message || 'Não foi possível processar a busca com IA.');
    } finally {
      setIsGeminiSearching(false);
    }
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Seu navegador não suporta reconhecimento de voz.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Erro no reconhecimento de voz:", event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      const cleanText = text.endsWith('.') ? text.slice(0, -1) : text;
      setSearchQuery(cleanText);
      setFilters(prev => ({ ...prev, busca: cleanText }));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceSearch = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const toggleVoiceSearch = () => {
    if (isListening) {
      stopVoiceSearch();
    } else {
      startVoiceSearch();
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Notificações Recebidas na tela do celular
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      type: 'whatsapp_click',
      title: 'Novo contato recebido!',
      body: 'Um caminhoneiro clicou em "Falar no WhatsApp" no seu anúncio do Volvo FH 540.',
      date: 'Hoje, 10:15',
      read: false
    },
    {
      id: '2',
      type: 'approved',
      title: 'Anúncio Aprovado!',
      body: 'Seu anúncio do Scania R 450 foi verificado e já está disponível para milhares de compradores.',
      date: 'Ontem, 16:30',
      read: true
    },
    {
      id: '3',
      type: 'expire_warning',
      title: 'Seu anúncio vai expirar',
      body: 'O anúncio da Caçamba Basculante Randon expira em 3 dias. Renove para continuar no topo.',
      date: '23 de Jun, 09:00',
      read: true
    }
  ]);

  // Toast Push flutuante simulado na tela do celular
  const [activePushToast, setActivePushToast] = useState<{ title: string; body: string } | null>(null);

  // --- ESTADO DO FORMULÁRIO DE ANÚNCIO ---
  const [formCategoria, setFormCategoria] = useState<'truck' | 'carreta' | 'bitruck' | 'implemento'>('truck');
  const [formMarca, setFormMarca] = useState('Scania');
  const [formModelo, setFormModelo] = useState('');
  const [formAno, setFormAno] = useState('');
  const [formKm, setFormKm] = useState('');
  const [formPreco, setFormPreco] = useState('');
  const [formCor, setFormCor] = useState('');
  const [formMotor, setFormMotor] = useState('');
  const [formCambio, setFormCambio] = useState('');
  const [formEstado, setFormEstado] = useState('SP');
  const [formCidade, setFormCidade] = useState('');
  const [formDescricao, setFormDescricao] = useState('');
  const [formTelefone, setFormTelefone] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
  ]);

  // --- ESTADO DO CHAT DO WHATSAPP SIMULADO ---
  const [showWhatsAppChat, setShowWhatsAppChat] = useState(false);
  const [chatTruck, setChatTruck] = useState<TruckType | null>(null);
  const [whatsappChatHistories, setWhatsappChatHistories] = useState<Record<number, { sender: 'buyer' | 'seller'; text: string; time: string }[]>>(() => {
    try {
      const saved = localStorage.getItem('whatsapp_chat_histories');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });
  const [whatsappMessages, setWhatsappMessages] = useState<{ sender: 'buyer' | 'seller'; text: string; time: string }[]>([]);
  const [newWhatsappMsg, setNewWhatsappMsg] = useState('');

  useEffect(() => {
    localStorage.setItem('whatsapp_chat_histories', JSON.stringify(whatsappChatHistories));
  }, [whatsappChatHistories]);

  // --- ESTADO DO PAINEL DO DESENVOLVEDOR ---
  const [simulatorTheme, setSimulatorTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('simulator_theme') as 'light' | 'dark') || 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    localStorage.setItem('simulator_theme', simulatorTheme);
  }, [simulatorTheme]);

  const [devTab, setDevTab] = useState<'arquivos' | 'database' | 'push' | 'logs' | 'config_expo' | 'network' | 'guia' | 'supabase_metrics' | 'ai_assistant' | 'marketing'>('marketing');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [hideDevPanel, setHideDevPanel] = useState(false);

  // --- ESTADOS DO GERADOR DE MARKETING E COPY ---
  const [marketingSelectedTruckId, setMarketingSelectedTruckId] = useState<string>('');
  const [marketingTone, setMarketingTone] = useState<string>('Persuasivo comercial com gatilhos de urgência');
  const [marketingGeneratedCopy, setMarketingGeneratedCopy] = useState<string>('');
  const [isMarketingCopyLoading, setIsMarketingCopyLoading] = useState<boolean>(false);
  const [marketingBannerLayout, setMarketingBannerLayout] = useState<'instagram' | 'stories'>('instagram');

  useEffect(() => {
    if (trucks.length > 0 && !marketingSelectedTruckId) {
      setMarketingSelectedTruckId(trucks[0].id);
    }
  }, [trucks]);

  const handleGenerateMarketingCopy = async () => {
    const targetTruck = trucks.find(t => t.id === marketingSelectedTruckId);
    if (!targetTruck) return;

    setIsMarketingCopyLoading(true);
    setMarketingGeneratedCopy('');
    addDeviceLog('info', `Marketing: Solicitando copy de vendas via IA para: ${targetTruck.marca} ${targetTruck.modelo}`, 'Gemini AI');

    try {
      const response = await fetch('/api/gemini/marketing-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          truck: targetTruck,
          tone: marketingTone
        })
      });

      if (!response.ok) {
        throw new Error('Falha ao gerar copy de vendas.');
      }

      const data = await response.json();
      setMarketingGeneratedCopy(data.copy);
      addDeviceLog('success', 'Marketing: Copy persuasiva gerada pelo Gemini com sucesso!', 'Gemini AI');
      triggerPushToast('Copy Criada! ✨', `Texto gerado para ${targetTruck.marca} ${targetTruck.modelo}`);
    } catch (error: any) {
      console.error(error);
      addDeviceLog('error', `Falha ao gerar copy de marketing: ${error.message}`, 'Gemini AI');
      triggerPushToast('Erro ao Gerar Copy ⚠️', 'Não foi possível completar a requisição ao Gemini.');
    } finally {
      setIsMarketingCopyLoading(false);
    }
  };

  // --- FUNÇÃO PARA PUXAR ANÚNCIOS DO SITE REAL ---
  const fetchAdsFromSite = async () => {
    setRefreshing(true);
    addDeviceLog('info', 'Carregando anúncios reais de caminhoesavenda.com...', 'API Fallback');
    try {
      const useProxy = typeof window !== 'undefined' && 
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      const url = useProxy 
        ? '/api-proxy/api/anuncios' 
        : 'https://www.caminhoesavenda.com/api/anuncios';
      const response = await fetch(url);
      const data = await response.json();

      if (data && data.trucks) {
        const mappedTrucks: TruckType[] = data.trucks.map((t: any) => ({
          id: t.id,
          titulo: t.titulo || `${t.marca} ${t.modelo}`,
          descricao: t.descricao || 'Anúncio vindo do site oficial.',
          preco: t.preco || 0,
          marca: t.marca,
          modelo: t.modelo,
          ano: t.ano_modelo || t.ano_fabricacao || 2020,
          km: t.quilometragem || 0,
          cor: t.cor || 'Não informada',
          motor: t.motor || 'Padrão',
          cambio: t.cambio || 'Padrão',
          categoria: (() => {
            const c = (t.carroceria || '').toLowerCase();
            if (c.includes('carreta')) return 'carreta';
            if (c.includes('bitruck')) return 'bitruck';
            if (c.includes('implemento') || c.includes('caçamba') || c.includes('baú') || c.includes('grade') || c.includes('chassis')) return 'implemento';
            return 'truck';
          })(),
          estado: t.estado,
          cidade: t.cidade,
          status: 'approved',
          fotos: t.truck_images?.map((img: any) => img.image_url) || [],
          telefone_whatsapp: t.whatsapp || '',
          verificado: t.destaque || false,
          user_id: 'site-import',
          created_at: t.created_at || new Date().toISOString()
        }));

        setTrucks(mappedTrucks);
        addDeviceLog('success', `Carregamento concluído: ${mappedTrucks.length} anúncios reais carregados da API do site.`, 'API Fallback');
        triggerPushToast('Site Sincronizado! 🌐', `${mappedTrucks.length} anúncios importados do site.`);
      }
    } catch (err: any) {
      console.error('Erro ao buscar do site:', err);
      addDeviceLog('error', `Falha ao importar do site: ${err.message}`, 'API Fallback');
      triggerPushToast('Erro no Site ❌', 'Não foi possível ler os anúncios de caminhoesavenda.com');
    } finally {
      setRefreshing(false);
    }
  };

  const fetchTrucks = async () => {
    setRefreshing(true);
    addDeviceLog('info', 'Sincronizando banco de dados Supabase remoto...', 'Supabase DB');
    try {
      const { data, error } = await supabase
        .from('anuncios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro Supabase:', error);
        addDeviceLog('warning', `Erro Supabase (tabela remota inexistente ou vazia): ${error.message}. Tentando carregar anúncios reais da API do site...`, 'Supabase DB');
        await fetchAdsFromSite(); // Tenta o site como fallback
        return;
      }

      if (data && data.length > 0) {
        setTrucks(data);
        addDeviceLog('success', `Sincronização concluída: ${data.length} anúncios reais carregados do Supabase.`, 'Supabase DB');
        triggerPushToast('Dados Sincronizados ✅', `${data.length} anúncios carregados.`);
      } else {
        addDeviceLog('info', 'Banco Supabase vazio. Carregando dados da API do site...', 'Supabase DB');
        await fetchAdsFromSite();
      }
    } catch (err: any) {
      addDeviceLog('error', `Erro Supabase: ${err.message}. Carregando fallback da API do site...`, 'Supabase DB');
      await fetchAdsFromSite();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, []);




  // --- ESTADOS DO ASSISTENTE DE IA DO DESENVOLVEDOR ---
  const [devAiPrompt, setDevAiPrompt] = useState('');
  const [devAiResponse, setDevAiResponse] = useState('');
  const [isDevAiLoading, setIsDevAiLoading] = useState(false);
  const [devAiHistory, setDevAiHistory] = useState<{ role: 'user' | 'assistant'; content: string; timestamp: string }[]>([]);

  // --- MÉTRICAS DO SUPABASE EM TEMPO REAL ---
  const [supabaseMetrics, setSupabaseMetrics] = useState<{
    whatsappClicks: number;
    newAdsCount: number;
    pageViews: number;
    leadsGenerated: number;
    dailyHistory: { date: string; novosAnuncios: number; cliquesWhats: number; visualizacoes: number }[];
  }>(() => {
    try {
      const saved = localStorage.getItem('supabase_simulated_metrics');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    
    return {
      whatsappClicks: 324,
      newAdsCount: 15,
      pageViews: 1489,
      leadsGenerated: 89,
      dailyHistory: [
        { date: '21/06', novosAnuncios: 2, cliquesWhats: 45, visualizacoes: 220 },
        { date: '22/06', novosAnuncios: 3, cliquesWhats: 58, visualizacoes: 290 },
        { date: '23/06', novosAnuncios: 1, cliquesWhats: 38, visualizacoes: 180 },
        { date: '24/06', novosAnuncios: 4, cliquesWhats: 72, visualizacoes: 350 },
        { date: '25/06', novosAnuncios: 2, cliquesWhats: 61, visualizacoes: 310 },
        { date: '26/06', novosAnuncios: 3, cliquesWhats: 80, visualizacoes: 400 },
        { date: '27/06', novosAnuncios: 5, cliquesWhats: 95, visualizacoes: 480 }
      ]
    };
  });

  useEffect(() => {
    localStorage.setItem('supabase_simulated_metrics', JSON.stringify(supabaseMetrics));
  }, [supabaseMetrics]);

  const trackSupabaseMetric = (type: 'whatsapp_click' | 'new_ad' | 'page_view') => {
    setSupabaseMetrics(prev => {
      const updatedHistory = prev.dailyHistory.map((item, index) => {
        if (index === prev.dailyHistory.length - 1) {
          return {
            ...item,
            cliquesWhats: type === 'whatsapp_click' ? item.cliquesWhats + 1 : item.cliquesWhats,
            novosAnuncios: type === 'new_ad' ? item.novosAnuncios + 1 : item.novosAnuncios,
            visualizacoes: type === 'page_view' ? item.visualizacoes + 1 : item.visualizacoes
          };
        }
        return item;
      });

      return {
        whatsappClicks: type === 'whatsapp_click' ? prev.whatsappClicks + 1 : prev.whatsappClicks,
        newAdsCount: type === 'new_ad' ? prev.newAdsCount + 1 : prev.newAdsCount,
        pageViews: type === 'page_view' ? prev.pageViews + 1 : prev.pageViews,
        leadsGenerated: type === 'whatsapp_click' ? prev.leadsGenerated + 1 : prev.leadsGenerated,
        dailyHistory: updatedHistory
      };
    });
  };

  // Simula tráfego em tempo real do Supabase Realtime CDC (Change Data Capture)
  useEffect(() => {
    const interval = setInterval(() => {
      // 60% de chance de registrar uma nova visualização de página simulada
      if (Math.random() > 0.4) {
        trackSupabaseMetric('page_view');
        addDeviceLog('info', 'Supabase Realtime: Novo PAGE_VIEW registrado na tabela public.clicks_analytics', 'Supabase');
      }
      
      // 15% de chance de um clique simulado no whatsapp
      if (Math.random() > 0.85) {
        trackSupabaseMetric('whatsapp_click');
        addDeviceLog('success', 'Supabase Realtime: Novo LEAD no WhatsApp cadastrado na tabela public.leads_whatsapp', 'Supabase');
      }
    }, 8000); // a cada 8 segundos

    return () => clearInterval(interval);
  }, []);

  // --- ESTADOS DO SIMULADOR DE REDE E GPS ---
  const [networkSpeed, setNetworkSpeed] = useState<'wifi' | 'slow_4g' | 'offline'>('wifi');
  const [gpsLocation, setGpsLocation] = useState<'all' | 'sp' | 'pr' | 'mg' | 'sc'>('all');

  // --- ESTADOS DE CONFIGURAÇÃO INTERATIVA DO EXPO (app.json) ---
  const [expoAppName, setExpoAppName] = useState('Caminhões à Venda');
  const [expoAppVersion, setExpoAppVersion] = useState('1.0.0');
  const [expoAppSlug, setExpoAppSlug] = useState('caminhoes-a-venda');
  const [expoPackageName, setExpoPackageName] = useState('com.caminhoes.venda');
  const [expoBundleId, setExpoBundleId] = useState('com.caminhoes.venda');
  const [expoPrimaryColor, setExpoPrimaryColor] = useState('#2563eb');

  // --- EDITOR DE CÓDIGO DO EXPO JSON COM VALIDAÇÃO ---
  const [isEditingJson, setIsEditingJson] = useState(false);
  const [editedJsonText, setEditedJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const generateExpoJson = () => {
    return JSON.stringify({
      expo: {
        name: expoAppName,
        slug: expoAppSlug,
        version: expoAppVersion,
        orientation: "portrait",
        icon: "./assets/icon.png",
        userInterfaceStyle: "light",
        splash: {
          image: "./assets/splash.png",
          resizeMode: "contain",
          backgroundColor: "#ffffff"
        },
        ios: {
          supportsTablet: true,
          bundleIdentifier: expoBundleId
        },
        android: {
          adaptiveIcon: {
            foregroundImage: "./assets/adaptive-icon.png",
            backgroundColor: "#ffffff"
          },
          package: expoPackageName
        },
        web: {
          favicon: "./assets/favicon.png"
        },
        plugins: [
          "expo-router",
          [
            "expo-notifications",
            {
              icon: "./assets/notification-icon.png",
              color: expoPrimaryColor
            }
          ]
        ]
      }
    }, null, 2);
  };

  const highlightSql = (sqlStr: string) => {
    if (!sqlStr) return "";
    let html = sqlStr
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
      
    const keywords = [
      'CREATE', 'OR', 'REPLACE', 'FUNCTION', 'RETURNS', 'trigger', 'AS', 'BEGIN', 'IF', 'THEN', 'PERFORM', 'END', 'RETURN', 'NEW', 'OLD', 'LANGUAGE', 'plpgsql', 'SECURITY', 'DEFINER', 'TRIGGER', 'AFTER', 'UPDATE', 'OF', 'ON', 'FOR', 'EACH', 'ROW', 'EXECUTE', 'DECLARE', 'SELECT', 'INTO', 'FROM', 'WHERE', 'IS', 'NOT', 'NULL', 'DROP', 'EXISTS', 'WHEN', 'record'
    ];
    
    keywords.forEach(kw => {
      const regex = new RegExp(`\\b${kw}\\b`, 'g');
      html = html.replace(regex, `<span class="text-sky-400 font-bold">${kw}</span>`);
    });

    html = html.replace(/('[^']*')/g, '<span class="text-emerald-400 font-medium">$1</span>');
    html = html.replace(/(--.*)/g, '<span class="text-slate-500 italic">$1</span>');
    
    return html;
  };

  const generateSqlTriggerCode = () => {
    return `-- 1. Função PL/pgSQL que consome a API do Expo Push Notifications
CREATE OR REPLACE FUNCTION public.notify_ad_approval()
RETURNS trigger AS $$
DECLARE
  profile_record record;
BEGIN
  -- Buscar o perfil do proprietário do anúncio para pegar seu push_token
  SELECT push_token INTO profile_record
  FROM public.profiles
  WHERE id = NEW.user_id;

  -- Se o usuário tiver um token válido, envia a notificação via HTTP POST
  IF profile_record.push_token IS NOT NULL THEN
    PERFORM net.http_post(
      'https://exp.host/--/api/v2/push/send',
      jsonb_build_object(
        'to', profile_record.push_token,
        'title', '${dbTriggerTitle.replace(/'/g, "''")}',
        'body', replace(replace('${dbTriggerBody.replace(/'/g, "''")}', '{modelo}', NEW.modelo), '{marca}', NEW.marca),
        'sound', 'default',
        'data', jsonb_build_object(
          'adId', NEW.id,
          'screen', 'details'
        )
      )::text,
      'application/json'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Gatilho disparado no Supabase quando status muda de 'pending' para 'approved'
DROP TRIGGER IF EXISTS tg_on_anuncio_approved ON public.anuncios;
CREATE TRIGGER tg_on_anuncio_approved
  AFTER UPDATE OF status ON public.anuncios
  FOR EACH ROW
  WHEN (OLD.status = 'pending' AND NEW.status = 'approved')
  EXECUTE FUNCTION public.notify_ad_approval();`;
  };

  const highlightJson = (jsonStr: string) => {
    if (!jsonStr) return "";
    let html = jsonStr
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
      
    return html.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
      let cls = 'text-amber-500 font-bold'; // default string
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'text-sky-400 font-black'; // key
        } else {
          cls = 'text-emerald-400 font-semibold'; // string value
        }
      } else if (/true|false/.test(match)) {
        cls = 'text-purple-400 font-bold'; // boolean
      } else if (/null/.test(match)) {
        cls = 'text-pink-400 font-bold'; // null
      } else {
        cls = 'text-amber-400 font-mono'; // number
      }
      return `<span class="${cls}">${match}</span>`;
    });
  };

  const handleJsonTextChange = (text: string) => {
    setEditedJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setJsonError(null);
      // Sincronizar de volta com o formulário caso as chaves existam e sejam válidas
      if (parsed && parsed.expo) {
        if (typeof parsed.expo.name === 'string') setExpoAppName(parsed.expo.name);
        if (typeof parsed.expo.slug === 'string') setExpoAppSlug(parsed.expo.slug);
        if (typeof parsed.expo.version === 'string') setExpoAppVersion(parsed.expo.version);
        if (parsed.expo.ios && typeof parsed.expo.ios.bundleIdentifier === 'string') {
          setExpoBundleId(parsed.expo.ios.bundleIdentifier);
        }
        if (parsed.expo.android && typeof parsed.expo.android.package === 'string') {
          setExpoPackageName(parsed.expo.android.package);
        }
        if (parsed.expo.plugins && Array.isArray(parsed.expo.plugins)) {
          const notifPlugin = parsed.expo.plugins.find((p: any) => Array.isArray(p) && p[0] === 'expo-notifications');
          if (notifPlugin && notifPlugin[1] && typeof notifPlugin[1].color === 'string') {
            setExpoPrimaryColor(notifPlugin[1].color);
          }
        }
      }
    } catch (err: any) {
      setJsonError(err.message || 'JSON inválido');
    }
  };

  // --- CONFIGURAÇÃO DO GATILHO (TRIGGER) DO SUPABASE ---
  const [isDbTriggerEnabled, setIsDbTriggerEnabled] = useState(true);
  const [dbTriggerTitle, setDbTriggerTitle] = useState('Anúncio Aprovado! 🚚');
  const [dbTriggerBody, setDbTriggerBody] = useState('Seu anúncio do {modelo} foi aprovado e já está público na plataforma.');
  const [triggerExecutions, setTriggerExecutions] = useState<{ id: string; time: string; adId: string; model: string; title: string; body: string; status: 'disparado' | 'falhou' }[]>([]);

  // --- LOGS DO SISTEMA EM TEMPO REAL ---
  const [deviceLogs, setDeviceLogs] = useState<{ id: string; time: string; type: 'log' | 'success' | 'warning' | 'error' | 'info'; message: string; category: string }[]>(() => {
    const now = Date.now();
    return [
      { id: '1', time: new Date(now - 5000).toLocaleTimeString(), type: 'log', message: 'Metro Bundler iniciado com sucesso no endereço http://localhost:8081', category: 'Metro' },
      { id: '2', time: new Date(now - 4000).toLocaleTimeString(), type: 'log', message: 'EAS Update: Canal de updates ativo para o ambiente [production]', category: 'EAS Update' },
      { id: '3', time: new Date(now - 3000).toLocaleTimeString(), type: 'success', message: 'Supabase Database: Conexão WebSocket estabelecida no canal public.*', category: 'Supabase' },
      { id: '4', time: new Date(now - 2000).toLocaleTimeString(), type: 'success', message: 'Expo Push Notifications: Canal de transmissão registrado e pronto', category: 'Expo Push' },
      { id: '5', time: new Date(now - 1000).toLocaleTimeString(), type: 'log', message: 'Simulador Mobile: Tela montada e pronta para o desenvolvedor', category: 'Simulator' }
    ];
  });

  const addDeviceLog = (type: 'log' | 'success' | 'warning' | 'error' | 'info', message: string, category: string) => {
    const newLog = {
      id: Math.random().toString(),
      time: new Date().toLocaleTimeString(),
      type,
      message,
      category
    };
    setDeviceLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50 logs for performance
  };

  // --- LOGS AUTOMÁTICOS DE INTERAÇÕES E ESTADOS ---
  useEffect(() => {
    addDeviceLog('log', `Navegação do App: Tela alterada para [${currentScreen.toUpperCase()}]`, 'Router');
  }, [currentScreen]);

  useEffect(() => {
    if (user) {
      addDeviceLog('success', `Usuário logado: ${user.nome} (${user.email})`, 'Auth');
    } else {
      addDeviceLog('warning', `Usuário deslogado do aplicativo`, 'Auth');
    }
  }, [user]);

  useEffect(() => {
    addDeviceLog('info', `Simulador de Rede: Velocidade definida como [${networkSpeed.toUpperCase()}]`, 'Network');
  }, [networkSpeed]);

  useEffect(() => {
    addDeviceLog('info', `Simulador de GPS: Localização ativa definida como [${gpsLocation.toUpperCase()}]`, 'GPS');
  }, [gpsLocation]);

  useEffect(() => {
    addDeviceLog('log', `Tema do Simulador: Alterado para [${simulatorTheme.toUpperCase()}]`, 'Theme');
  }, [simulatorTheme]);

  // --- ESTADOS DO FORMULÁRIO DE PUSH MANUAIS ---
  const [manualPushTitle, setManualPushTitle] = useState('Alerta de Venda!');
  const [manualPushBody, setManualPushBody] = useState('Alguém demonstrou interesse no seu Scania.');

  // --- GERADOR DE LISTING COM "AI" (MOCK GEMINI) ---
  const [generatingAI, setGeneratingAI] = useState(false);

  // --- AUTENTICAÇÃO SIMULADA ---
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [cadastroNome, setCadastroNome] = useState('');
  const [cadastroEmail, setCadastroEmail] = useState('');
  const [cadastroTelefone, setCadastroTelefone] = useState('');
  const [cadastroSenha, setCadastroSenha] = useState('');

  // Carrosel de imagens na tela de Detalhes
  const [activeDetailPhotoIdx, setActiveDetailPhotoIdx] = useState(0);

  // Sincronizar telefone do form quando o usuário muda
  useEffect(() => {
    if (user) {
      setFormTelefone(user.telefone);
    }
  }, [user]);

  // --- FUNÇÕES DE INTERAÇÃO ---
  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const truck = trucks.find(t => t.id === id);
    const isRemoving = favorites.includes(id);
    if (truck) {
      addDeviceLog(
        isRemoving ? 'warning' : 'success',
        isRemoving ? `Removido dos favoritos: ${truck.marca} ${truck.modelo}` : `Adicionado aos favoritos: ${truck.marca} ${truck.modelo}`,
        'Favoritos'
      );
    }
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  const handleShareTruck = (truck: TruckType, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    addDeviceLog('info', `Simulação de compartilhamento: link copiado para ${truck.marca} ${truck.modelo}`, 'Share');
    const message = `Olhe este caminhão no Caminhões à Venda: ${truck.marca} ${truck.modelo} ${truck.ano} por R$ ${truck.preco.toLocaleString('pt-BR')}. Acesse: caminhoesavenda.com/anuncio/${truck.id}`;
    navigator.clipboard.writeText(message);
    triggerPushToast(
      'Link Copiado!',
      'O link do anúncio foi copiado para a sua área de transferência.'
    );
  };

  const handlePublishTruck = () => {
    if (networkSpeed === 'offline') {
      triggerPushToast(
        'EAS Sync Ativo! 🔄',
        'Seu dispositivo está offline. O anúncio foi enfileirado localmente e será sincronizado com o Supabase de forma automática.'
      );
      addDeviceLog('success', 'EAS Sync: Novo anúncio enfileirado localmente para sincronização futura', 'Network');
    }

    if (!user) {
      setCurrentScreen('login');
      return;
    }

    if (!formModelo || !formAno || !formPreco || !formCidade || !formTelefone) {
      alert('Por favor, preencha todos os campos obrigatórios (*).');
      return;
    }

    const newTruck: TruckType = {
      id: `tr-custom-${Date.now()}`,
      titulo: `${formMarca} ${formModelo} ${formAno}`,
      descricao: formDescricao || 'Excelente oportunidade para quem busca rentabilidade e durabilidade na estrada.',
      preco: parseFloat(formPreco) || 350000,
      marca: formMarca,
      modelo: formModelo,
      ano: parseInt(formAno) || 2020,
      km: parseInt(formKm) || 0,
      cor: formCor || 'Branco',
      motor: formMotor || 'Padrão de Fábrica',
      cambio: formCambio || 'Automático',
      categoria: formFormatoCategoria(formCategoria),
      estado: formEstado,
      cidade: formCidade,
      status: 'pending', // Esperando aprovação do admin
      fotos: uploadedPhotos,
      telefone_whatsapp: formTelefone,
      verificado: false,
      user_id: user.id,
      created_at: new Date().toISOString()
    };

    setTrucks(prev => [newTruck, ...prev]);
    
    // Adiciona notificação de envio
    const newNotif = {
      id: `notif-${Date.now()}`,
      type: 'approved' as const,
      title: 'Anúncio em Análise ⏳',
      body: `Seu anúncio do ${newTruck.marca} ${newTruck.modelo} foi enviado e está aguardando aprovação.`,
      date: 'Agora mesmo',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Disparar push alert
    triggerPushToast(
      'Anúncio Enviado!',
      'Seu anúncio foi salvo como Rascunho/Pendente e está na fila para aprovação.'
    );

    // Reset formulário
    setFormModelo('');
    setFormAno('');
    setFormKm('');
    setFormPreco('');
    setFormCor('');
    setFormMotor('');
    setFormCambio('');
    setFormCidade('');
    setFormDescricao('');
    
    // Ir para Minha Conta para ver o anúncio pendente
    setCurrentScreen('account');
  };

  const formFormatoCategoria = (cat: string): 'truck' | 'carreta' | 'bitruck' | 'implemento' => {
    if (cat === 'carreta' || cat === 'bitruck' || cat === 'implemento') {
      return cat;
    }
    return 'truck';
  };

  // Simular clique no WhatsApp abrindo um chat interno interativo
  const handleOpenWhatsAppChat = (truck: TruckType) => {
    trackSupabaseMetric('whatsapp_click');
    addDeviceLog('info', `WhatsApp: Iniciado chat simulado com vendedor do ${truck.marca} ${truck.modelo}`, 'WhatsApp');
    setChatTruck(truck);
    setNewWhatsappMsg('');
    
    let existingMessages = whatsappChatHistories[truck.id];
    if (!existingMessages || existingMessages.length === 0) {
      existingMessages = [
        {
          sender: 'buyer',
          text: `Olá! Vi seu anúncio no Caminhões à Venda e tenho interesse no ${truck.marca} ${truck.modelo}.`,
          time: 'Agora'
        }
      ];
      setWhatsappChatHistories(prev => ({
        ...prev,
        [truck.id]: existingMessages
      }));
    }
    
    setWhatsappMessages(existingMessages);
    setShowWhatsAppChat(true);

    // Envia uma notificação push para o dono do anúncio avisando sobre o clique!
    const sellerNotif = {
      id: `notif-${Date.now()}`,
      type: 'whatsapp_click' as const,
      title: 'Interesse no WhatsApp 💬',
      body: `Alguém abriu o link do seu WhatsApp para perguntar sobre o ${truck.modelo}.`,
      date: 'Agora',
      read: false
    };
    setNotifications(prev => [sellerNotif, ...prev]);

    // Se o usuário logado for o dono, ele vê a notificação push estourando no topo do celular!
    if (user && truck.user_id === user.id) {
      triggerPushToast(
        'Alerta de Venda!',
        `Um cliente clicou para falar com você no WhatsApp sobre o ${truck.modelo}.`
      );
    }
  };

  const handleSendWhatsappMessage = () => {
    if (!newWhatsappMsg.trim() || !chatTruck) return;

    if (networkSpeed === 'offline') {
      triggerPushToast(
        'Mensagem Enfileirada! 🔄',
        'O dispositivo está temporariamente offline. A mensagem foi salva no cache local e será entregue automaticamente.'
      );
      addDeviceLog('success', 'WhatsApp: Mensagem salva no cache local do dispositivo para envio automático', 'Network');
    }

    addDeviceLog('log', `WhatsApp: Mensagem enviada para o vendedor do ${chatTruck.modelo}: "${newWhatsappMsg}"`, 'WhatsApp');
    const userMsg = { sender: 'buyer' as const, text: newWhatsappMsg, time: 'Agora' };
    const updated = [
      ...whatsappMessages,
      userMsg
    ];
    setWhatsappMessages(updated);
    setWhatsappChatHistories(prev => ({
      ...prev,
      [chatTruck.id]: updated
    }));
    setNewWhatsappMsg('');

    // Responder automaticamente em 2 segundos de forma amigável
    setTimeout(() => {
      addDeviceLog('success', `WhatsApp: Resposta automática recebida do vendedor do ${chatTruck.modelo}`, 'WhatsApp');
      const sellerMsg = {
        sender: 'seller' as const,
        text: `Olá, parceiro da estrada! Tudo ótimo. O ${chatTruck.marca} ${chatTruck.modelo} está sim disponível. Ele está revisado e com documentação em dia. O que gostaria de saber mais sobre ele?`,
        time: 'Agora'
      };
      setWhatsappMessages(prev => {
        const next = [...prev, sellerMsg];
        setWhatsappChatHistories(histories => ({
          ...histories,
          [chatTruck.id]: next
        }));
        return next;
      });
    }, 1500);
  };

  // Disparar uma notificação push visual simulada
  const triggerPushToast = (title: string, body: string) => {
    setActivePushToast({ title, body });
    // Remove em 4 segundos
    setTimeout(() => {
      setActivePushToast(null);
    }, 4500);
  };

  const handleManualPushNotification = () => {
    if (!manualPushTitle.trim() || !manualPushBody.trim()) return;
    
    // Adicionar à lista de notificações
    const newNotif = {
      id: `notif-manual-${Date.now()}`,
      type: 'approved' as const,
      title: manualPushTitle,
      body: manualPushBody,
      date: 'Agora',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Disparar push visual no topo do telefone
    triggerPushToast(manualPushTitle, manualPushBody);
  };

  const handleDevAiSubmit = async (customPrompt?: string) => {
    const promptToSend = customPrompt || devAiPrompt;
    if (!promptToSend.trim()) return;

    setIsDevAiLoading(true);
    const userMsg = {
      role: 'user' as const,
      content: promptToSend,
      timestamp: new Date().toLocaleTimeString()
    };
    setDevAiHistory(prev => [...prev, userMsg]);
    if (!customPrompt) setDevAiPrompt('');

    try {
      const response = await fetch('/api/gemini/dev-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: promptToSend,
          logs: deviceLogs.slice(0, 25), // Enviar logs recentes para contexto
          currentConfig: {
            name: expoAppName,
            slug: expoAppSlug,
            version: expoAppVersion,
            package: expoPackageName,
            bundleId: expoBundleId,
            primaryColor: expoPrimaryColor
          }
        })
      });

      if (!response.ok) {
        throw new Error('Falha ao obter resposta do assistente de IA.');
      }

      const data = await response.json();
      const assistantMsg = {
        role: 'assistant' as const,
        content: data.response,
        timestamp: new Date().toLocaleTimeString()
      };
      setDevAiHistory(prev => [...prev, assistantMsg]);
      setDevAiResponse(data.response);
      addDeviceLog('success', 'Assistente de IA do Desenvolvedor respondeu com sucesso!', 'Gemini AI');
    } catch (error: any) {
      console.error(error);
      const errorMsg = {
        role: 'assistant' as const,
        content: `⚠️ Erro ao chamar o assistente de IA: ${error.message || 'Verifique sua conexão e tente novamente.'}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setDevAiHistory(prev => [...prev, errorMsg]);
      addDeviceLog('error', `Falha ao obter resposta do Assistente de IA: ${error.message}`, 'Gemini AI');
    } finally {
      setIsDevAiLoading(false);
    }
  };

  // Carregar/Simular puxar para atualizar (Pull to Refresh)
  const triggerPullToRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      // Simula reordenação ou atualização suave
      triggerPushToast(
        'Feed Atualizado!',
        'A listagem foi atualizada com o banco de dados Supabase em tempo real.'
      );
    }, 1200);
  };

  // --- FILTROS DE TRUCKS NO SIMULADOR ---
  const filteredTrucks = trucks.filter(t => {
    if (t.status !== 'approved') return false; // Apenas aprovados no feed público
    if (gpsLocation !== 'all' && t.estado.toLowerCase() !== gpsLocation) return false;
    
    // Se houver busca inteligente ativa, filtramos pelos IDs selecionados pelo Gemini
    if (geminiResult) {
      return geminiResult.matchedIds.includes(t.id);
    }

    if (filters.categoria && t.categoria !== filters.categoria) return false;
    if (filters.marca && t.marca !== filters.marca) return false;
    if (filters.estado && t.estado !== filters.estado) return false;
    if (filters.precoMin && t.preco < parseFloat(filters.precoMin)) return false;
    if (filters.precoMax && t.preco > parseFloat(filters.precoMax)) return false;
    if (filters.busca) {
      const b = filters.busca.toLowerCase();
      const match = t.marca.toLowerCase().includes(b) ||
                    t.modelo.toLowerCase().includes(b) ||
                    t.titulo.toLowerCase().includes(b) ||
                    t.cidade.toLowerCase().includes(b);
      if (!match) return false;
    }
    return true;
  });

  const handleApplyFilters = () => {
    setFilters(prev => ({ ...prev, busca: searchQuery }));
    setShowFiltersModal(false);
  };

  const handleResetFilters = () => {
    setFilters({
      categoria: '',
      marca: '',
      estado: '',
      precoMin: '',
      precoMax: '',
      busca: ''
    });
    setSearchQuery('');
    setGeminiResult(null);
    setShowFiltersModal(false);
  };

  // --- GERADOR DE LISTING COM IA (SIMULAÇÃO GEMINI) ---
  const handleGenerateAIListing = () => {
    setGeneratingAI(true);
    
    const truckPrompts = [
      {
        marca: 'Scania',
        modelos: ['R 500 V8', 'R 440 Streamline', 'P 310 Bitruck', 'R 540 Super'],
        motores: ['16 Litros V8 500cv', '13 Litros 6 Cilindros 440cv', '9 Litros 5 Cilindros 310cv', '13 Litros Super 540cv'],
        fotos: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80']
      },
      {
        marca: 'Volvo',
        modelos: ['FH 460 Globetrotter', 'VM 270 6x2', 'FH 540 6x4', 'FMX 500 Traçado'],
        motores: ['D13K 460cv', 'D8K 270cv', 'D13C 540cv', 'D13K 500cv'],
        fotos: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80']
      },
      {
        marca: 'Mercedes-Benz',
        modelos: ['Axor 2544 6x2', 'Atego 2426', 'Actros 2651 V8', 'Atego 3030 Bitruck'],
        motores: ['OM 457 LA 439cv', 'OM 926 LA 256cv', 'OM 460 LA 510cv', 'OM 926 LA 299cv'],
        fotos: ['https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80']
      }
    ];

    setTimeout(() => {
      const prompt = truckPrompts[Math.floor(Math.random() * truckPrompts.length)];
      const modelo = prompt.modelos[Math.floor(Math.random() * prompt.modelos.length)];
      const motor = prompt.motores[Math.floor(Math.random() * prompt.motores.length)];
      const ano = Math.floor(Math.random() * (2025 - 2015 + 1)) + 2015;
      const preco = Math.floor(Math.random() * (680000 - 150000 + 1)) + 150000;
      const km = Math.floor(Math.random() * (600000 - 50000 + 1)) + 50000;
      const cidades = ['Londrina', 'Maringá', 'Cascavel', 'Ribeirão Preto', 'Passo Fundo', 'Guarulhos', 'Betim', 'Feira de Santana'];
      const ufs = ['PR', 'SP', 'RS', 'MG', 'BA'];
      const cidade = cidades[Math.floor(Math.random() * cidades.length)];
      const uf = ufs[Math.floor(Math.random() * ufs.length)];

      const aiDesc = `Caminhão ${prompt.marca} ${modelo} ano ${ano} com ${km.toLocaleString('pt-BR')} km originais. Equipado com motor ${motor}. Veículo selado, sem batidas de cabine, calçado de pneus Michelin novos na tração. Único dono, com plano de manutenção preventiva completo em concessionária. Excelente custo-benefício para frotista ou autônomo.`;

      const generated: TruckType = {
        id: `tr-ai-${Date.now()}`,
        titulo: `${prompt.marca} ${modelo} ${ano}`,
        descricao: aiDesc,
        preco,
        marca: prompt.marca,
        modelo,
        ano,
        km,
        cor: ['Branco', 'Vermelho', 'Azul Metálico', 'Prata'][Math.floor(Math.random() * 4)],
        motor,
        cambio: 'Automático Inteligente',
        categoria: 'truck',
        estado: uf,
        cidade,
        status: 'pending', // Fica como pendente para que o usuário possa testar aprovar no painel DB!
        fotos: prompt.fotos,
        telefone_whatsapp: '11995551212',
        verificado: Math.random() > 0.5,
        user_id: 'usr-2',
        created_at: new Date().toISOString()
      };

      setTrucks(prev => [generated, ...prev]);
      setGeneratingAI(false);

      // Adiciona notificação de aprovação pendente
      const newNotif = {
        id: `notif-ai-${Date.now()}`,
        type: 'approved' as const,
        title: '🤖 Nova sugestão de anúncio IA',
        body: `Um anúncio de ${generated.marca} ${generated.modelo} foi gerado e salvo como pendente no Supabase DB.`,
        date: 'Agora',
        read: false
      };
      setNotifications(prev => [newNotif, ...prev]);

      triggerPushToast(
        '🤖 Anúncio IA Gerado!',
        `Um anúncio pendente do ${generated.modelo} foi cadastrado no seu banco Supabase.`
      );
    }, 1500);
  };

  const handleApproveTruck = (id: string) => {
    setTrucks(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
    
    const target = trucks.find(t => t.id === id);
    if (target) {
      trackSupabaseMetric('new_ad');
      
      // Se o gatilho automático do Supabase estiver ativado, processa-o
      if (isDbTriggerEnabled) {
        const bodyWithModel = dbTriggerBody.replace(/{modelo}/g, target.modelo).replace(/{marca}/g, target.marca);
        const titleWithModel = dbTriggerTitle.replace(/{modelo}/g, target.modelo).replace(/{marca}/g, target.marca);
        
        // Registrar execução do trigger
        const execId = `trg-exec-${Date.now()}`;
        setTriggerExecutions(prev => [
          {
            id: execId,
            time: new Date().toLocaleTimeString(),
            adId: target.id,
            model: target.modelo,
            title: titleWithModel,
            body: bodyWithModel,
            status: 'disparado'
          },
          ...prev
        ]);

        addDeviceLog(
          'success',
          `Database Trigger [tg_on_anuncio_approved] disparado p/ id=${target.id} (${target.modelo})`,
          'Supabase Trigger'
        );

        addDeviceLog(
          'info',
          `Trigger efetuou requisição POST para a API do Expo Push Notifications com sucesso`,
          'Expo Push'
        );

        // Adiciona à central de notificações do celular
        const triggerNotif = {
          id: `notif-trg-${Date.now()}`,
          type: 'approved' as const,
          title: titleWithModel,
          body: bodyWithModel,
          date: 'Agora',
          read: false
        };
        setNotifications(prev => [triggerNotif, ...prev]);

        // Mostra o Push no topo do celular
        triggerPushToast(titleWithModel, bodyWithModel);
      } else {
        // Envio normal sem o trigger do banco
        addDeviceLog(
          'warning',
          `Anúncio ${target.id} aprovado. Gatilho tg_on_anuncio_approved está inativo, então nenhuma notificação automática foi disparada.`,
          'Supabase'
        );

        triggerPushToast(
          'Anúncio Aprovado! ✅',
          `O caminhão ${target.marca} ${target.modelo} foi aprovado e agora está público no Feed.`
        );

        const approveNotif = {
          id: `notif-app-${Date.now()}`,
          type: 'approved' as const,
          title: 'Anúncio Publicado! ✅',
          body: `Seu anúncio do ${target.modelo} foi aprovado e já está público na plataforma.`,
          date: 'Agora',
          read: false
        };
        setNotifications(prev => [approveNotif, ...prev]);
      }
    }
  };

  const handleDeleteTruck = (id: string) => {
    setTrucks(prev => prev.filter(t => t.id !== id));
    triggerPushToast(
      'Anúncio Excluído 🗑️',
      'O anúncio foi removido permanentemente do banco Supabase.'
    );
  };

  const handleResetDatabase = () => {
    setTrucks(INITIAL_TRUCKS);
    setFavorites(['tr-1', 'tr-4']);
    triggerPushToast(
      'Banco de Dados Resetado',
      'Os dados do Supabase voltaram para a semente inicial padrão.'
    );
  };

  // --- COPIAR CÓDIGO ---
  const handleCopyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // --- SIMULAR LOGIN / CADASTRO ---
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginSenha) {
      alert('Insira e-mail e senha.');
      return;
    }
    // Sucesso imediato
    setUser({
      id: 'usr-admin',
      nome: 'Geraldo Transportes',
      email: loginEmail,
      telefone: '11995551212',
      cidade: 'Londrina',
      estado: 'PR',
      foto_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    });
    setFormTelefone('11995551212');
    triggerPushToast('Autenticado! 🔑', 'Sessão iniciada via Supabase Auth.');
    setCurrentScreen('feed');
  };

  const handleCadastroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cadastroNome || !cadastroEmail || !cadastroTelefone || !cadastroSenha) {
      alert('Preencha todos os campos.');
      return;
    }
    setUser({
      id: `usr-${Date.now()}`,
      nome: cadastroNome,
      email: cadastroEmail,
      telefone: cadastroTelefone,
      cidade: 'São Paulo',
      estado: 'SP',
      foto_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    });
    setFormTelefone(cadastroTelefone);
    triggerPushToast('Cadastro Criado! 🎉', 'Sua conta foi criada e autenticada.');
    setCurrentScreen('feed');
  };

  const handleLogOut = () => {
    setUser(null);
    setFavorites([]);
    triggerPushToast('Sessão Encerrada 🔒', 'Você deslogou do Supabase Auth.');
    setCurrentScreen('feed');
  };

  // --- CORES DA CATEGORIA ---
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'truck': return 'bg-blue-600 text-white';
      case 'carreta': return 'bg-purple-600 text-white';
      case 'bitruck': return 'bg-indigo-600 text-white';
      case 'implemento': return 'bg-amber-600 text-white';
      default: return 'bg-slate-600 text-white';
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col">
      <style>{`
        /* Smooth transitions inside simulator when changing theme */
        .simulator-transition, .simulator-transition * {
          transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
          transition-duration: 200ms;
        }

        .simulator-dark {
          background-color: #0f172a !important; /* bg-slate-900 */
          color: #f1f5f9 !important; /* text-slate-100 */
        }

        .simulator-dark .bg-slate-50,
        .simulator-dark .bg-slate-100,
        .simulator-dark .bg-slate-50\\/50,
        .simulator-dark .bg-slate-100\\/50 {
          background-color: #0f172a !important; /* bg-slate-900 */
        }

        .simulator-dark .bg-white {
          background-color: #1e293b !important; /* bg-slate-800 */
        }

        .simulator-dark .bg-blue-50 {
          background-color: rgba(59, 130, 246, 0.1) !important;
        }

        .simulator-dark .bg-emerald-50 {
          background-color: rgba(16, 185, 129, 0.1) !important;
        }

        .simulator-dark .bg-red-50 {
          background-color: rgba(239, 68, 68, 0.1) !important;
        }

        .simulator-dark .text-slate-800,
        .simulator-dark .text-slate-900,
        .simulator-dark .text-slate-700 {
          color: #f1f5f9 !important; /* text-slate-100 */
        }

        .simulator-dark .text-slate-600,
        .simulator-dark .text-slate-500,
        .simulator-dark .text-slate-400 {
          color: #94a3b8 !important; /* text-slate-400 */
        }

        .simulator-dark .border-slate-100,
        .simulator-dark .border-slate-200,
        .simulator-dark .border-slate-300 {
          border-color: #334155 !important; /* border-slate-700 */
        }

        .simulator-dark input,
        .simulator-dark select,
        .simulator-dark textarea {
          background-color: #1e293b !important;
          color: #f1f5f9 !important;
          border-color: #334155 !important;
        }

        .simulator-dark input::placeholder,
        .simulator-dark textarea::placeholder {
          color: #64748b !important;
        }

        .simulator-dark .shadow-xs,
        .simulator-dark .shadow-sm,
        .simulator-dark .shadow-md {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.25) !important;
        }

        /* Modal and filters compatibility */
        .simulator-dark .bg-white.rounded-t-3xl {
          background-color: #1e293b !important;
          color: #f1f5f9 !important;
        }

        /* Chat container alignment and WhatsApp popup background compatibility */
        .simulator-dark .bg-slate-100.rounded-t-3xl {
          background-color: #0f172a !important;
        }
        .simulator-dark .bg-\\[\\#efeae2\\] {
          background-color: #111827 !important; /* very dark for chat background */
        }
        .simulator-dark .bg-\\[\\#efeae2\\] .bg-white {
          background-color: #1e293b !important;
        }
        .simulator-dark .bg-\\[\\#efeae2\\] .bg-emerald-100 {
          background-color: #064e3b !important; /* dark green for buyer chat in dark mode */
        }

        /* Gentle pulse animation for cards in analysis */
        @keyframes soft-amber-pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.2);
            border-color: rgba(245, 158, 11, 0.35);
          }
          50% {
            box-shadow: 0 0 10px 2px rgba(245, 158, 11, 0.15);
            border-color: rgba(245, 158, 11, 0.75);
          }
        }
        .animate-amber-pulse {
          animation: soft-amber-pulse 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .simulator-dark .animate-amber-pulse {
          background-color: rgba(245, 158, 11, 0.08) !important;
        }
      `}</style>
      {/* HEADER DO PORTAL */}
      <header className="bg-slate-950/95 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0 shadow-xl shrink-0 sticky top-0 z-50">
        <div className="flex items-center space-x-3.5">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-500/10">
            <Truck size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="text-2xl font-black tracking-tight text-white font-display">Caminhões à Venda</span>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 font-black text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-widest">Mobile Dev v1.0</span>
            </div>
            <p className="text-[11px] text-slate-400 font-semibold tracking-wide">Ambiente de Simulação Reativo & Central de Inteligência de Código</p>
          </div>
        </div>

        {/* Módulos do sistema */}
        <div className="flex flex-wrap gap-2.5 items-center">
          <button
            onClick={() => {
              setHideDevPanel(!hideDevPanel);
              addDeviceLog('info', `Painel do desenvolvedor ${!hideDevPanel ? 'OCULTADO' : 'EXIBIDO'} pelo desenvolvedor`, 'System');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-black border transition-all cursor-pointer ${
              hideDevPanel
                ? 'bg-amber-600/15 border-amber-500/30 text-amber-400 hover:bg-amber-600/20'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Settings size={13} className={hideDevPanel ? 'animate-spin' : ''} />
            <span>{hideDevPanel ? 'Mostrar Painel' : 'Ocultar Painel'}</span>
          </button>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Expo SDK 51.0</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-400">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span>Supabase Auth & Storage</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold text-purple-400">
            <span>Zustand + React Query</span>
          </div>
        </div>
      </header>

      {/* PAINEL CENTRAL DIVIDIDO */}
      <main className={`flex-1 flex flex-col lg:flex-row p-4 lg:p-6 gap-6 overflow-hidden ${hideDevPanel ? 'justify-center items-center' : ''}`}>
        
        {/* COLUNA ESQUERDA: SIMULADOR DE SMARTPHONE */}
        <section className={`shrink-0 flex justify-center items-center ${hideDevPanel ? 'w-full' : 'w-full lg:w-[420px]'}`}>
          
          <div className="relative w-[370px] h-[780px] bg-slate-950 rounded-[50px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border-[6px] border-slate-800 flex flex-col overflow-hidden">
            {/* Câmera Traseira / Ilha do Alto-falante no celular */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center space-x-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800"></div>
              <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
            </div>

            {/* Barra de Status Interna do Celular */}
            <div className={`h-6 flex justify-between items-center px-6 text-[10px] font-bold shrink-0 select-none z-40 transition-colors duration-200 ${
              simulatorTheme === 'dark' ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-400'
            }`}>
              <span>13:12</span>
              <div className="flex items-center space-x-1">
                <span>5G</span>
                <div className="w-5 h-2.5 border border-slate-400 rounded-sm p-0.5 flex items-center">
                  <div className="h-full w-4/5 bg-slate-500 rounded-xs"></div>
                </div>
              </div>
            </div>

            {/* TELA INTERATIVA DO CELULAR */}
            <div className={`flex-1 rounded-[34px] overflow-hidden flex flex-col relative transition-colors duration-200 simulator-transition android-device ${
              simulatorTheme === 'dark' ? 'bg-slate-900 text-slate-100 simulator-dark' : 'bg-slate-50 text-slate-800 simulator-light'
            }`}>
              
              {/* STATUS DE CONEXÃO DE REDE SIMULADA */}
              {networkSpeed === 'offline' && (
                <div className="bg-red-600 text-white text-[10px] font-black text-center py-1.5 shrink-0 select-none z-45 flex items-center justify-center space-x-1.5 shadow-md">
                  <WifiOff size={11} />
                  <span>Modo Sem Internet (Dispositivo Offline)</span>
                </div>
              )}
              {networkSpeed === 'slow_4g' && (
                <div className="bg-amber-500 text-slate-950 text-[10px] font-black text-center py-1.5 shrink-0 select-none z-45 flex items-center justify-center space-x-1.5 shadow-md">
                  <Wifi size={11} className="animate-pulse" />
                  <span>Conexão de Estrada Instável (3G/4G Lento)</span>
                </div>
              )}

              {/* TOAST DE NOTIFICAÇÃO PUSH SIMULADO */}
              {activePushToast && (
                <div className="absolute top-2 left-3 right-3 bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-2xl border border-slate-800 z-50 flex items-start space-x-3 animate-bounce">
                  <div className="bg-blue-600 p-2 rounded-xl text-white mt-0.5">
                    <Truck size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black leading-tight text-white">{activePushToast.title}</p>
                    <p className="text-[10px] text-slate-300 font-medium mt-0.5 leading-snug">{activePushToast.body}</p>
                  </div>
                  <button onClick={() => setActivePushToast(null)} className="text-slate-400 hover:text-white p-0.5">
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* POPUP SIMULADO DO CHAT DO WHATSAPP */}
              {showWhatsAppChat && chatTruck && (
                <div className="absolute inset-0 bg-slate-900/65 backdrop-blur-xs z-50 flex flex-col justify-end">
                  <div className="bg-slate-100 rounded-t-3xl h-[85%] flex flex-col text-slate-800 border-t border-slate-200 shadow-2xl">
                    {/* Header do WhatsApp */}
                    <div className="bg-emerald-600 text-white px-4 py-3 flex items-center justify-between shrink-0">
                      <div className="flex items-center space-x-2.5">
                        <button onClick={() => setShowWhatsAppChat(false)} className="p-1 hover:bg-emerald-700 rounded-full">
                          <ArrowLeft size={18} />
                        </button>
                        <div className="w-9 h-9 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                          {chatTruck.marca[0]}
                        </div>
                        <div>
                          <p className="text-sm font-black text-white">{chatTruck.marca} - Vendedor</p>
                          <p className="text-[10px] text-emerald-100 font-medium font-mono">+{chatTruck.telefone_whatsapp}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => {
                            if (window.confirm("Deseja apagar o histórico de conversa com este vendedor?")) {
                              setWhatsappChatHistories(prev => {
                                const next = { ...prev };
                                delete next[chatTruck.id];
                                return next;
                              });
                              setWhatsappMessages([
                                {
                                  sender: 'buyer',
                                  text: `Olá! Vi seu anúncio no Caminhões à Venda e tenho interesse no ${chatTruck.marca} ${chatTruck.modelo}.`,
                                  time: 'Agora'
                                }
                              ]);
                            }
                          }}
                          className="p-1 hover:bg-emerald-700 rounded-full text-emerald-100 hover:text-white transition-colors"
                          title="Limpar Histórico"
                        >
                          <Trash2 size={14} />
                        </button>
                        <span className="text-[10px] font-black bg-emerald-700 text-white px-2 py-0.5 rounded-full uppercase">WhatsApp</span>
                      </div>
                    </div>

                    {/* Mensagens do chat */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#efeae2]">
                      {whatsappMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`max-w-[80%] rounded-2xl p-3 shadow-xs text-xs leading-relaxed ${
                            msg.sender === 'buyer'
                              ? 'bg-emerald-100 self-end ml-auto rounded-tr-none'
                              : 'bg-white self-start mr-auto rounded-tl-none'
                          }`}
                        >
                          <p className="font-medium text-slate-800">{msg.text}</p>
                          <span className="block text-[9px] text-slate-400 text-right mt-1 font-mono">{msg.time}</span>
                        </div>
                      ))}
                    </div>

                    {/* Inputs do Chat */}
                    <div className="p-3 bg-white border-t border-slate-100 flex items-center space-x-2.5 shrink-0">
                      <input
                        type="text"
                        value={newWhatsappMsg}
                        onChange={(e) => setNewWhatsappMsg(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSendWhatsappMessage(); }}
                        placeholder="Escreva uma mensagem..."
                        className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <button
                        onClick={handleSendWhatsappMessage}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-full shadow-md"
                      >
                        <Send size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* MODAL DE FILTROS AVANÇADOS */}
              {showFiltersModal && (
                <div className="absolute inset-0 bg-black/60 z-50 flex flex-col justify-end">
                  <div className="bg-white rounded-t-3xl max-h-[85%] p-5 text-slate-800 flex flex-col">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <span className="text-base font-black text-slate-900">Filtros Avançados</span>
                      <button onClick={() => setShowFiltersModal(false)} className="p-1 hover:bg-slate-100 rounded-full">
                        <X size={18} />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto py-4 space-y-4">
                      {/* Categorias */}
                      <div>
                        <span className="block text-xs font-bold text-slate-600 mb-2">Categoria</span>
                        <div className="flex flex-wrap gap-1.5">
                          {CATEGORIES_LIST.map((cat) => (
                            <button
                              key={cat.value}
                              onClick={() => setFilters(prev => ({ ...prev, categoria: prev.categoria === cat.value ? '' : cat.value }))}
                              className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border ${
                                filters.categoria === cat.value ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Marcas */}
                      <div>
                        <span className="block text-xs font-bold text-slate-600 mb-2">Marca</span>
                        <div className="flex flex-wrap gap-1.5">
                          {BRANDS_LIST.map((brand) => (
                            <button
                              key={brand}
                              onClick={() => setFilters(prev => ({ ...prev, marca: prev.marca === brand ? '' : brand }))}
                              className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border ${
                                filters.marca === brand ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {brand}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Estados */}
                      <div>
                        <span className="block text-xs font-bold text-slate-600 mb-2">Estado</span>
                        <div className="flex flex-wrap gap-1.5">
                          {STATES_LIST.map((uf) => (
                            <button
                              key={uf}
                              onClick={() => setFilters(prev => ({ ...prev, estado: prev.estado === uf ? '' : uf }))}
                              className={`text-[10px] font-bold w-10 h-8 rounded-lg border ${
                                filters.estado === uf ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {uf}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Preço */}
                      <div>
                        <span className="block text-xs font-bold text-slate-600 mb-2">Faixa de Preço (R$)</span>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Mínimo"
                            value={filters.precoMin}
                            onChange={(e) => setFilters(prev => ({ ...prev, precoMin: e.target.value }))}
                            className="w-1/2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <input
                            type="number"
                            placeholder="Máximo"
                            value={filters.precoMax}
                            onChange={(e) => setFilters(prev => ({ ...prev, precoMax: e.target.value }))}
                            className="w-1/2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-100 shrink-0">
                      <button onClick={handleResetFilters} className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50">
                        Limpar Tudo
                      </button>
                      <button onClick={handleApplyFilters} className="w-1/2 py-2.5 rounded-xl bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-600/10 hover:bg-blue-700">
                        Aplicar Filtros
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentScreen + (selectedTruckId ? `-${selectedTruckId}` : '')}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
                  className="flex-1 flex flex-col overflow-hidden relative"
                >
                  {/* TELA DE LOGIN */}
              {currentScreen === 'login' && (
                <div className="flex-1 flex flex-col p-5 overflow-y-auto">
                  <div className="flex items-center space-x-2 mb-6">
                    <button onClick={() => setCurrentScreen('feed')} className="p-1 hover:bg-slate-100 rounded-full">
                      <ArrowLeft size={18} />
                    </button>
                    <span className="text-xs font-bold text-slate-400 font-mono">Voltar</span>
                  </div>

                  <div className="text-center my-4">
                    <span className="text-2xl font-black text-blue-600 block tracking-tight">Caminhões à Venda</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">Supabase Auth</span>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-3 mt-4">
                    <span className="block text-sm font-black text-slate-800">Login</span>
                    
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center space-x-2">
                      <Mail size={16} className="text-slate-400" />
                      <input
                        type="email"
                        placeholder="E-mail"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center space-x-2">
                      <Lock size={16} className="text-slate-400" />
                      <input
                        type="password"
                        placeholder="Senha"
                        required
                        value={loginSenha}
                        onChange={(e) => setLoginSenha(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-xl tracking-wider uppercase transition-colors shadow-sm shadow-blue-600/10 mt-2"
                    >
                      Entrar na Conta
                    </button>
                  </form>

                  <div className="text-center mt-6 space-y-2">
                    <button onClick={() => setCurrentScreen('cadastro')} className="text-xs text-blue-600 font-black">
                      Não tem conta? Cadastre-se grátis
                    </button>
                    <p className="text-[10px] text-slate-400 font-medium">Sua sessão persistirá localmente através de AsyncStorage simulado.</p>
                  </div>
                </div>
              )}

              {/* TELA DE CADASTRO */}
              {currentScreen === 'cadastro' && (
                <div className="flex-1 flex flex-col p-5 overflow-y-auto">
                  <div className="flex items-center space-x-2 mb-4">
                    <button onClick={() => setCurrentScreen('login')} className="p-1 hover:bg-slate-100 rounded-full">
                      <ArrowLeft size={18} />
                    </button>
                    <span className="text-xs font-bold text-slate-400 font-mono">Voltar</span>
                  </div>

                  <span className="text-xl font-black text-slate-800 tracking-tight text-center block mt-2">Criar Nova Conta</span>
                  <p className="text-[10px] text-slate-400 font-medium text-center mt-1">Conecte-se com o maior ecossistema de caminhões do Brasil</p>

                  <form onSubmit={handleCadastroSubmit} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-3 mt-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                      <input
                        type="text"
                        placeholder="Nome Completo"
                        required
                        value={cadastroNome}
                        onChange={(e) => setCadastroNome(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                      <input
                        type="email"
                        placeholder="Endereço de E-mail"
                        required
                        value={cadastroEmail}
                        onChange={(e) => setCadastroEmail(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                      <input
                        type="tel"
                        placeholder="WhatsApp (Ex: 11995551212)"
                        required
                        value={cadastroTelefone}
                        onChange={(e) => setCadastroTelefone(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                      <input
                        type="password"
                        placeholder="Defina uma Senha"
                        required
                        value={cadastroSenha}
                        onChange={(e) => setCadastroSenha(e.target.value)}
                        className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-xl tracking-wider uppercase transition-colors shadow-sm mt-2"
                    >
                      Cadastrar Grátis
                    </button>
                  </form>
                </div>
              )}

              {/* TELA DE FEED (PRINCIPAL) */}
              {currentScreen === 'feed' && (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Header de Identidade do App */}
                  <div className="bg-white pt-4 pb-2 px-4 flex justify-between items-center border-b border-slate-100 shrink-0 select-none">
                    <div>
                      <span className="text-base font-black text-slate-800 block leading-tight">Caminhões à Venda</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 block">Marketplace</span>
                    </div>
                    <button
                      onClick={() => setCurrentScreen('announce')}
                      className="bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 font-black text-[10px] px-2.5 py-1.5 rounded-xl flex items-center space-x-1"
                    >
                      <PlusCircle size={12} />
                      <span>Anunciar</span>
                    </button>
                  </div>

                  {/* Barra de Busca Rápida e Filtros */}
                  <div className="bg-white px-3 pb-2 border-b border-slate-100 shrink-0 select-none">
                    <div className="flex space-x-2 mt-1">
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 flex items-center space-x-2">
                        <Search size={14} className="text-slate-400" />
                        <input
                          type="text"
                          placeholder={isListening ? "Ouvindo... Fale agora" : "Buscar com IA, marca, modelo..."}
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setFilters(prev => ({ ...prev, busca: e.target.value }));
                            if (!e.target.value) {
                              setGeminiResult(null);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleGeminiSearch();
                            }
                          }}
                          className="bg-transparent border-none text-xs w-full focus:outline-none font-medium text-slate-800 placeholder-slate-400"
                        />
                        {searchQuery && (
                          <button onClick={() => { setSearchQuery(''); setFilters(prev => ({ ...prev, busca: '' })); setGeminiResult(null); }}>
                            <X size={12} className="text-slate-400" />
                          </button>
                        )}
                        <button
                          onClick={toggleVoiceSearch}
                          className={`p-1 rounded-full transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                            isListening 
                              ? 'text-red-500 bg-red-100 hover:bg-red-200 scale-110 animate-pulse' 
                              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/50'
                          }`}
                          title={isListening ? "Parar de ouvir" : "Buscar por comando de voz"}
                        >
                          {isListening ? <Mic size={14} className="text-red-600" /> : <MicOff size={14} />}
                        </button>
                      </div>

                      {/* Botão de Busca Inteligente com Gemini */}
                      <button
                        onClick={handleGeminiSearch}
                        disabled={isGeminiSearching || !searchQuery.trim()}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
                          isGeminiSearching
                            ? 'bg-blue-50 border-blue-200 text-blue-600 animate-pulse'
                            : searchQuery.trim()
                              ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/10 hover:bg-blue-700'
                              : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                        title="Fazer busca inteligente com IA (Gemini)"
                      >
                        <Sparkles size={14} className={isGeminiSearching ? 'animate-spin text-blue-500' : ''} />
                      </button>

                      <button
                        onClick={() => setShowFiltersModal(true)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all shrink-0 ${
                          filters.categoria || filters.marca || filters.estado || filters.precoMin || filters.precoMax
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/10'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <SlidersHorizontal size={14} />
                      </button>
                    </div>

                    {/* Categorias horizontais rápidas */}
                    <div className="flex space-x-1.5 mt-2 overflow-x-auto pb-1 scrollbar-none">
                      {CATEGORIES_LIST.map(cat => {
                        const isSelected = filters.categoria === cat.value;
                        return (
                          <button
                            key={cat.value}
                            onClick={() => setFilters(prev => ({ ...prev, categoria: isSelected ? '' : cat.value }))}
                            className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-blue-50 border-blue-200 text-blue-600 font-extrabold'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Listagem de Caminhões */}
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-slate-50 select-none">
                    {/* Banner do Filtro Gemini Ativo */}
                    {geminiResult && (
                      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3 flex items-start justify-between gap-2.5 animate-fadeIn">
                        <div className="flex items-start space-x-2">
                          <div className="bg-blue-600 text-white p-1.5 rounded-lg shrink-0 mt-0.5">
                            <Sparkles size={14} className="animate-pulse" />
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-blue-800 uppercase tracking-wider block">Busca com Inteligência Artificial Ativa</span>
                            <p className="text-[11px] text-blue-700 font-semibold mt-0.5 leading-relaxed">
                              {geminiResult.explanation}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {geminiResult.parsedFilters.marca && (
                                <span className="bg-blue-100/80 text-blue-800 text-[9px] px-2 py-0.5 rounded font-black uppercase">
                                  Marca: {geminiResult.parsedFilters.marca}
                                </span>
                              )}
                              {geminiResult.parsedFilters.maxPreco && (
                                <span className="bg-blue-100/80 text-blue-800 text-[9px] px-2 py-0.5 rounded font-black uppercase">
                                  Preço Máx: R$ {geminiResult.parsedFilters.maxPreco.toLocaleString('pt-BR')}
                                </span>
                              )}
                              {geminiResult.parsedFilters.maxKm !== undefined && geminiResult.parsedFilters.maxKm !== null && (
                                <span className="bg-blue-100/80 text-blue-800 text-[9px] px-2 py-0.5 rounded font-black uppercase">
                                  KM Máx: {geminiResult.parsedFilters.maxKm.toLocaleString('pt-BR')} km
                                </span>
                              )}
                              {geminiResult.parsedFilters.minAno && (
                                <span className="bg-blue-100/80 text-blue-800 text-[9px] px-2 py-0.5 rounded font-black uppercase">
                                  Ano Mín: {geminiResult.parsedFilters.minAno}
                                </span>
                              )}
                              {geminiResult.parsedFilters.estado && (
                                <span className="bg-blue-100/80 text-blue-800 text-[9px] px-2 py-0.5 rounded font-black uppercase">
                                  Estado: {geminiResult.parsedFilters.estado}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setGeminiResult(null);
                            setSearchQuery('');
                            setFilters(prev => ({ ...prev, busca: '' }));
                            addDeviceLog('info', 'Filtro de busca inteligente removido pelo usuário.', 'Gemini');
                          }}
                          className="text-blue-600 hover:text-blue-800 font-black text-[10px] uppercase shrink-0 transition-colors"
                        >
                          Limpar
                        </button>
                      </div>
                    )}

                    {/* Loader de Busca Inteligente */}
                    {isGeminiSearching && (
                      <div className="bg-white border border-slate-100 rounded-2xl p-6 text-center shadow-xs animate-pulse">
                        <div className="flex justify-center mb-3">
                          <div className="bg-blue-600/10 p-3 rounded-full text-blue-600">
                            <Sparkles size={24} className="animate-spin text-blue-500" />
                          </div>
                        </div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Interpretando com Inteligência Artificial</h4>
                        <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                          O Gemini está analisando sua busca para filtrar os melhores caminhões...
                        </p>
                      </div>
                    )}

                    {/* Botão Pull to refresh simulado */}
                    <div className="flex justify-center -mt-1 mb-2.5">
                      <button
                        onClick={triggerPullToRefresh}
                        className="bg-white border border-slate-200 px-3 py-1.5 rounded-full text-[10px] font-bold text-slate-500 hover:text-blue-600 flex items-center space-x-1 shadow-xs"
                      >
                        <RefreshCw size={10} className={refreshing ? 'animate-spin' : ''} />
                        <span>{refreshing ? 'Atualizando...' : 'Pull to Refresh'}</span>
                      </button>
                    </div>

                    {filteredTrucks.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-slate-500 font-bold text-sm">Nenhum veículo encontrado</p>
                        <p className="text-slate-400 font-medium text-xs mt-1">Tente ajustar seus filtros para ver mais.</p>
                        <button onClick={handleResetFilters} className="mt-4 bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-xl">
                          Limpar Filtros
                        </button>
                      </div>
                    ) : (
                      filteredTrucks.map(truck => (
                        <div
                          key={truck.id}
                          onClick={() => { setSelectedTruckId(truck.id); setActiveDetailPhotoIdx(0); setCurrentScreen('details'); }}
                          className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-xs hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <div className="relative h-44 w-full bg-slate-100">
                            <img
                              src={truck.fotos[0]}
                              alt={truck.titulo}
                              className="w-full h-full object-cover"
                            />

                            {truck.verificado && (
                              <span className="absolute top-2.5 left-2.5 bg-blue-600 text-white font-extrabold text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full shadow-sm">
                                Verificado
                              </span>
                            )}

                            <span className={`absolute bottom-2.5 left-2.5 font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md ${getCategoryColor(truck.categoria)}`}>
                              {truck.categoria}
                            </span>

                            {/* Botão Favoritar */}
                            <button
                              onClick={(e) => handleToggleFavorite(truck.id, e)}
                              className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 text-slate-500 hover:text-red-500 transition-all"
                            >
                              <Heart size={14} className={favorites.includes(truck.id) ? 'fill-red-500 text-red-500' : ''} />
                            </button>
                          </div>

                          <div className="p-3.5">
                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider">{truck.marca}</span>
                            <h3 className="text-sm font-extrabold text-slate-800 leading-tight mt-0.5 truncate">{truck.modelo}</h3>
                            
                            <div className="flex items-center space-x-3 text-[10px] text-slate-400 font-bold mt-2 font-mono">
                              <span className="flex items-center"><Calendar size={10} className="mr-1" /> {truck.ano}</span>
                              <span className="flex items-center"><Gauge size={10} className="mr-1" /> {truck.km === 0 ? 'Zero km' : `${truck.km.toLocaleString('pt-BR')} km`}</span>
                              <span className="flex items-center"><MapPin size={10} className="mr-1 text-slate-400" /> {truck.cidade}-{truck.estado}</span>
                            </div>

                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
                              <span className="text-base font-black text-slate-900">R$ {truck.preco.toLocaleString('pt-BR')}</span>
                              <button
                                onClick={(e) => handleShareTruck(truck, e)}
                                className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-blue-600"
                              >
                                <Share2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TELA DE DETALHES DO CAMINHÃO */}
              {currentScreen === 'details' && selectedTruckId && (() => {
                const truck = trucks.find(t => t.id === selectedTruckId);
                if (!truck) return <p className="p-4 text-xs">Erro</p>;
                return (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Header flutuante */}
                    <div className="bg-white pt-4 pb-2 px-4 flex justify-between items-center border-b border-slate-100 shrink-0 select-none">
                      <button
                        onClick={() => setCurrentScreen('feed')}
                        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700"
                      >
                        <ArrowLeft size={16} />
                      </button>
                      <span className="text-xs font-black text-slate-800 truncate px-4">Detalhes do Veículo</span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleToggleFavorite(truck.id)}
                          className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-red-500"
                        >
                          <Heart size={14} className={favorites.includes(truck.id) ? 'fill-red-500 text-red-500' : ''} />
                        </button>
                      </div>
                    </div>

                    {/* Conteúdo rolável */}
                    <div className="flex-1 overflow-y-auto bg-slate-50 pb-20 select-none">
                      {/* Carrossel de fotos Swipable */}
                      <div className="relative h-56 bg-slate-900 group">
                        <img
                          src={truck.fotos[activeDetailPhotoIdx] || truck.fotos[0]}
                          alt={truck.modelo}
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Botões de navegação da foto (Setas Esquerda/Direita) */}
                        {truck.fotos.length > 1 && (
                          <>
                            <button
                              onClick={() => setActiveDetailPhotoIdx(prev => prev === 0 ? truck.fotos.length - 1 : prev - 1)}
                              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors shadow-xs z-20 cursor-pointer"
                            >
                              <ChevronLeft size={18} />
                            </button>
                            <button
                              onClick={() => setActiveDetailPhotoIdx(prev => prev === truck.fotos.length - 1 ? 0 : prev + 1)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors shadow-xs z-20 cursor-pointer"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </>
                        )}
                        
                        {/* Indicadores do slide */}
                        {truck.fotos.length > 1 && (
                          <div className="absolute bottom-3 left-0 right-0 flex justify-center space-x-1">
                            {truck.fotos.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setActiveDetailPhotoIdx(idx)}
                                className={`h-1.5 rounded-full transition-all ${
                                  idx === activeDetailPhotoIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                                }`}
                              />
                            ))}
                          </div>
                        )}

                        <span className="absolute top-2.5 right-2.5 bg-black/60 text-white font-mono text-[10px] px-2 py-0.5 rounded-full">
                          {activeDetailPhotoIdx + 1} / {truck.fotos.length}
                        </span>
                      </div>

                      {/* Informações primárias */}
                      <div className="bg-white p-4 border-b border-slate-100">
                        <span className="text-xs font-black text-blue-600 uppercase tracking-wider block">{truck.marca}</span>
                        <h2 className="text-lg font-black text-slate-800 mt-0.5 leading-tight">{truck.modelo}</h2>
                        
                        <div className="flex items-center space-x-1.5 mt-2 text-xs text-slate-500 font-semibold">
                          <MapPin size={12} className="text-slate-400" />
                          <span>{truck.cidade} - {truck.estado}</span>
                        </div>

                        <div className="text-2xl font-black text-slate-900 mt-3.5">
                          R$ {truck.preco.toLocaleString('pt-BR')}
                        </div>
                      </div>

                      {/* Grade de atributos */}
                      <div className="bg-white border-b border-slate-100 p-4 grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Ano Modelo</span>
                          <span className="text-xs font-black text-slate-800 mt-1 block">{truck.ano}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Quilometragem</span>
                          <span className="text-xs font-black text-slate-800 mt-1 block truncate">
                            {truck.km === 0 ? 'Zero km' : `${truck.km.toLocaleString('pt-BR')} km`}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Categoria</span>
                          <span className="text-xs font-black text-slate-800 mt-1 block capitalize">{truck.categoria}</span>
                        </div>
                      </div>

                      {/* Ficha técnica */}
                      <div className="bg-white p-4 mt-2.5 border-y border-slate-100">
                        <span className="text-xs font-black text-slate-800 border-b border-slate-50 pb-2 block">Ficha Técnica</span>
                        <div className="mt-3 space-y-2">
                          <div className="flex justify-between text-xs py-1 border-b border-slate-50">
                            <span className="text-slate-400 font-bold uppercase">Motor</span>
                            <span className="text-slate-800 font-black">{truck.motor}</span>
                          </div>
                          <div className="flex justify-between text-xs py-1 border-b border-slate-50">
                            <span className="text-slate-400 font-bold uppercase">Câmbio</span>
                            <span className="text-slate-800 font-black">{truck.cambio}</span>
                          </div>
                          <div className="flex justify-between text-xs py-1">
                            <span className="text-slate-400 font-bold uppercase">Cor externa</span>
                            <span className="text-slate-800 font-black">{truck.cor}</span>
                          </div>
                        </div>
                      </div>

                      {/* Descrição */}
                      <div className="bg-white p-4 mt-2.5 border-y border-slate-100">
                        <span className="text-xs font-black text-slate-800 border-b border-slate-50 pb-2 block">Descrição do Anunciante</span>
                        <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-2.5 whitespace-pre-line">
                          {truck.descricao}
                        </p>
                      </div>
                    </div>

                    {/* Rodapé Fixo de Contato */}
                    <div className="absolute bottom-11 left-0 right-0 bg-white p-3 border-t border-slate-200 shadow-md flex items-center justify-between shrink-0">
                      <div>
                        <span className="block text-[8px] font-black text-slate-400 uppercase">Preço à vista</span>
                        <span className="text-sm font-black text-slate-900 leading-none">R$ {truck.preco.toLocaleString('pt-BR')}</span>
                      </div>
                      <button
                        onClick={() => handleOpenWhatsAppChat(truck)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-5 py-3 rounded-xl flex items-center space-x-2 shadow-sm transition-colors"
                      >
                        <MessageSquare size={14} className="fill-white" />
                        <span>Falar no WhatsApp</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* TELA DE FAVORITOS */}
              {currentScreen === 'favorites' && (
                <div className="flex-grow flex flex-col overflow-hidden">
                  <div className="bg-white pt-4 pb-4 px-4 border-b border-slate-100 shrink-0">
                    <span className="text-base font-black text-slate-800">Meus Favoritos</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">Veículos Salvos</span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                    {trucks.filter(t => favorites.includes(t.id)).length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Heart size={24} />
                        </div>
                        <p className="text-slate-500 font-bold text-sm">Nenhum favorito ainda</p>
                        <button onClick={() => setCurrentScreen('feed')} className="mt-4 bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-xl">
                          Explorar Anúncios
                        </button>
                      </div>
                    ) : (
                      trucks.filter(t => favorites.includes(t.id)).map(truck => (
                        <div
                          key={truck.id}
                          onClick={() => { setSelectedTruckId(truck.id); setCurrentScreen('details'); }}
                          className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center shadow-xs cursor-pointer hover:shadow-sm"
                        >
                          <img src={truck.fotos[0]} alt={truck.modelo} className="w-14 h-14 rounded-xl object-cover bg-slate-50 mr-3 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-bold text-blue-600 uppercase tracking-wider block">{truck.marca}</span>
                            <h4 className="text-xs font-black text-slate-800 truncate mt-0.5">{truck.modelo}</h4>
                            <span className="text-xs font-black text-slate-900 mt-1 block">R$ {truck.preco.toLocaleString('pt-BR')}</span>
                          </div>
                          <button
                            onClick={(e) => handleToggleFavorite(truck.id, e)}
                            className="p-2 text-red-500"
                          >
                            <Heart size={14} className="fill-red-500" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TELA DE ANUNCIAR (FORMULÁRIO) */}
              {currentScreen === 'announce' && (
                <div className="flex-grow flex flex-col overflow-hidden">
                  <div className="bg-white pt-4 pb-3 px-4 border-b border-slate-100 shrink-0">
                    <span className="text-base font-black text-slate-800">Publicar Novo Anúncio</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">Expo ImagePicker + Supabase Storage</span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 pb-20 select-none">
                    {/* Upload de fotos widget */}
                    <div className="bg-white p-3.5 rounded-2xl border border-slate-100 space-y-2">
                      <span className="block text-xs font-black text-slate-800">Fotos do Veículo ({uploadedPhotos.length}/10)</span>
                      
                      <div className="flex gap-2 overflow-x-auto py-1">
                        <button
                          onClick={() => {
                            // Simula abrir galeria
                            setUploadedPhotos(prev => [
                              ...prev,
                              'https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80'
                            ]);
                            triggerPushToast('Simulação de Galeria 📸', 'Foto adicionada via Expo ImagePicker.');
                          }}
                          className="w-16 h-16 bg-blue-50/50 border border-dashed border-blue-200 rounded-xl flex flex-col items-center justify-center shrink-0 hover:bg-blue-100/50"
                        >
                          <Camera size={16} className="text-blue-600" />
                          <span className="text-[8px] font-bold text-blue-600 mt-1">Adicionar</span>
                        </button>

                        {uploadedPhotos.map((photo, idx) => (
                          <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                            <img src={photo} alt="Carregada" className="w-full h-full object-cover" />
                            <button
                              onClick={() => setUploadedPhotos(prev => prev.filter((_, i) => i !== idx))}
                              className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full w-4 h-4 flex items-center justify-center hover:bg-red-600"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Dados Básicos */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 space-y-3">
                      <span className="block text-xs font-black text-slate-800 border-b border-slate-50 pb-1.5 uppercase tracking-wide">Ficha Técnica</span>
                      
                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 mb-1.5">Categoria *</span>
                        <div className="flex gap-1.5">
                          {['truck', 'carreta', 'bitruck', 'implemento'].map(cat => (
                            <button
                              key={cat}
                              onClick={() => setFormCategoria(cat as any)}
                              className={`flex-1 text-[9px] font-bold uppercase py-2 rounded-lg border transition-all ${
                                formCategoria === cat
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Marca *</span>
                          <select
                            value={formMarca}
                            onChange={(e) => setFormMarca(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            {BRANDS_LIST.map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Modelo *</span>
                          <input
                            type="text"
                            placeholder="Ex: R 450 Streamline"
                            value={formModelo}
                            onChange={(e) => setFormModelo(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Ano *</span>
                          <input
                            type="number"
                            placeholder="Ex: 2019"
                            value={formAno}
                            onChange={(e) => setFormAno(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Quilometragem (km)</span>
                          <input
                            type="number"
                            placeholder="Ex: 320000"
                            value={formKm}
                            onChange={(e) => setFormKm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 mb-1">Preço (R$) *</span>
                        <input
                          type="number"
                          placeholder="Ex: 450000"
                          value={formPreco}
                          onChange={(e) => setFormPreco(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Localização */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 space-y-3">
                      <span className="block text-xs font-black text-slate-800 border-b border-slate-50 pb-1.5 uppercase tracking-wide">Localização & Contato</span>
                      
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-1">
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Estado *</span>
                          <select
                            value={formEstado}
                            onChange={(e) => setFormEstado(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 outline-none"
                          >
                            {STATES_LIST.map(uf => <option key={uf} value={uf}>{uf}</option>)}
                          </select>
                        </div>
                        <div className="col-span-2">
                          <span className="block text-[10px] font-bold text-slate-500 mb-1">Cidade *</span>
                          <input
                            type="text"
                            placeholder="Ex: Londrina"
                            value={formCidade}
                            onChange={(e) => setFormCidade(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 mb-1">WhatsApp para Vendas *</span>
                        <input
                          type="tel"
                          placeholder="Ex: 11995551212"
                          value={formTelefone}
                          onChange={(e) => setFormTelefone(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Descrição */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-100">
                      <span className="block text-xs font-black text-slate-800 mb-2">Descrição complementar</span>
                      <textarea
                        rows={3}
                        placeholder="Ex: Único dono, com manual de revisões, suspensão a ar..."
                        value={formDescricao}
                        onChange={(e) => setFormDescricao(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      />
                    </div>

                    <button
                      onClick={handlePublishTruck}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3.5 rounded-xl tracking-wider uppercase transition-all shadow-md shadow-blue-600/10"
                    >
                      Publicar Anúncio
                    </button>
                  </div>
                </div>
              )}

              {/* TELA DE NOTIFICAÇÕES */}
              {currentScreen === 'notifications' && (
                <div className="flex-grow flex flex-col overflow-hidden">
                  <div className="bg-white pt-4 pb-4 px-4 border-b border-slate-100 shrink-0">
                    <span className="text-base font-black text-slate-800">Notificações</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">Alertas do Servidor</span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 select-none">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          // Marca como lida
                          setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));
                        }}
                        className={`p-3.5 rounded-2xl border flex items-start space-x-3 transition-colors ${
                          n.read
                            ? 'bg-white border-slate-100'
                            : 'bg-blue-500/5 border-blue-100 shadow-xs'
                        }`}
                      >
                        <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                          n.type === 'whatsapp_click' ? 'bg-emerald-50 text-emerald-600' :
                          n.type === 'approved' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {n.type === 'whatsapp_click' ? <MessageSquare size={14} /> :
                           n.type === 'approved' ? <CheckCircle size={14} /> : <Clock size={14} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-black text-slate-800 leading-tight flex justify-between items-center`}>
                            <span>{n.title}</span>
                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-1">{n.body}</p>
                          <span className="block text-[8px] text-slate-400 font-bold mt-2 font-mono">{n.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TELA DE CONTA (PERFIL E MEUS ANÚNCIOS) */}
              {currentScreen === 'account' && (
                <div className="flex-grow flex flex-col overflow-hidden">
                  <div className="bg-white pt-4 pb-4 px-4 border-b border-slate-100 shrink-0">
                    <span className="text-base font-black text-slate-800">Minha Conta</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">Gerenciar Cadastro</span>
                  </div>

                  <div className="flex-1 overflow-y-auto bg-slate-50 select-none pb-20">
                    {user ? (
                      <div className="p-4 space-y-4">
                        {/* Perfil card */}
                        <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-xs">
                          <img src={user.foto_url} alt={user.nome} className="w-16 h-16 rounded-full border-2 border-blue-100 mx-auto bg-slate-100" />
                          <h3 className="text-sm font-black text-slate-800 mt-2">{user.nome}</h3>
                          <span className="text-[10px] text-slate-400 font-bold font-mono">{user.email}</span>

                          <div className="flex justify-center gap-2 mt-3 text-[10px] text-slate-500 font-bold">
                            <span className="bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <Phone size={10} /> {user.telefone}
                            </span>
                            <span className="bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <MapPin size={10} /> {user.cidade}-{user.estado}
                            </span>
                          </div>
                        </div>

                        {/* Meus anúncios publicados */}
                        <div className="space-y-3">
                          <span className="block text-xs font-black text-slate-800 px-1">Meus Veículos Cadastrados</span>

                          {trucks.filter(t => t.user_id === user.id).length === 0 ? (
                            <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center text-xs text-slate-400 font-medium">
                              Você ainda não anunciou nenhum caminhão.
                              <button onClick={() => setCurrentScreen('announce')} className="mt-3 block bg-blue-600/10 text-blue-600 font-bold text-[10px] py-1.5 px-3 rounded-lg mx-auto">
                                Começar a Vender
                              </button>
                            </div>
                          ) : (
                            trucks.filter(t => t.user_id === user.id).map(truck => (
                              <div
                                key={truck.id}
                                className={`p-3 rounded-2xl border flex items-center justify-between shadow-xs transition-all duration-300 ${
                                  truck.status === 'pending'
                                    ? 'bg-amber-500/[0.04] border-amber-300/80 shadow-md animate-amber-pulse'
                                    : 'bg-white border-slate-100'
                                }`}
                              >
                                <div className="flex items-center space-x-3 min-w-0">
                                  <img src={truck.fotos[0]} alt={truck.modelo} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                                  <div className="min-w-0">
                                    <span className="text-[9px] font-bold text-blue-600 uppercase block">{truck.marca}</span>
                                    <h4 className="text-xs font-black text-slate-800 truncate leading-snug">{truck.modelo}</h4>
                                    <span className="text-xs font-black text-slate-900 block mt-0.5">R$ {truck.preco.toLocaleString('pt-BR')}</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  {truck.status === 'approved' && (
                                    <span className="bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center space-x-1">
                                      <CheckCircle size={8} /> <span>Ativo</span>
                                    </span>
                                  )}
                                  {truck.status === 'pending' && (
                                    <span className="bg-amber-100 border border-amber-200 text-amber-800 font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center space-x-1">
                                      <Clock size={8} /> <span>Análise</span>
                                    </span>
                                  )}
                                  {truck.status === 'expired' && (
                                    <span className="bg-slate-100 border border-slate-200 text-slate-800 font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center space-x-1">
                                      <AlertTriangle size={8} /> <span>Expirado</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        {/* Botão Logout */}
                        <button
                          onClick={handleLogOut}
                          className="w-full bg-rose-50 border border-rose-100 hover:bg-rose-100/50 text-rose-600 font-black text-xs py-3 rounded-xl uppercase tracking-wider transition-colors"
                        >
                          Sair da Conta (Supabase SignOut)
                        </button>
                      </div>
                    ) : (
                      <div className="p-8 text-center">
                        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                          <User size={24} />
                        </div>
                        <p className="text-slate-500 font-bold text-sm">Entre na sua conta</p>
                        <p className="text-slate-400 font-medium text-xs mt-1 mb-5">Você precisa estar logado para gerenciar e anunciar veículos.</p>
                        <button onClick={() => setCurrentScreen('login')} className="bg-blue-600 text-white font-black text-xs px-6 py-2.5 rounded-xl shadow-xs">
                          Fazer Login
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
                </motion.div>
              </AnimatePresence>

              {/* BARRA DE NAVEGAÇÃO FICTÍCIA (TABS DO CELULAR) */}
              <div className="h-12 bg-white border-t border-slate-200 flex justify-around items-center shrink-0 z-40 select-none pb-1">
                <button
                  onClick={() => { setCurrentScreen('feed'); setSelectedTruckId(null); }}
                  className={`flex flex-col items-center justify-center w-12 h-full ${currentScreen === 'feed' || currentScreen === 'details' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                  <Truck size={16} />
                  <span className="text-[8px] font-bold mt-0.5">Explorar</span>
                </button>
                
                <button
                  onClick={() => setCurrentScreen('favorites')}
                  className={`flex flex-col items-center justify-center w-12 h-full ${currentScreen === 'favorites' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                  <Heart size={16} />
                  <span className="text-[8px] font-bold mt-0.5">Favoritos</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('announce')}
                  className={`flex flex-col items-center justify-center w-12 h-full ${currentScreen === 'announce' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                  <PlusCircle size={16} />
                  <span className="text-[8px] font-bold mt-0.5">Vender</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('notifications')}
                  className={`flex flex-col items-center justify-center w-12 h-full relative ${currentScreen === 'notifications' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                  <Bell size={16} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1.5 right-3 bg-red-500 w-1.5 h-1.5 rounded-full" />
                  )}
                  <span className="text-[8px] font-bold mt-0.5">Notificações</span>
                </button>

                <button
                  onClick={() => {
                    if (user) {
                      setCurrentScreen('account');
                    } else {
                      setCurrentScreen('login');
                    }
                  }}
                  className={`flex flex-col items-center justify-center w-12 h-full ${currentScreen === 'account' || currentScreen === 'login' || currentScreen === 'cadastro' ? 'text-blue-600' : 'text-slate-400'}`}
                >
                  <User size={16} />
                  <span className="text-[8px] font-bold mt-0.5">Perfil</span>
                </button>
              </div>

              {/* Botão Virtual "Home" no celular */}
              <div className="h-4 bg-white flex justify-center items-center shrink-0 z-40 select-none">
                <div className="w-24 h-1 bg-slate-300 rounded-full mb-1"></div>
              </div>

            </div>
          </div>
        </section>

        {/* COLUNA DIREITA: DEV DASHBOARD / PANEL */}
        {!hideDevPanel && (
          <section className="flex-1 bg-slate-950 rounded-3xl border border-slate-800 p-5 flex flex-col min-h-[400px] lg:min-h-0 overflow-hidden shadow-2xl">
          
          {/* Header do Painel com Seletor de Tema do Simulador */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 mb-3 border-b border-slate-800 shrink-0">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 font-mono">Painel do Desenvolvedor</span>
              <h2 className="text-base font-black text-white font-display">Console de Testes & Simulação</h2>
            </div>
            
            {/* Seletor de Tema do Simulador */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 shrink-0 select-none">
              <span className="text-[10px] font-black uppercase text-slate-500 px-2 tracking-wider">Simulador:</span>
              <button
                onClick={() => setSimulatorTheme('light')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  simulatorTheme === 'light'
                    ? 'bg-blue-600 text-white shadow-xs font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>☀️ Claro</span>
              </button>
              <button
                onClick={() => setSimulatorTheme('dark')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  simulatorTheme === 'dark'
                    ? 'bg-blue-600 text-white shadow-xs font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>🌙 Escuro</span>
              </button>
            </div>
          </div>

          {/* TABS DO CONSOLE */}
          <div className="flex border-b border-slate-800 shrink-0 pb-2.5 overflow-x-auto gap-1.5">
            <button
              onClick={() => setDevTab('arquivos')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
                devTab === 'arquivos'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <FileCode size={14} />
              <span>📁 Arquivos Expo Router</span>
            </button>
            <button
              onClick={() => setDevTab('database')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
                devTab === 'database'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Database size={14} />
              <span>🗄️ Supabase DB Admin</span>
            </button>
            <button
              onClick={() => setDevTab('supabase_metrics')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'supabase_metrics'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <BarChart3 size={14} />
              <span>📊 Métricas Supabase</span>
            </button>
            <button
              onClick={() => setDevTab('ai_assistant')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                devTab === 'ai_assistant'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Sparkles size={14} className={devTab === 'ai_assistant' ? 'animate-pulse text-yellow-300' : 'text-indigo-400'} />
              <span>🤖 Assistente Dev IA</span>
            </button>
            <button
              onClick={() => setDevTab('marketing')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                devTab === 'marketing'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Megaphone size={14} className={devTab === 'marketing' ? 'animate-bounce text-yellow-300' : 'text-emerald-400'} />
              <span>📢 Divulgação & Marketing (IA)</span>
            </button>
            <button
              onClick={() => setDevTab('push')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'push'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Bell size={14} />
              <span>📢 Expo Push Tester</span>
            </button>
            <button
              onClick={() => setDevTab('network')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'network'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Globe size={14} />
              <span>🎛️ Conectividade & GPS</span>
            </button>
            <button
              onClick={() => setDevTab('logs')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'logs'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Terminal size={14} />
              <span className="flex items-center gap-1.5">
                <span>📋 Logs em Tempo Real</span>
                {deviceLogs.length > 0 && (
                  <span className="bg-blue-500/20 text-blue-400 text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                    {deviceLogs.length}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setDevTab('config_expo')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'config_expo'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Settings size={14} />
              <span>🛠️ Config app.json</span>
            </button>
            <button
              onClick={() => setDevTab('guia')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors shrink-0 ${
                devTab === 'guia'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Sparkles size={14} />
              <span>📘 Guia de Publicação</span>
            </button>
          </div>

          {/* TAB 1: ARQUIVOS EXPO ROUTER */}
          {devTab === 'arquivos' && (
            <div className="flex-1 flex flex-col md:flex-row mt-4 overflow-hidden gap-4 min-h-[300px]">
              
              {/* Menu Lateral de Arquivos */}
              <div className="w-full md:w-56 shrink-0 bg-slate-900/50 border border-slate-800 rounded-2xl p-2.5 overflow-y-auto space-y-1.5 max-h-[220px] md:max-h-none">
                <span className="block text-[9px] font-black text-slate-500 uppercase tracking-widest px-2 mb-2">Estrutura de Pastas</span>
                {EXPO_FILES_MOCK.map((file, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                      selectedFileIndex === idx
                        ? 'bg-blue-600/10 text-blue-400 font-bold border border-blue-500/30'
                        : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs truncate">{file.name}</p>
                      <span className="text-[8px] text-slate-500 block font-mono font-medium truncate mt-0.5">{file.path}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Visualizador de Código */}
              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden relative">
                <div className="bg-slate-950/70 px-4 py-2 flex justify-between items-center border-b border-slate-800 shrink-0">
                  <div>
                    <span className="text-[10px] bg-blue-600/15 text-blue-400 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {EXPO_FILES_MOCK[selectedFileIndex].category}
                    </span>
                    <span className="text-xs text-slate-300 font-mono font-bold ml-2">{EXPO_FILES_MOCK[selectedFileIndex].path}</span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(EXPO_FILES_MOCK[selectedFileIndex].content, selectedFileIndex)}
                    className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] font-bold"
                  >
                    {copiedIndex === selectedFileIndex ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copiedIndex === selectedFileIndex ? 'Copiado!' : 'Copiar Código'}</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-300 leading-relaxed max-h-[350px] lg:max-h-none select-text">
                  <pre>{EXPO_FILES_MOCK[selectedFileIndex].content}</pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DB ADMIN (SUPABASE SIMULADO) */}
          {devTab === 'database' && (
            <div className="flex-1 flex flex-col mt-4 overflow-y-auto space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 p-4 rounded-2xl gap-3">
                <div>
                  <span className="text-sm font-black text-white flex items-center gap-2">
                    <Database size={16} className="text-blue-500" />
                    Tabela: public.anuncios
                  </span>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Monitore os registros inseridos pelo app mobile e controle o status de aprovação.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleGenerateAIListing}
                    disabled={generatingAI}
                    className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-colors"
                  >
                    <Sparkles size={12} className={generatingAI ? 'animate-spin' : ''} />
                    <span>{generatingAI ? 'Gerando...' : 'Gerar Anúncio IA'}</span>
                  </button>
                  <button
                    onClick={fetchAdsFromSite}
                    className="flex-1 sm:flex-none border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    📥 Importar Anúncios Reais
                  </button>
                  <button
                    onClick={handleResetDatabase}
                    className="flex-1 sm:flex-none border border-slate-800 hover:bg-slate-900 text-slate-300 font-bold text-xs px-4 py-2.5 rounded-xl"
                  >
                    Resetar Sementes
                  </button>
                </div>
              </div>

              {/* Tabela de registros */}
              <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/40">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold">
                    <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3">Modelo</th>
                        <th className="p-3">Preço</th>
                        <th className="p-3">Localização</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right">Ações de Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {trucks.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-900/30">
                          <td className="p-3">
                            <div className="flex items-center space-x-2.5">
                              <img src={t.fotos[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                              <div>
                                <p className="font-black text-white">{t.modelo}</p>
                                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{t.marca} • {t.ano}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-white font-black">R$ {t.preco.toLocaleString('pt-BR')}</td>
                          <td className="p-3 text-slate-400 font-medium">{t.cidade} - {t.estado}</td>
                          <td className="p-3">
                            <div className="flex justify-center">
                              {t.status === 'approved' && (
                                <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                                  Aprovado
                                </span>
                              )}
                              {t.status === 'pending' && (
                                <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider animate-pulse">
                                  Análise
                                </span>
                              )}
                              {t.status === 'expired' && (
                                <span className="bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                                  Expirado
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-right space-x-1.5">
                            {t.status === 'pending' && (
                              <button
                                onClick={() => handleApproveTruck(t.id)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg shadow-xs"
                              >
                                Aprovar
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteTruck(t.id)}
                              className="bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-slate-700/50 p-1.5 rounded-lg transition-colors inline-flex items-center"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SEÇÃO DE GATILHOS (TRIGGERS) DO SUPABASE */}
              <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-5 space-y-4 mt-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-sm font-black text-white flex items-center gap-2">
                      <Zap size={16} className="text-yellow-400" />
                      Gatilhos do Supabase Database (Triggers & Webhooks)
                    </span>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">
                      Monitore e gerencie disparos de webhooks diretamente das tabelas do Postgres para as APIs de Push do Expo.
                    </p>
                  </div>
                  
                  {/* Switch para Habilitar/Desabilitar Trigger */}
                  <div className="flex items-center space-x-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 shrink-0">
                    <span className="text-xs font-bold text-slate-300">Status do Gatilho:</span>
                    <button
                      onClick={() => {
                        setIsDbTriggerEnabled(!isDbTriggerEnabled);
                        addDeviceLog(
                          'info',
                          `Gatilho 'tg_on_anuncio_approved' no Supabase ${!isDbTriggerEnabled ? 'HABILITADO' : 'DESABILITADO'} pelo desenvolvedor`,
                          'Supabase'
                        );
                        triggerPushToast(
                          !isDbTriggerEnabled ? 'Gatilho Ativo! ⚡' : 'Gatilho Pausado! ⏸️',
                          !isDbTriggerEnabled 
                            ? 'O gatilho de notificações automáticas por aprovação está ativo.' 
                            : 'O gatilho foi desativado. Nenhuma notificação será enviada ao aprovar.'
                        );
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isDbTriggerEnabled ? 'bg-blue-600' : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          isDbTriggerEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${isDbTriggerEnabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {isDbTriggerEnabled ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  
                  {/* Painel Esquerdo: Configuração e Logs de Disparo */}
                  <div className="lg:col-span-5 flex flex-col space-y-4">
                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3.5">
                      <span className="text-xs font-black text-white uppercase tracking-wider block border-b border-slate-800 pb-1.5">
                        ⚙️ Configuração da Notificação Push
                      </span>
                      
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Título da Notificação (Push)</label>
                        <input
                          type="text"
                          value={dbTriggerTitle}
                          onChange={(e) => setDbTriggerTitle(e.target.value)}
                          placeholder="Ex: Anúncio Aprovado! 🚚"
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Corpo da Notificação (Push)</label>
                        <textarea
                          rows={3}
                          value={dbTriggerBody}
                          onChange={(e) => setDbTriggerBody(e.target.value)}
                          placeholder="Ex: Seu anúncio do {modelo} foi aprovado!"
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                        />
                        <span className="text-[9px] text-slate-500 mt-1 block">
                          Dica: Utilize <code className="text-blue-400 font-mono">{`{modelo}`}</code> ou <code className="text-blue-400 font-mono">{`{marca}`}</code> para variáveis em tempo real do Postgres.
                        </span>
                      </div>
                    </div>

                    {/* Histórico de Execuções */}
                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl flex-1 flex flex-col">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-2.5">
                        <span className="text-xs font-black text-white uppercase tracking-wider block">
                          📝 Histórico de Execuções (CDC Triggers)
                        </span>
                        {triggerExecutions.length > 0 && (
                          <button
                            onClick={() => setTriggerExecutions([])}
                            className="text-[9px] font-bold text-slate-500 hover:text-slate-300"
                          >
                            Limpar
                          </button>
                        )}
                      </div>

                      <div className="flex-1 overflow-y-auto max-h-[160px] space-y-2 scrollbar-thin scrollbar-thumb-slate-800 pr-1">
                        {triggerExecutions.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center py-6 text-slate-500">
                            <Clock size={20} className="text-slate-600 mb-1.5" />
                            <p className="text-[10px] font-bold">Nenhuma execução registrada.</p>
                            <p className="text-[9px] mt-0.5 max-w-[180px]">Mude o status de um anúncio acima de 'Análise' para 'Aprovado' para ver o disparo automático.</p>
                          </div>
                        ) : (
                          triggerExecutions.map((exec) => (
                            <div key={exec.id} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex items-start justify-between gap-2.5 animate-fadeIn">
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center space-x-1.5">
                                  <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-black px-1.5 py-0.2 rounded">
                                    SUCCESS
                                  </span>
                                  <span className="text-[9px] text-slate-500 font-mono">{exec.time}</span>
                                </div>
                                <p className="text-[10px] text-white font-extrabold truncate">{exec.title}</p>
                                <p className="text-[9px] text-slate-400 leading-normal">{exec.body}</p>
                                <span className="text-[8px] text-slate-500 font-mono block">Anúncio: {exec.model} (ID: {exec.adId})</span>
                              </div>
                              <span className="text-[8px] bg-blue-500/10 text-blue-400 font-black px-1 py-0.5 rounded uppercase tracking-wider shrink-0 mt-0.5">
                                tg_on_approved
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Painel Direito: Código SQL Editor do Supabase */}
                  <div className="lg:col-span-7 flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                    <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center shrink-0">
                      <span className="font-mono text-[10px] font-bold text-slate-400">Supabase SQL Editor (Trigger)</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generateSqlTriggerCode());
                          triggerPushToast('Copiado SQL! 📋', 'Script SQL do Gatilho copiado com sucesso.');
                          addDeviceLog('success', 'Código SQL do Gatilho copiado para a área de transferência', 'Supabase');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <Copy size={11} />
                        <span>Copiar SQL</span>
                      </button>
                    </div>

                    <div className="flex-1 p-4 font-mono text-[10px] leading-relaxed text-slate-300 overflow-auto max-h-[380px] scrollbar-thin scrollbar-thumb-slate-800 select-text">
                      <pre dangerouslySetInnerHTML={{ __html: highlightSql(generateSqlTriggerCode()) }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXPO PUSH ENGINE TESTER */}
          {devTab === 'push' && (
            <div className="flex-1 flex flex-col mt-4 overflow-y-auto space-y-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-sm font-black text-white flex items-center gap-2">
                  <Bell size={16} className="text-blue-500" />
                  EAS Push Notification Engine
                </span>
                <p className="text-xs text-slate-400 font-medium mt-0.5 leading-relaxed">
                  O aplicativo mobile Expo consome tokens de push da Expo Services (`ExponentPushToken`).
                  Utilize o console abaixo para enviar um push direto ao dispositivo mobile simulado e simular reações do app no celular.
                </p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase mb-1.5">Título da Notificação *</label>
                    <input
                      type="text"
                      value={manualPushTitle}
                      onChange={(e) => setManualPushTitle(e.target.value)}
                      placeholder="Ex: Novo contato de Whatsapp"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase mb-1.5">Corpo da Notificação *</label>
                    <input
                      type="text"
                      value={manualPushBody}
                      onChange={(e) => setManualPushBody(e.target.value)}
                      placeholder="Ex: O caminhoneiro Roberto demonstrou interesse."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  onClick={handleManualPushNotification}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-6 py-3 rounded-xl flex items-center space-x-2 shadow-sm transition-colors w-full md:w-auto"
                >
                  <Send size={12} />
                  <span>Disparar Push no Celular</span>
                </button>
              </div>

              {/* Informações técnicas de suporte */}
              <div className="bg-slate-900/20 border border-dashed border-slate-800 p-4 rounded-xl flex items-start space-x-3 text-xs">
                <ShieldAlert size={16} className="text-slate-400 shrink-0 mt-0.5" />
                <div className="text-slate-400 font-medium leading-relaxed">
                  <p className="font-bold text-slate-300">Como funciona em produção no Expo:</p>
                  <p className="mt-1">
                    1. No componente root (`_layout.tsx`), o SDK `expo-notifications` solicita permissão ao usuário.
                  </p>
                  <p>
                    2. Ele recupera o token exclusivo `getExpoPushTokenAsync()` e envia para a sua tabela de perfis no Supabase.
                  </p>
                  <p>
                    3. No backend (Edge Functions ou Postgres Triggers), quando um evento ocorre, um disparo HTTP POST é efetuado para `https://exp.host/--/api/v2/push/send` com o token do destinatário.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REAL-TIME DEVICE LOGS */}
          {devTab === 'logs' && (
            <div className="flex-1 flex flex-col mt-4 overflow-hidden min-h-[300px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 p-4 rounded-2xl gap-3 mb-3 shrink-0">
                <div>
                  <span className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest">
                    <Terminal size={14} className="text-blue-500" />
                    Console do Dispositivo (Metro & Expo Logs)
                  </span>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">Monitore logs de depuração, rede, autenticação e erros do simulador mobile.</p>
                </div>
                <button
                  onClick={() => {
                    setDeviceLogs([]);
                    triggerPushToast('Console Limpo! 🧹', 'Todos os logs em tempo real foram esvaziados.');
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px] px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  Limpar Logs
                </button>
              </div>

              {/* Lista de logs */}
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-y-auto font-mono text-[11px] space-y-2 max-h-[400px]">
                {deviceLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
                    <Terminal size={24} className="mb-2 text-slate-600 animate-pulse" />
                    <span>Nenhum log registrado. Interaja com o simulador mobile!</span>
                  </div>
                ) : (
                  deviceLogs.map((log) => {
                    let typeColor = 'text-slate-400';
                    let typeBg = 'bg-slate-900 border-slate-800';
                    let label = 'LOG';
                    if (log.type === 'success') {
                      typeColor = 'text-emerald-400';
                      typeBg = 'bg-emerald-500/10 border-emerald-500/20';
                      label = 'SUCCESS';
                    } else if (log.type === 'warning') {
                      typeColor = 'text-amber-400';
                      typeBg = 'bg-amber-500/10 border-amber-500/20';
                      label = 'WARN';
                    } else if (log.type === 'error') {
                      typeColor = 'text-red-400';
                      typeBg = 'bg-red-500/10 border-red-500/20';
                      label = 'ERROR';
                    } else if (log.type === 'info') {
                      typeColor = 'text-blue-400';
                      typeBg = 'bg-blue-500/10 border-blue-500/20';
                      label = 'INFO';
                    }

                    return (
                      <div key={log.id} className="flex items-start space-x-2.5 pb-2 border-b border-slate-900/40 last:border-0 hover:bg-slate-900/20 p-1.5 rounded-xl transition-colors">
                        <span className="text-slate-500 shrink-0 select-none">[{log.time}]</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-black border uppercase tracking-wider shrink-0 ${typeColor} ${typeBg}`}>{label}</span>
                        <span className="text-slate-400 shrink-0 select-none font-bold">[{log.category}]</span>
                        <span className={`flex-1 break-all ${log.type === 'error' ? 'text-red-300 font-bold' : log.type === 'success' ? 'text-emerald-300' : 'text-slate-300'}`}>{log.message}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 6: CONECTIVIDADE E GPS */}
          {devTab === 'network' && (
            <div className="flex-1 flex flex-col mt-4 overflow-y-auto space-y-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-sm font-black text-white flex items-center gap-2">
                  <Globe size={16} className="text-blue-500" />
                  Simulador de Hardware & Condições de Rede
                </span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Controle as condições de conectividade de internet e coordenadas geográficas recebidas pelas APIs do Expo no celular.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Painel de Internet */}
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl space-y-3.5">
                  <div>
                    <span className="font-black text-white text-xs block uppercase border-b border-slate-800 pb-1.5 flex items-center gap-2">
                      <Wifi size={14} className="text-blue-400" />
                      Estado da Conexão (Internet)
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">Emule perda de sinal, conexões lentas de estrada ou conexões ultrarrápidas de Wifi e veja como o app lida com carregamento offline.</p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => setNetworkSpeed('wifi')}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        networkSpeed === 'wifi'
                          ? 'bg-blue-600/10 border-blue-500 text-white font-extrabold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Wifi size={16} className={networkSpeed === 'wifi' ? 'text-blue-400' : 'text-slate-500'} />
                        <div>
                          <p className="text-xs font-black">Wifi / Conectividade Estável</p>
                          <span className="text-[10px] text-slate-500 font-medium block mt-0.5">Sem latência, ideal para simular uso urbano.</span>
                        </div>
                      </div>
                      {networkSpeed === 'wifi' && <span className="bg-blue-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Ativo</span>}
                    </button>

                    <button
                      onClick={() => setNetworkSpeed('slow_4g')}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        networkSpeed === 'slow_4g'
                          ? 'bg-amber-500/10 border-amber-500 text-white font-extrabold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Wifi size={16} className={`${networkSpeed === 'slow_4g' ? 'text-amber-400' : 'text-slate-500'} animate-pulse`} />
                        <div>
                          <p className="text-xs font-black">Conexão de Estrada Instável (3G/4G)</p>
                          <span className="text-[10px] text-slate-500 font-medium block mt-0.5">Simula latência alta de até 800ms e flutuações de sinal.</span>
                        </div>
                      </div>
                      {networkSpeed === 'slow_4g' && <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Ativo</span>}
                    </button>

                    <button
                      onClick={() => setNetworkSpeed('offline')}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        networkSpeed === 'offline'
                          ? 'bg-red-500/10 border-red-500 text-white font-extrabold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <WifiOff size={16} className={networkSpeed === 'offline' ? 'text-red-400' : 'text-slate-500'} />
                        <div>
                          <p className="text-xs font-black">Modo Totalmente Offline</p>
                          <span className="text-[10px] text-slate-500 font-medium block mt-0.5">Sem internet. Bloqueia chamadas de API e simula cache.</span>
                        </div>
                      </div>
                      {networkSpeed === 'offline' && <span className="bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Ativo</span>}
                    </button>
                  </div>
                </div>

                {/* Painel de GPS */}
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl space-y-3.5">
                  <div>
                    <span className="font-black text-white text-xs block uppercase border-b border-slate-800 pb-1.5 flex items-center gap-2">
                      <MapPin size={14} className="text-blue-400" />
                      Injetor de GPS (Geolocalização)
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">Simula a localização do smartphone do usuário. Filtra automaticamente os anúncios de caminhões daquela região específica.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'all', name: 'Brasil (Todos)', coord: 'Coordenadas Globais', state: 'BR' },
                      { id: 'sp', name: 'São Paulo', coord: '-23.5505, -46.6333', state: 'SP' },
                      { id: 'pr', name: 'Curitiba', coord: '-25.4290, -49.2671', state: 'PR' },
                      { id: 'mg', name: 'Belo Horizonte', coord: '-19.9173, -43.9345', state: 'MG' },
                      { id: 'sc', name: 'Itajaí / Porto', coord: '-26.9078, -48.6619', state: 'SC' }
                    ].map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => setGpsLocation(loc.id as any)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          gpsLocation === loc.id
                            ? 'bg-blue-600/10 border-blue-500 text-white font-extrabold shadow-sm'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-xs font-black block">{loc.name}</span>
                        <div className="mt-1.5">
                          <span className="text-[8px] text-slate-500 font-mono block leading-none">{loc.coord}</span>
                          <span className="text-[9px] font-black bg-slate-900 text-slate-400 border border-slate-800 px-1 py-0.5 rounded mt-1 inline-block uppercase leading-none">{loc.state}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-950 border border-slate-800/60 p-2.5 rounded-xl">
                    <p className="text-[10px] text-slate-400 leading-normal flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      <span>Anúncios Ativos Filtrados por GPS: <b className="text-white font-black">{filteredTrucks.length} caminhões</b></span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: CONFIG EXPO (app.json) */}
          {devTab === 'config_expo' && (
            <div className="flex-1 flex flex-col mt-4 overflow-y-auto space-y-4 text-xs select-text">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-sm font-black text-white flex items-center gap-2">
                  <Settings size={16} className="text-blue-500" />
                  Gerador Interativo do app.json do Expo
                </span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Customize as configurações estruturais do aplicativo e copie o arquivo pronto para subir no EAS Build.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Form de Configuração */}
                <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 p-4 rounded-2xl space-y-3.5 shrink-0">
                  <span className="font-black text-white text-xs block uppercase border-b border-slate-800 pb-1.5">Propriedades do App</span>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Nome Comercial do App</label>
                      <input
                        type="text"
                        value={expoAppName}
                        onChange={(e) => setExpoAppName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                        placeholder="Ex: Caminhões à Venda"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Versão Comercial (Version)</label>
                      <input
                        type="text"
                        value={expoAppVersion}
                        onChange={(e) => setExpoAppVersion(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                        placeholder="Ex: 1.0.0"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Slug do Projeto (Expo)</label>
                      <input
                        type="text"
                        value={expoAppSlug}
                        onChange={(e) => setExpoAppSlug(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                        placeholder="Ex: caminhoes-a-venda"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Android Package Name</label>
                      <input
                        type="text"
                        value={expoPackageName}
                        onChange={(e) => setExpoPackageName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                        placeholder="Ex: com.empresa.app"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">iOS Bundle Identifier</label>
                      <input
                        type="text"
                        value={expoBundleId}
                        onChange={(e) => setExpoBundleId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                        placeholder="Ex: com.empresa.app"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Cor de Destaque (Primary Color)</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={expoPrimaryColor}
                          onChange={(e) => setExpoPrimaryColor(e.target.value)}
                          className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={expoPrimaryColor}
                          onChange={(e) => setExpoPrimaryColor(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-xl text-xs font-mono text-white uppercase focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bloco JSON app.json */}
                <div className="lg:col-span-7 flex flex-col border border-slate-800 rounded-2xl overflow-hidden bg-slate-950 animate-fadeIn">
                  <div className="bg-slate-900 px-4 py-2 flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[10px] font-bold text-slate-400">app.json</span>
                      <div className="flex bg-slate-950 rounded-lg p-0.5 border border-slate-800">
                        <button
                          onClick={() => {
                            setIsEditingJson(false);
                            addDeviceLog('info', 'Foco de visualização de código selecionado', 'Expo');
                          }}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                            !isEditingJson
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Eye size={10} />
                          <span>Visualizar</span>
                        </button>
                        <button
                          onClick={() => {
                            setEditedJsonText(generateExpoJson());
                            setIsEditingJson(true);
                            setJsonError(null);
                            addDeviceLog('info', 'Editor manual de JSON ativado', 'Expo');
                          }}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                            isEditingJson
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Edit3 size={10} />
                          <span>Editor Manual</span>
                        </button>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        const jsonStr = isEditingJson ? editedJsonText : generateExpoJson();
                        if (isEditingJson && jsonError) {
                          triggerPushToast('Erro ao Copiar! ⚠️', 'Por favor, corrija os erros de sintaxe do JSON antes de copiar.');
                          return;
                        }
                        navigator.clipboard.writeText(jsonStr);
                        triggerPushToast('Copiado! 📋', 'O arquivo app.json estruturado foi copiado com sucesso.');
                        addDeviceLog('success', 'Config app.json copiado para a área de transferência', 'Expo');
                      }}
                      className={`font-black text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer ${
                        isEditingJson && jsonError
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/10'
                      }`}
                      disabled={isEditingJson && !!jsonError}
                    >
                      <Copy size={11} />
                      <span>Copiar JSON</span>
                    </button>
                  </div>
                  
                  {/* Corpo do Código / Editor */}
                  <div className="flex-1 flex flex-col min-h-[360px] max-h-[440px] relative overflow-hidden">
                    {!isEditingJson ? (
                      <div className="flex-1 p-4 font-mono text-[11px] leading-relaxed text-slate-300 overflow-auto scrollbar-thin scrollbar-thumb-slate-800">
                        <pre dangerouslySetInnerHTML={{ __html: highlightJson(generateExpoJson()) }} />
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col">
                        <div className="flex-1 flex font-mono text-[11px] overflow-hidden bg-slate-950">
                          {/* Números das linhas */}
                          <div className="w-10 bg-slate-900/60 border-r border-slate-900 text-slate-600 py-3 text-right pr-2 select-none font-mono text-[10px] leading-normal flex flex-col overflow-hidden">
                            {Array.from({ length: editedJsonText.split('\n').length || 1 }, (_, i) => (
                              <span key={i} className="block h-5">{i + 1}</span>
                            ))}
                          </div>
                          {/* Textarea do Editor */}
                          <textarea
                            value={editedJsonText}
                            onChange={(e) => handleJsonTextChange(e.target.value)}
                            className="flex-1 bg-transparent p-3 text-slate-200 font-mono text-[11px] leading-normal border-none focus:outline-none resize-none overflow-y-auto outline-none"
                            placeholder="Escreva ou cole seu app.json aqui..."
                            style={{ height: '100%', lineHeight: '1.25rem' }}
                            spellCheck="false"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Informativo / Alerta de Validação */}
                  <div className="shrink-0 border-t border-slate-900 bg-slate-900/60 px-4 py-2.5 flex items-center justify-between text-[10px]">
                    {!isEditingJson ? (
                      <div className="text-slate-400 font-medium flex items-center gap-1.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                        <span>Gerado dinamicamente via formulário visual à esquerda.</span>
                      </div>
                    ) : (
                      <div className="w-full">
                        {jsonError ? (
                          <div className="text-red-400 font-semibold flex items-center gap-1.5 animate-pulse">
                            <AlertTriangle size={12} className="text-red-500 shrink-0" />
                            <span className="truncate">Sintaxe Inválida: {jsonError}</span>
                          </div>
                        ) : (
                          <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                            <Check size={12} className="text-emerald-500 shrink-0" />
                            <span>JSON Válido! Sincronizado automaticamente com o formulário à esquerda.</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: METRICAS DO SUPABASE EM TEMPO REAL */}
          {devTab === 'supabase_metrics' && (
            <div className="flex-1 flex flex-col mt-4 space-y-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-sm font-black text-white flex items-center gap-2">
                    <TrendingUp size={16} className="text-blue-500" />
                    Supabase Realtime Analytics & CDC Metrics
                  </span>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Métricas de tráfego, cliques e novos anúncios em tempo real. Interaja com o celular para atualizar os gráficos.</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">Conectado ao Realtime</span>
                </div>
              </div>

              {/* Grid de KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-slate-900/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Visualizações</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-black text-white font-mono">{supabaseMetrics.pageViews}</span>
                    <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded font-bold">+18.2%</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Tabela: public.visualizacoes</span>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Cliques WhatsApp</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-black text-emerald-400 font-mono">{supabaseMetrics.whatsappClicks}</span>
                    <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded font-bold">+24.5%</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Tabela: public.leads_whatsapp</span>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Anúncios Novos</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-black text-blue-400 font-mono">{supabaseMetrics.newAdsCount}</span>
                    <span className="text-[9px] bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded font-bold">Hoje: {supabaseMetrics.dailyHistory[supabaseMetrics.dailyHistory.length - 1].novosAnuncios}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Tabela: public.anuncios</span>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-3.5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Conversão Leads</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-black text-purple-400 font-mono">
                      {((supabaseMetrics.whatsappClicks / Math.max(1, supabaseMetrics.pageViews)) * 100).toFixed(1)}%
                    </span>
                    <span className="text-[9px] bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded font-bold">Média: 21%</span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Fórmula: (Cliques / Views)</span>
                </div>
              </div>

              {/* Gráficos em Recharts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Gráfico 1: Cliques e Visualizações */}
                <div className="lg:col-span-8 bg-slate-900/30 border border-slate-800 rounded-2xl p-4 flex flex-col min-h-[300px]">
                  <span className="text-xs font-black text-white uppercase tracking-wider block mb-4 border-b border-slate-800 pb-2">
                    📈 Tráfego de Usuários & Cliques no WhatsApp (Simulação Supabase Realtime)
                  </span>
                  <div className="flex-1 w-full h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={supabaseMetrics.dailyHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '11px', color: '#f1f5f9' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                        <Area type="monotone" name="Visualizações" dataKey="visualizacoes" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorViews)" />
                        <Area type="monotone" name="Cliques WhatsApp" dataKey="cliquesWhats" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClicks)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 2: Novos Anúncios */}
                <div className="lg:col-span-4 bg-slate-900/30 border border-slate-800 rounded-2xl p-4 flex flex-col min-h-[300px]">
                  <span className="text-xs font-black text-white uppercase tracking-wider block mb-4 border-b border-slate-800 pb-2">
                    🚚 Anúncios Publicados p/ Dia
                  </span>
                  <div className="flex-1 w-full h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={supabaseMetrics.dailyHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '11px', color: '#f1f5f9' }}
                        />
                        <Bar name="Anúncios" dataKey="novosAnuncios" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Botões de Controle e Teste Rápido */}
              <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl">
                <span className="text-xs font-black text-white uppercase tracking-wider block border-b border-slate-800 pb-1.5 mb-3">
                  ⚙️ Painel de Testes e Simulação de Tráfego Ativo
                </span>
                <p className="text-[11px] text-slate-400 mb-3 font-medium leading-relaxed">
                  Utilize os botões abaixo para simular imediatamente eventos do Supabase e assistir à atualização em tempo real nos gráficos do Recharts e logs de depuração.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => {
                      trackSupabaseMetric('page_view');
                      addDeviceLog('info', 'Supabase Realtime: Evento de visualização (PAGE_VIEW) forçado pelo desenvolvedor.', 'Supabase');
                      triggerPushToast('Simulação Supabase 📊', 'Nova visualização de página simulada!');
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-[10px] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Simular Visualização (+1 View)
                  </button>

                  <button
                    onClick={() => {
                      trackSupabaseMetric('whatsapp_click');
                      addDeviceLog('success', 'Supabase Realtime: Clique no WhatsApp simulado pelo desenvolvedor.', 'Supabase');
                      triggerPushToast('Simulação Supabase 💬', 'Novo clique no WhatsApp simulado!');
                    }}
                    className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 font-black text-[10px] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Simular Clique WhatsApp (+1 Lead)
                  </button>

                  <button
                    onClick={() => {
                      trackSupabaseMetric('new_ad');
                      addDeviceLog('success', 'Supabase Realtime: Cadastro de anúncio aprovado simulado pelo desenvolvedor.', 'Supabase');
                      triggerPushToast('Simulação Supabase 🚚', 'Novo anúncio aprovado simulado!');
                    }}
                    className="bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 font-black text-[10px] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Simular Novo Anúncio (+1 Ad)
                  </button>

                  <button
                    onClick={() => {
                      setSupabaseMetrics({
                        whatsappClicks: 324,
                        newAdsCount: 15,
                        pageViews: 1489,
                        leadsGenerated: 89,
                        dailyHistory: [
                          { date: '21/06', novosAnuncios: 2, cliquesWhats: 45, visualizacoes: 220 },
                          { date: '22/06', novosAnuncios: 3, cliquesWhats: 58, visualizacoes: 290 },
                          { date: '23/06', novosAnuncios: 1, cliquesWhats: 38, visualizacoes: 180 },
                          { date: '24/06', novosAnuncios: 4, cliquesWhats: 72, visualizacoes: 350 },
                          { date: '25/06', novosAnuncios: 2, cliquesWhats: 61, visualizacoes: 310 },
                          { date: '26/06', novosAnuncios: 3, cliquesWhats: 80, visualizacoes: 400 },
                          { date: '27/06', novosAnuncios: 5, cliquesWhats: 95, visualizacoes: 480 }
                        ]
                      });
                      addDeviceLog('warning', 'Supabase Realtime: Métricas de visualização resetadas para os valores padrão.', 'Supabase');
                      triggerPushToast('Métricas Resetadas 🧹', 'As métricas de simulação foram redefinidas.');
                    }}
                    className="bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-[10px] px-3.5 py-2 rounded-xl transition-colors cursor-pointer ml-auto"
                  >
                    Resetar Métricas
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GUIA DE PUBLICAÇÃO */}
          {devTab === 'guia' && (
            <div className="flex-1 flex flex-col mt-4 overflow-y-auto space-y-4 text-xs select-text">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <span className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-blue-500" />
                  Guia para Publicar na Google Play e App Store
                </span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Instruções recomendadas por desenvolvedores Mobile Sênior.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl space-y-2.5">
                  <span className="font-black text-white text-xs block uppercase border-b border-slate-800 pb-1.5">🤖 Google Play Store (Android)</span>
                  <ol className="list-decimal list-inside space-y-2 text-slate-400 font-medium leading-relaxed">
                    <li>Crie sua conta de desenvolvedor no <b>Google Play Console</b> ($25 pagamento único).</li>
                    <li>Rode <code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-400 font-mono">eas build --platform android</code>.</li>
                    <li>O EAS gerará o arquivo <code className="text-slate-200">.aab</code> assinado na nuvem. Baixe-o.</li>
                    <li>No Play Console, crie uma "Faixa de Teste fechada" e faça upload do <code className="text-slate-200">.aab</code>.</li>
                    <li>Configure descrição, capturas de tela e responda ao questionário de privacidade.</li>
                    <li>Após aprovação da faixa de testes, promova para a faixa de Produção pública.</li>
                  </ol>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl space-y-2.5">
                  <span className="font-black text-white text-xs block uppercase border-b border-slate-800 pb-1.5">🍏 Apple App Store (iOS)</span>
                  <ol className="list-decimal list-inside space-y-2 text-slate-400 font-medium leading-relaxed">
                    <li>Inscreva-se no <b>Apple Developer Program</b> ($99/ano).</li>
                    <li>Rode <code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-400 font-mono">eas build --platform ios</code>.</li>
                    <li>O EAS solicitará suas credenciais Apple para gerar automaticamente as chaves de assinatura (.p12 e Provisioning Profile).</li>
                    <li>Utilize <code className="bg-slate-950 px-1.5 py-0.5 rounded text-blue-400 font-mono">eas submit --platform ios</code> para enviar o binário direto para o App Store Connect.</li>
                    <li>Configure capturas de tela e preencha a ficha do app no App Store Connect.</li>
                    <li>Envie para revisão. Geralmente a revisão da Apple leva de 24 a 48 horas.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ASSISTENTE DEV IA */}
          {devTab === 'ai_assistant' && (
            <div className="flex-1 flex flex-col mt-4 overflow-hidden min-h-[500px]">
              {/* Banner de IA */}
              <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-violet-950 border border-indigo-500/20 p-5 rounded-2xl shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Gemini 3.5 Flash Ativo
                    </span>
                    <span className="animate-pulse flex h-2 w-2 rounded-full bg-emerald-400"></span>
                  </div>
                  <h3 className="text-sm font-black text-white mt-1.5 flex items-center gap-2">
                    <Sparkles size={16} className="text-yellow-300" />
                    Assistente de Engenharia de IA
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed max-w-xl">
                    Sua IA dedicada a analisar os logs do simulador, inspecionar o arquivo <code className="text-indigo-300 bg-indigo-950/40 px-1 py-0.2 rounded font-mono">app.json</code>, otimizar queries do Supabase Postgres e sugerir melhorias de usabilidade móvel.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-hidden mt-4">
                
                {/* Lado Esquerdo: Ações Rápidas & Config */}
                <div className="lg:col-span-4 flex flex-col space-y-4 overflow-y-auto pr-1">
                  <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-2">
                      💡 Prompts Rápidos de Engenharia
                    </span>
                    <button
                      onClick={() => handleDevAiSubmit("Análise os logs de depuração recentes e me diga se há algum alerta, lentidão ou problema de sincronização de rede com o Supabase.")}
                      className="w-full text-left bg-slate-950 hover:bg-indigo-950/30 border border-slate-800/80 hover:border-indigo-500/20 p-2.5 rounded-xl transition-all group cursor-pointer"
                    >
                      <p className="text-xs font-black text-slate-200 group-hover:text-indigo-300 transition-colors">🕵️ Diagnóstico de Logs</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-normal">Inspeciona logs do simulador em tempo real buscando gargalos.</p>
                    </button>
                    <button
                      onClick={() => handleDevAiSubmit("Como estruturar as consultas do Supabase para filtrar anúncios de caminhões de forma eficiente com base em múltiplos filtros simultâneos no celular?")}
                      className="w-full text-left bg-slate-950 hover:bg-indigo-950/30 border border-slate-800/80 hover:border-indigo-500/20 p-2.5 rounded-xl transition-all group cursor-pointer"
                    >
                      <p className="text-xs font-black text-slate-200 group-hover:text-indigo-300 transition-colors">🚀 Otimização do Supabase</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-normal">Ideias práticas para índices e melhor aproveitamento do Postgres.</p>
                    </button>
                    <button
                      onClick={() => handleDevAiSubmit("Quais são as melhores práticas de cache offline com AsyncStorage ou SQLite no Expo que podemos utilizar para os anúncios de caminhões carregarem instantaneamente?")}
                      className="w-full text-left bg-slate-950 hover:bg-indigo-950/30 border border-slate-800/80 hover:border-indigo-500/20 p-2.5 rounded-xl transition-all group cursor-pointer"
                    >
                      <p className="text-xs font-black text-slate-200 group-hover:text-indigo-300 transition-colors">📦 Offline-First & Cache</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-normal">Estratégias para fazer o app funcionar mesmo em estradas sem sinal.</p>
                    </button>
                    <button
                      onClick={() => handleDevAiSubmit("Quais recursos inovadores baseados em IA nós poderíamos adicionar no aplicativo do caminhoneiro para engajar mais usuários? Me dê 3 idéias de impacto.")}
                      className="w-full text-left bg-slate-950 hover:bg-indigo-950/30 border border-slate-800/80 hover:border-indigo-500/20 p-2.5 rounded-xl transition-all group cursor-pointer"
                    >
                      <p className="text-xs font-black text-slate-200 group-hover:text-indigo-300 transition-colors">✨ Próximas Features (Ideias)</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-normal">Novas telas, ferramentas de rotas ou análise inteligente de fretes.</p>
                    </button>
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl space-y-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-2">
                      🔌 Integração Ativa
                    </span>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 py-1">
                      <span>Provedor:</span>
                      <span className="font-mono text-slate-200">Google Gen AI SDK</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 py-1">
                      <span>Modelo:</span>
                      <span className="font-mono text-indigo-400 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded">gemini-3.5-flash</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 py-1">
                      <span>Logs de Contexto:</span>
                      <span className="font-mono text-slate-200">{Math.min(deviceLogs.length, 25)} linhas enviadas</span>
                    </div>
                  </div>
                </div>

                {/* Lado Direito: Histórico do Chat de IA */}
                <div className="lg:col-span-8 flex flex-col border border-slate-800/80 bg-slate-950 rounded-2xl overflow-hidden min-h-[350px] lg:min-h-0 flex-1 relative">
                  
                  {/* Janela de Mensagens */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[380px] scrollbar-thin scrollbar-thumb-slate-800">
                    {devAiHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-16 text-slate-500 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <Sparkles size={24} className="animate-pulse" />
                        </div>
                        <p className="text-xs font-black text-slate-300">Sua Central de Engenharia com Inteligência Artificial</p>
                        <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed">
                          Escolha um prompt rápido no menu à esquerda ou envie uma dúvida técnica no campo de texto abaixo para começar.
                        </p>
                      </div>
                    ) : (
                      devAiHistory.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col space-y-1.5 animate-fadeIn ${
                            msg.role === 'user' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-500 font-mono">
                            <span>{msg.role === 'user' ? 'Você (Desenvolvedor)' : 'Assistente Sênior Gemini'}</span>
                            <span>•</span>
                            <span>{msg.timestamp}</span>
                          </div>
                          <div
                            className={`p-3.5 rounded-2xl max-w-[90%] text-xs font-medium leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-tr-none font-bold'
                                : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none font-normal shadow-sm select-text'
                            }`}
                          >
                            {msg.role === 'user' ? (
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                            ) : (
                              <div className="space-y-2.5 text-slate-300">
                                {msg.content.split('\n').map((line, lIdx) => {
                                  if (line.startsWith('```')) {
                                    return null;
                                  }
                                  if (line.startsWith('### ')) {
                                    return <h4 key={lIdx} className="text-white font-black text-xs border-b border-slate-800 pb-1 mt-4">{line.replace('### ', '')}</h4>;
                                  }
                                  if (line.startsWith('## ')) {
                                    return <h3 key={lIdx} className="text-indigo-300 font-black text-sm border-b border-slate-800 pb-1 mt-5">{line.replace('## ', '')}</h3>;
                                  }
                                  if (line.startsWith('# ')) {
                                    return <h2 key={lIdx} className="text-indigo-400 font-black text-base border-b border-indigo-500/20 pb-1 mt-6">{line.replace('# ', '')}</h2>;
                                  }
                                  if (line.startsWith('- ') || line.startsWith('* ')) {
                                    return (
                                      <li key={lIdx} className="list-disc list-inside text-slate-300 ml-1.5 pl-0.5 leading-relaxed font-medium">
                                        {line.substring(2)}
                                      </li>
                                    );
                                  }
                                  return (
                                    <p key={lIdx} className="whitespace-pre-wrap leading-relaxed text-slate-300 font-medium">
                                      {line}
                                    </p>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                    {isDevAiLoading && (
                      <div className="flex flex-col space-y-1.5 items-start">
                        <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-500 font-mono">
                          <span>Gemini está pensando...</span>
                        </div>
                        <div className="p-3.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none text-xs font-medium flex items-center space-x-2.5">
                          <span className="flex h-1.5 w-1.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                          </span>
                          <span>Processando inteligência de código...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Campo de Entrada de Prompt */}
                  <div className="bg-slate-900/60 border-t border-slate-800 p-3 shrink-0 flex items-center gap-2.5">
                    <input
                      type="text"
                      value={devAiPrompt}
                      onChange={(e) => setDevAiPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !isDevAiLoading && devAiPrompt.trim()) {
                          handleDevAiSubmit();
                        }
                      }}
                      disabled={isDevAiLoading}
                      placeholder="Diga algo ou peça para auditar os logs do emulador..."
                      className="flex-1 bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      onClick={() => handleDevAiSubmit()}
                      disabled={isDevAiLoading || !devAiPrompt.trim()}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer"
                    >
                      <span>Enviar</span>
                    </button>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB: MARKETING E DIVULGAÇÃO REAL */}
          {devTab === 'marketing' && (
            <div className="flex-1 flex flex-col mt-4 overflow-hidden min-h-[500px]">
              {/* Banner */}
              <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/20 p-5 rounded-2xl shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden animate-fadeIn">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10">
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Divulgação & Marketing Real
                  </span>
                  <h3 className="text-sm font-black text-white mt-1.5 flex items-center gap-2">
                    <Megaphone size={16} className="text-yellow-300 animate-pulse" />
                    Gerador de Anúncios e Encartes de Vendas
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed max-w-xl">
                    Selecione um caminhão do catálogo e gere artes gráficas reais para o Instagram/Facebook ou copies profissionais otimizadas por Inteligência Artificial para aumentar suas vendas.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-hidden mt-4">
                
                {/* Lado Esquerdo: Configuração do Anúncio */}
                <div className="lg:col-span-5 flex flex-col space-y-4 overflow-y-auto pr-1">
                  <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl space-y-3.5">
                    <span className="text-xs font-black text-white uppercase tracking-wider block border-b border-slate-800 pb-1.5">
                      1. Escolha o Veículo do Catálogo
                    </span>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Caminhão</label>
                      <select
                        value={marketingSelectedTruckId}
                        onChange={(e) => {
                          setMarketingSelectedTruckId(e.target.value);
                          setMarketingGeneratedCopy('');
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {trucks.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.marca} {t.modelo} - R$ {t.preco.toLocaleString('pt-BR')} ({t.ano})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Tom da Escrita (IA Copywriter)</label>
                      <select
                        value={marketingTone}
                        onChange={(e) => setMarketingTone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="Persuasivo comercial com gatilhos de urgência e escassez">Urgente / Oferta de Oportunidade</option>
                        <option value="Focado em economia, robustez e custo-benefício para frota">Foco em Custo-benefício & Trabalho</option>
                        <option value="Emocional, contando a história do caminhoneiro e valorizando a conquista">Emocional / Conquista da Estrada</option>
                        <option value="Texto curto, direto ao ponto e otimizado para status de WhatsApp">Curto e Objetivo (WhatsApp Status)</option>
                      </select>
                    </div>

                    <button
                      onClick={handleGenerateMarketingCopy}
                      disabled={isMarketingCopyLoading || !marketingSelectedTruckId}
                      className={`w-full font-black text-xs py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                        isMarketingCopyLoading
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/10'
                      }`}
                    >
                      <Sparkles size={14} className={isMarketingCopyLoading ? 'animate-spin' : ''} />
                      <span>{isMarketingCopyLoading ? 'Gerando Copy com Gemini...' : 'Gerar Copy com IA'}</span>
                    </button>
                  </div>

                  {/* Gerador de Poster Gráfico Canvas */}
                  <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl space-y-3.5">
                    <span className="text-xs font-black text-white uppercase tracking-wider block border-b border-slate-800 pb-1.5">
                      2. Baixar Encarte Gráfico (Instagram)
                    </span>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Gere um encarte visual de alta qualidade do caminhão pronto para publicar no seu Instagram ou WhatsApp.
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setMarketingBannerLayout('instagram')}
                        className={`flex-1 text-[10px] font-black py-2 rounded-lg border transition-all cursor-pointer ${
                          marketingBannerLayout === 'instagram'
                            ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Post Quadrado (1:1)
                      </button>
                      <button
                        onClick={() => setMarketingBannerLayout('stories')}
                        className={`flex-1 text-[10px] font-black py-2 rounded-lg border transition-all cursor-pointer ${
                          marketingBannerLayout === 'stories'
                            ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Stories/WhatsApp (9:16)
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        const targetTruck = trucks.find(t => t.id === marketingSelectedTruckId);
                        if (!targetTruck) return;

                        // Criar Canvas temporário para desenhar em alta definição
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        if (!ctx) return;

                        const isStories = marketingBannerLayout === 'stories';
                        canvas.width = 1080;
                        canvas.height = isStories ? 1920 : 1080;

                        // 1. Fundo Gradiente Escuro Super Premium
                        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
                        gradient.addColorStop(0, '#0f172a'); // slate-900
                        gradient.addColorStop(0.5, '#020617'); // slate-950
                        gradient.addColorStop(1, '#064e3b'); // emerald-950
                        ctx.fillStyle = gradient;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);

                        // Desenhar círculos decorativos em neon
                        ctx.fillStyle = 'rgba(16, 185, 129, 0.08)'; // Emerald opacity
                        ctx.beginPath();
                        ctx.arc(canvas.width, 0, 450, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.fillStyle = 'rgba(59, 130, 246, 0.05)'; // Blue opacity
                        ctx.beginPath();
                        ctx.arc(0, canvas.height, 600, 0, Math.PI * 2);
                        ctx.fill();

                        // 2. Título do Portal no topo
                        ctx.fillStyle = '#10b981'; // Emerald
                        ctx.font = 'bold 36px sans-serif';
                        ctx.fillText('CAMINHÕES À VENDA', 80, isStories ? 150 : 110);

                        ctx.fillStyle = '#94a3b8'; // Slate-400
                        ctx.font = '500 22px sans-serif';
                        ctx.fillText('Portal Oficial de Anúncios Rodoviários', 80, isStories ? 190 : 150);

                        // Desenhar uma linha decorativa
                        ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
                        ctx.lineWidth = 5;
                        ctx.beginPath();
                        ctx.moveTo(80, isStories ? 220 : 180);
                        ctx.lineTo(350, isStories ? 220 : 180);
                        ctx.stroke();

                        // 3. Imagem do Veículo (Simular imagem desenhando um card estiloso ou puxando a foto real)
                        const drawCardAndTexts = () => {
                          const startY = isStories ? 300 : 240;
                          const cardHeight = isStories ? 1000 : 500;
                          
                          // Desenha fundo do card do caminhão
                          ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
                          ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
                          ctx.lineWidth = 3;
                          // Card redondo
                          const x = 80;
                          const y = startY;
                          const w = canvas.width - 160;
                          const r = 28;
                          ctx.beginPath();
                          ctx.roundRect ? ctx.roundRect(x, y, w, cardHeight, r) : ctx.rect(x, y, w, cardHeight);
                          ctx.fill();
                          ctx.stroke();

                          // Título do Caminhão
                          ctx.fillStyle = '#ffffff';
                          ctx.font = 'bold 56px sans-serif';
                          ctx.fillText(`${targetTruck.marca} ${targetTruck.modelo}`.toUpperCase(), 120, startY + 90);

                          // Badges (Ano / KM / Estado)
                          const drawBadge = (label: string, value: string, badgeX: number, badgeY: number) => {
                            ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
                            ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
                            ctx.lineWidth = 1.5;
                            const bW = 270;
                            const bH = 85;
                            const bR = 14;

                            ctx.beginPath();
                            ctx.roundRect ? ctx.roundRect(badgeX, badgeY, bW, bH, bR) : ctx.rect(badgeX, badgeY, bW, bH);
                            ctx.fill();
                            ctx.stroke();

                            ctx.fillStyle = '#94a3b8';
                            ctx.font = 'bold 16px sans-serif';
                            ctx.fillText(label.toUpperCase(), badgeX + 25, badgeY + 32);

                            ctx.fillStyle = '#ffffff';
                            ctx.font = 'bold 24px sans-serif';
                            ctx.fillText(value, badgeX + 25, badgeY + 62);
                          };

                          const badgeStartY = startY + 160;
                          drawBadge('Ano Modelo', String(targetTruck.ano), 120, badgeStartY);
                          drawBadge('Quilometragem', `${targetTruck.km.toLocaleString('pt-BR')} km`, 425, badgeStartY);
                          drawBadge('Localização', `${targetTruck.estado.toUpperCase()}`, 730, badgeStartY);

                          // Preço Gigante
                          ctx.fillStyle = '#fbbf24'; // Dourado Amber-400
                          ctx.font = 'bold 82px sans-serif';
                          ctx.fillText(`R$ ${targetTruck.preco.toLocaleString('pt-BR')}`, 120, startY + 340);

                          // Detalhes extras
                          ctx.fillStyle = '#cbd5e1'; // slate-300
                          ctx.font = 'normal 26px sans-serif';
                          const descLine1 = targetTruck.descricao ? targetTruck.descricao.substring(0, 55) : 'Pronto para trabalhar, revisado e com garantia de motor.';
                          const descLine2 = targetTruck.descricao && targetTruck.descricao.length > 55 ? targetTruck.descricao.substring(55, 110) : 'Pneus novos, cabine higienizada e documentação em dia.';
                          ctx.fillText(descLine1, 120, startY + 410);
                          ctx.fillText(descLine2, 120, startY + 460);

                          if (isStories) {
                            // Se for Stories, adiciona informações sobre o QR Code ou contato em área expandida
                            ctx.fillStyle = 'rgba(255,255,255,0.03)';
                            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
                            ctx.beginPath();
                            ctx.roundRect ? ctx.roundRect(120, startY + 530, canvas.width - 240, 400, 20) : ctx.rect(120, startY + 530, canvas.width - 240, 400);
                            ctx.fill();
                            ctx.stroke();

                            ctx.fillStyle = '#10b981';
                            ctx.font = 'bold 30px sans-serif';
                            ctx.fillText('⚡ DIFERENCIAIS DESTE VEÍCULO:', 160, startY + 590);

                            ctx.fillStyle = '#f1f5f9';
                            ctx.font = '500 24px sans-serif';
                            ctx.fillText('✓ Procedência e Histórico 100% garantidos', 160, startY + 660);
                            ctx.fillText('✓ Financiamento bancário facilitado nas melhores taxas', 160, startY + 720);
                            ctx.fillText('✓ Aceita troca por veículo ou implemento', 160, startY + 780);
                            ctx.fillText('✓ Pronto para faturamento e entrega imediata', 160, startY + 840);
                          }
                        };

                        drawCardAndTexts();

                        // 4. Rodapé de Contato (WhatsApp)
                        const footerY = canvas.height - 140;
                        ctx.fillStyle = '#10b981';
                        ctx.beginPath();
                        ctx.roundRect ? ctx.roundRect(80, footerY - 50, canvas.width - 160, 130, 24) : ctx.rect(80, footerY - 50, canvas.width - 160, 130);
                        ctx.fill();

                        ctx.fillStyle = '#ffffff';
                        ctx.font = 'bold 38px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillText(`ENTRE EM CONTATO VIA WHATSAPP: ${targetTruck.telefone_whatsapp}`, canvas.width / 2, footerY + 30);
                        ctx.textAlign = 'left'; // Reset

                        // Criar link de download
                        const dataUrl = canvas.toDataURL('image/png');
                        const link = document.createElement('a');
                        link.download = `anuncio-${targetTruck.marca}-${targetTruck.modelo}-${marketingBannerLayout}.png`;
                        link.href = dataUrl;
                        link.click();
                        
                        addDeviceLog('success', `Marketing: Encarte de vendas baixado no formato ${marketingBannerLayout} com sucesso!`, 'Marketing Banner');
                        triggerPushToast('Imagem Salva! 🖼️', 'O encarte gráfico foi exportado para downloads.');
                      }}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer border border-slate-700 shadow-sm"
                    >
                      <Download size={14} />
                      <span>Exportar Arte do Post (PNG)</span>
                    </button>
                  </div>
                </div>

                {/* Lado Direito: Preview da Copy e Visualizações */}
                <div className="lg:col-span-7 flex flex-col border border-slate-800/80 bg-slate-950 rounded-2xl overflow-hidden min-h-[350px] lg:min-h-0 flex-1 relative">
                  
                  <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center shrink-0">
                    <span className="font-mono text-[10px] font-bold text-slate-400 font-sans">Preview do Post / Material Publicitário</span>
                    {marketingGeneratedCopy && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(marketingGeneratedCopy);
                          triggerPushToast('Copiado! 📋', 'Texto da propaganda copiado com sucesso.');
                          addDeviceLog('success', 'Propaganda gerada copiada para a área de transferência', 'Marketing');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <Copy size={11} />
                        <span>Copiar Copy</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 p-5 overflow-y-auto max-h-[380px] scrollbar-thin scrollbar-thumb-slate-800 animate-fadeIn">
                    {!marketingGeneratedCopy ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-16 text-slate-500 space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <Megaphone size={24} className="animate-pulse" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-300">Copy de Vendas Inteligente</p>
                          <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed mt-1">
                            Clique em "Gerar Copy com IA" no painel ao lado. O Gemini analisará a ficha do caminhão e escreverá o anúncio com gatilhos mentais ideais.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 text-xs leading-relaxed text-slate-300 select-text font-medium">
                        <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex items-start gap-2.5">
                          <div className="bg-emerald-600/10 text-emerald-400 p-2 rounded-lg shrink-0">
                            <Sparkles size={16} />
                          </div>
                          <div>
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest block">Copywriting por Gemini IA</span>
                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Criada com base no tom comercial de alto impacto.</p>
                          </div>
                        </div>
                        
                        <div className="border-t border-slate-900 pt-3 space-y-3">
                          {marketingGeneratedCopy.split('\n').map((line, lIdx) => {
                            if (line.startsWith('### ')) {
                              return <h4 key={lIdx} className="text-white font-black text-xs border-b border-slate-800 pb-1 mt-4 font-display">{line.replace('### ', '')}</h4>;
                            }
                            if (line.startsWith('## ')) {
                              return <h3 key={lIdx} className="text-emerald-400 font-black text-sm border-b border-slate-800 pb-1 mt-5 font-display">{line.replace('## ', '')}</h3>;
                            }
                            if (line.startsWith('# ')) {
                              return <h2 key={lIdx} className="text-emerald-300 font-black text-base border-b border-emerald-500/20 pb-1 mt-6 font-display">{line.replace('# ', '')}</h2>;
                            }
                            return (
                              <p key={lIdx} className="whitespace-pre-wrap text-slate-300 font-medium animate-fadeIn">
                                {line}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 border-t border-slate-900 bg-slate-900/60 px-4 py-2.5 flex items-center justify-between text-[10px]">
                    <div className="text-slate-400 font-medium flex items-center gap-1.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Encarte visual e copy prontos para divulgar em canais oficiais de venda.</span>
                    </div>
                    {marketingGeneratedCopy && (
                      <button
                        onClick={() => {
                          const targetTruck = trucks.find(t => t.id === marketingSelectedTruckId);
                          if (!targetTruck) return;
                          const link = `https://wa.me/${targetTruck.telefone_whatsapp}?text=${encodeURIComponent(
                            `Olá! Veja o anúncio do meu caminhão:\n\n${marketingGeneratedCopy.substring(0, 800)}...`
                          )}`;
                          window.open(link, '_blank');
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-black text-[10px] uppercase transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>Enviar p/ WhatsApp</span>
                        <ChevronRight size={10} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </section>
        )}

      </main>

      {/* RODAPÉ DO DEV PANEL */}
      <footer className="bg-slate-950 border-t border-slate-950 px-6 py-3.5 text-center text-xs text-slate-500 font-medium shrink-0 flex flex-col sm:flex-row justify-between items-center">
        <span>Caminhões à Venda S/A © 2026. Todos os direitos reservados.</span>
        <span className="mt-1 sm:mt-0 bg-slate-900 px-3 py-1 rounded-full text-[10px] text-slate-400 border border-slate-800">Desenvolvido com React Native, Expo Router e Supabase</span>
      </footer>
    </div>
  );
}
