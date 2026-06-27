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
        return (
          <View className="w-10 h-10 bg-emerald-50 border border-emerald-100/50 rounded-xl items-center justify-center">
            <CheckCircle size={18} color="#10b981" />
          </View>
        );
      case 'whatsapp_click':
        return (
          <View className="w-10 h-10 bg-green-50 border border-green-100/50 rounded-xl items-center justify-center">
            <MessageSquare size={18} color="#16a34a" />
          </View>
        );
      case 'expire_warning':
        return (
          <View className="w-10 h-10 bg-amber-50 border border-amber-100/50 rounded-xl items-center justify-center">
            <Clock size={18} color="#f59e0b" />
          </View>
        );
      default:
        return (
          <View className="w-10 h-10 bg-blue-50 border border-blue-100/50 rounded-xl items-center justify-center">
            <Bell size={18} color="#1877f2" />
          </View>
        );
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Cabeçalho */}
      <View className="bg-white pt-12 pb-3.5 px-5 border-b border-slate-100">
        <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Alertas do sistema 🔔</Text>
        <Text className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Minhas Notificações</Text>
      </View>

      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            className={`flex-row p-4 rounded-3xl mb-3.5 border items-start ${
              item.read 
                ? 'bg-white border-slate-100/80 shadow-sm shadow-slate-100/50' 
                : 'bg-blue-50/20 border-blue-100 shadow-sm'
            }`}
          >
            <View className="mr-3.5">
              {getIcon(item.type)}
            </View>
            <View className="flex-1">
              <View className="flex-row justify-between items-start">
                <Text className={`text-sm pr-2 ${item.read ? 'font-black text-slate-800' : 'font-black text-slate-900'}`}>
                  {item.title}
                </Text>
                {!item.read && (
                  <View className="w-2 h-2 bg-blue-600 rounded-full mt-1.5" />
                )}
              </View>
              <Text className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">
                {item.body}
              </Text>
              <Text className="text-[9px] text-slate-400 font-extrabold mt-2.5 font-mono">
                {item.date}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
