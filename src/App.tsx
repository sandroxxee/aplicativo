import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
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
  Copy
} from 'lucide-react';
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
  const [whatsappMessages, setWhatsappMessages] = useState<{ sender: 'buyer' | 'seller'; text: string; time: string }[]>([]);
  const [newWhatsappMsg, setNewWhatsappMsg] = useState('');

  // --- ESTADO DO PAINEL DO DESENVOLVEDOR ---
  const [devTab, setDevTab] = useState<'arquivos' | 'database' | 'push' | 'guia'>('arquivos');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [hideDevPanel, setHideDevPanel] = useState(false);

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
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  const handleShareTruck = (truck: TruckType, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const message = `Olhe este caminhão no Caminhões à Venda: ${truck.marca} ${truck.modelo} ${truck.ano} por R$ ${truck.preco.toLocaleString('pt-BR')}. Acesse: caminhoesavenda.com/anuncio/${truck.id}`;
    navigator.clipboard.writeText(message);
    triggerPushToast(
      'Link Copiado!',
      'O link do anúncio foi copiado para a sua área de transferência.'
    );
  };

  const handlePublishTruck = () => {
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
      'Anúncio Enviado! ⏳',
      'Salvo como pendente. Vá em "Supabase DB Admin" na barra lateral para aprovar!'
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
    setChatTruck(truck);
    setNewWhatsappMsg('');
    setWhatsappMessages([
      {
        sender: 'buyer',
        text: `Olá! Vi seu anúncio no Caminhões à Venda e tenho interesse no ${truck.marca} ${truck.modelo}.`,
        time: 'Agora'
      }
    ]);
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

    const updated = [
      ...whatsappMessages,
      { sender: 'buyer' as const, text: newWhatsappMsg, time: 'Agora' }
    ];
    setWhatsappMessages(updated);
    setNewWhatsappMsg('');

    // Responder automaticamente em 2 segundos de forma amigável
    setTimeout(() => {
      setWhatsappMessages(prev => [
        ...prev,
        {
          sender: 'seller',
          text: `Olá, parceiro da estrada! Tudo ótimo. O ${chatTruck.marca} ${chatTruck.modelo} está sim disponível. Ele está revisado e com documentação em dia. O que gostaria de saber mais sobre ele?`,
          time: 'Agora'
        }
      ]);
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

  // --- EFEITO PARA CARREGAR DADOS DO SUPABASE REAL ---
  useEffect(() => {
    fetchTrucks();
  }, []);

  // --- FUNÇÃO PARA PUXAR ANÚNCIOS DO SITE REAL ---
  const fetchAdsFromSite = async () => {
    setRefreshing(true);
    try {
      const useProxy = typeof window !== 'undefined' && 
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      const url = useProxy 
        ? '/api-proxy/api/anuncios' 
        : 'https://www.caminhoesavenda.com/api/anuncios';
      const response = await fetch(url);
      const data = await response.json();

      if (data && data.trucks) {
        // Mapeia o formato do site para o formato do nosso App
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
        triggerPushToast('Site Sincronizado! 🌐', `${mappedTrucks.length} anúncios importados do site.`);
      }
    } catch (err: any) {
      console.error('Erro ao buscar do site:', err);
      triggerPushToast('Erro no Site ❌', 'Não foi possível ler os anúncios de caminhoesavenda.com');
    } finally {
      setRefreshing(false);
    }
  };

  const fetchTrucks = async () => {
    setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('anuncios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro Supabase:', error);
        await fetchAdsFromSite(); // Tenta o site como fallback
        return;
      }

      if (data && data.length > 0) {
        setTrucks(data);
        triggerPushToast('Dados Sincronizados ✅', `${data.length} anúncios carregados.`);
      } else {
        // Se o banco estiver vazio, tenta carregar do site automaticamente
        await fetchAdsFromSite();
      }
    } catch (err: any) {
      triggerPushToast('Erro Fatal 💀', err.message);
      await fetchAdsFromSite();
    } finally {
      setRefreshing(false);
    }
  };

  const handleApproveTruck = async (id: string) => {
    const { error } = await supabase
      .from('anuncios')
      .update({ status: 'approved' })
      .eq('id', id);

    if (!error) {
      setTrucks(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
      triggerPushToast('Anúncio Aprovado! ✅', 'O anúncio agora está público no Feed.');
    } else {
      alert('Erro ao aprovar: ' + error.message);
    }
  };

  const handleDeleteTruck = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este anúncio?')) return;

    const { error } = await supabase
      .from('anuncios')
      .delete()
      .eq('id', id);

    if (!error) {
      setTrucks(prev => prev.filter(t => t.id !== id));
      triggerPushToast('Anúncio Excluído 🗑️', 'O registro foi removido do Supabase.');
    }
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
      {/* HEADER DO PORTAL */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0 shadow-lg shrink-0">
        <div className="flex items-center space-x-3.5">
          <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-600/10">
            <Truck size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-black tracking-tight text-white">Caminhões à Venda</span>
              <span className="bg-blue-600/20 text-blue-400 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">Mobile Dev</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Ambiente de Testes Reativo do Aplicativo Expo / Supabase</p>
          </div>
        </div>

        {/* Módulos do sistema */}
        <div className="flex flex-wrap gap-2.5 items-center">
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Expo SDK 51.0</span>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-400">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span>Supabase Auth & Storage</span>
          </div>
          <button
            onClick={() => setHideDevPanel(!hideDevPanel)}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-black transition-all shadow-md shadow-blue-600/10 cursor-pointer"
          >
            {hideDevPanel ? 'Mostrar Painel Dev' : 'Ocultar Painel Dev'}
          </button>
        </div>
      </header>

      {/* PAINEL CENTRAL DIVIDIDO */}
      <main className={`flex-1 flex flex-col lg:flex-row p-4 lg:p-6 gap-6 overflow-hidden ${hideDevPanel ? 'justify-center items-center' : ''}`}>
        
        {/* COLUNA ESQUERDA: SIMULADOR DE SMARTPHONE */}
        <section className={`shrink-0 flex justify-center items-center transition-all ${hideDevPanel ? 'w-full max-w-[440px] py-4' : 'w-full lg:w-[420px]'}`}>
          
          <div className="relative w-[370px] h-[780px] bg-slate-950 rounded-[50px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border-[6px] border-slate-800 flex flex-col overflow-hidden">
            {/* Câmera Traseira / Ilha do Alto-falante no celular */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center space-x-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800"></div>
              <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
            </div>

            {/* Barra de Status Interna do Celular */}
            <div className="h-6 flex justify-between items-center px-6 text-[10px] font-bold text-slate-400 shrink-0 select-none z-40 bg-white">
              <span>13:12</span>
              <div className="flex items-center space-x-1">
                <span>5G</span>
                <div className="w-5 h-2.5 border border-slate-400 rounded-sm p-0.5 flex items-center">
                  <div className="h-full w-4/5 bg-slate-500 rounded-xs"></div>
                </div>
              </div>
            </div>

            {/* TELA INTERATIVA DO CELULAR */}
            <div className="flex-1 bg-slate-50 text-slate-800 rounded-[34px] overflow-hidden flex flex-col relative android-device">
              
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
                      <span className="text-[10px] font-black bg-emerald-700 text-white px-2 py-0.5 rounded-full uppercase">WhatsApp</span>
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
                          placeholder="Buscar marca, modelo..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setFilters(prev => ({ ...prev, busca: e.target.value }));
                          }}
                          className="bg-transparent border-none text-xs w-full focus:outline-none font-medium text-slate-800 placeholder-slate-400"
                        />
                        {searchQuery && (
                          <button onClick={() => { setSearchQuery(''); setFilters(prev => ({ ...prev, busca: '' })); }}>
                            <X size={12} className="text-slate-400" />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => setShowFiltersModal(true)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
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
                              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors shadow-xs"
                            >
                              <ChevronLeft size={18} />
                            </button>
                            <button
                              onClick={() => setActiveDetailPhotoIdx(prev => prev === truck.fotos.length - 1 ? 0 : prev + 1)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors shadow-xs"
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
                            // Simula abrir galeria com fotos de caminhões variadas
                            const mockPhotos = [
                              'https://images.unsplash.com/photo-1591768793355-74d7189607f7?auto=format&fit=crop&w=800&q=80',
                              'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80',
                              'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
                              'https://images.unsplash.com/photo-1501700490688-43354122474f?auto=format&fit=crop&w=800&q=80'
                            ];
                            const nextPhoto = mockPhotos[uploadedPhotos.length % mockPhotos.length];
                            setUploadedPhotos(prev => [...prev, nextPhoto]);
                            triggerPushToast('Simulação de Galeria 📸', 'Nova foto de veículo adicionada.');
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
                              <div key={truck.id} className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center justify-between shadow-xs">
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

        {!hideDevPanel && (
          /* COLUNA DIREITA: DEV DASHBOARD / PANEL */
          <section className="flex-1 bg-slate-950 rounded-3xl border border-slate-800 p-5 flex flex-col min-h-[400px] lg:min-h-0 overflow-hidden shadow-2xl">
          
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
              onClick={() => setDevTab('push')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
                devTab === 'push'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Bell size={14} />
              <span>📢 Expo Push Tester</span>
            </button>
            <button
              onClick={() => setDevTab('guia')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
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
                    onClick={fetchAdsFromSite}
                    className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-colors"
                  >
                    <RefreshCw size={12} />
                    <span>Importar do Site</span>
                  </button>
                  <button
                    onClick={fetchTrucks}
                    className="flex-1 sm:flex-none bg-slate-800 hover:bg-slate-700 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-colors"
                  >
                    <RefreshCw size={12} />
                    <span>Sincronizar Supabase</span>
                  </button>
                  <button
                    onClick={handleGenerateAIListing}
                    disabled={generatingAI}
                    className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-colors"
                  >
                    <Sparkles size={12} className={generatingAI ? 'animate-spin' : ''} />
                    <span>{generatingAI ? 'Gerando...' : 'Gerar Anúncio IA'}</span>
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
