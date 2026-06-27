import React from 'react';
import { TouchableOpacity, Text, Linking, Platform, Alert } from 'react-native';
import { MessageSquare } from 'lucide-react-native';

interface BotaoWhatsAppProps {
  telefone: string;
  modeloVeiculo: string;
  onPressWebhook?: () => void; // Para disparar push notifications ou registrar interesse
}

export const BotaoWhatsApp: React.FC<BotaoWhatsAppProps> = ({ telefone, modeloVeiculo, onPressWebhook }) => {
  const handlePress = async () => {
    // Dispara webhook ou registro local se fornecido
    if (onPressWebhook) {
      onPressWebhook();
    }

    // Formata o número de telefone removendo caracteres especiais
    const numeroLimpo = telefone.replace(/\D/g, '');
    const mensagem = encodeURIComponent(`Olá! Vi seu anúncio no Caminhões à Venda e tenho interesse no ${modeloVeiculo}.`);
    
    // Suporta link direto ou esquema do app
    const url = `https://wa.me/55${numeroLimpo}?text=${mensagem}`;

    try {
      const suportado = await Linking.canOpenURL(url);
      if (suportado || Platform.OS === 'web') {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'WhatsApp não encontrado',
          'Não conseguimos abrir o WhatsApp diretamente no seu dispositivo. Copie o telefone do vendedor ou tente novamente.'
        );
      }
    } catch (err) {
      console.log('Erro ao abrir WhatsApp:', err);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="bg-emerald-600 active:bg-emerald-700 py-4 px-6 rounded-xl flex-row items-center justify-center space-x-2.5 shadow-sm shadow-emerald-600/10"
      accessibilityLabel={`Botão falar no WhatsApp sobre o caminhão ${modeloVeiculo}`}
    >
      <MessageSquare size={20} color="#ffffff" fill="#ffffff" />
      <Text className="text-white text-base font-black tracking-wide uppercase">
        Falar no WhatsApp
      </Text>
    </TouchableOpacity>
  );
};
