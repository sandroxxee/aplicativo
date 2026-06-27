import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Bell, CheckCircle, Clock, Heart, MessageSquare } from 'lucide-react-native';

interface NotificationItem {
  id: string;
  type: 'approved' | 'whatsapp_click' | 'expire_warning' | 'favorite';
  title: string;
  body: string;
  date: string;
  read: boolean;
}

// Histórico local simulado de notificações recebidas pelo push do Expo
const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    type: 'whatsapp_click',
    title: 'Novo contato recebido!',
    body: 'Um caminhoneiro clicou em "Falar no WhatsApp" no seu anúncio do Volvo FH 540.',
    date: 'Hoje, 10:15',
    read: false,
  },
  {
    id: '2',
    type: 'approved',
    title: 'Anúncio Aprovado!',
    body: 'Seu anúncio do Scania R 450 foi verificado e já está disponível para milhares de compradores.',
    date: 'Ontem, 16:30',
    read: true,
  },
  {
    id: '3',
    type: 'expire_warning',
    title: 'Seu anúncio vai expirar',
    body: 'O anúncio do reboque Bitrem Guerra expira em 3 dias. Renove para continuar no topo.',
    date: '23 de Jun, 09:00',
    read: true,
  },
];

export default function NotificacoesScreen() {
  const getIcon = (type: string) => {
    switch (type) {
      case 'approved':
        return <CheckCircle size={20} color="#10b981" />;
      case 'whatsapp_click':
        return <MessageSquare size={20} color="#16a34a" />;
      case 'expire_warning':
        return <Clock size={20} color="#f59e0b" />;
      default:
        return <Bell size={20} color="#1877f2" />;
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Cabeçalho */}
      <View className="bg-white pt-12 pb-4 px-4 border-b border-slate-100">
        <Text className="text-xl font-black text-slate-800">Minhas Notificações</Text>
        <Text className="text-xs text-slate-400 font-medium">Alertas sobre seus anúncios e ofertas</Text>
      </View>

      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.7}
            className={`flex-row p-4 rounded-2xl mb-3 border ${
              item.read 
                ? 'bg-white border-slate-100' 
                : 'bg-blue-50/40 border-blue-100'
            }`}
          >
            <View className="mr-3.5 mt-0.5">
              {getIcon(item.type)}
            </View>
            <View className="flex-1">
              <View className="flex-row justify-between items-start">
                <Text className={`text-sm ${item.read ? 'font-semibold text-slate-800' : 'font-extrabold text-slate-900'}`}>
                  {item.title}
                </Text>
                {!item.read && (
                  <View className="w-2 h-2 bg-blue-600 rounded-full ml-1" />
                )}
              </View>
              <Text className="text-xs text-slate-500 mt-1 leading-normal">
                {item.body}
              </Text>
              <Text className="text-[10px] text-slate-400 font-bold mt-2 font-mono">
                {item.date}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
