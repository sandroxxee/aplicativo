import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { ShieldCheck, BadgePercent, Coins, ExternalLink } from 'lucide-react-native';

interface BannerData {
  titulo: string;
  subtitulo: string;
  cta: string;
  link: string;
  icon: React.ReactNode;
  bgClass: string;
}

export const BannerPatrocinado: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);

  const BANNERS: BannerData[] = [
    {
      titulo: "Simule seu Financiamento 💰",
      subtitulo: "Taxas exclusivas para caminhões e pesados com aprovação rápida.",
      cta: "Simular Crédito",
      link: "https://wa.me/5541999998888?text=Olá,%20gostaria%20de%20simular%20o%20financiamento%20de%20um%20caminhão!",
      icon: <Coins size={16} color="#ffffff" />,
      bgClass: "bg-blue-600",
    },
    {
      titulo: "Seguro de Cargas & Caminhão 🛡️",
      subtitulo: "Rastreadores e cobertura completa contra roubo e acidentes.",
      cta: "Fazer Cotação",
      link: "https://wa.me/5541999998888?text=Olá,%20gostaria%20de%20fazer%20uma%20cotação%20de%20seguro%20de%20caminhão!",
      icon: <ShieldCheck size={16} color="#ffffff" />,
      bgClass: "bg-emerald-600",
    },
    {
      titulo: "Pneus Michelin com Desconto 🛞",
      subtitulo: "Compre pneus novos com frete grátis para todo o Brasil.",
      cta: "Ver Ofertas",
      link: "https://wa.me/5541999998888?text=Olá,%20gostaria%20de%20ver%20as%20ofertas%20de%20pneus%20com%20desconto!",
      icon: <BadgePercent size={16} color="#ffffff" />,
      bgClass: "bg-indigo-600",
    }
  ];

  // Rotaciona os banners a cada 8 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % BANNERS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const banner = BANNERS[activeIdx];

  const handlePress = () => {
    Linking.openURL(banner.link);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      className={`p-4 rounded-3xl mb-5 flex-row items-center justify-between shadow-md ${banner.bgClass}`}
    >
      <View className="flex-1 mr-3">
        <View className="flex-row items-center space-x-1.5 mb-1">
          {banner.icon}
          <Text className="text-[8px] font-black text-white/80 uppercase tracking-widest">Patrocinado</Text>
        </View>
        <Text className="text-sm font-black text-white leading-tight">{banner.titulo}</Text>
        <Text className="text-[10px] text-white/90 font-semibold mt-1 leading-normal">
          {banner.subtitulo}
        </Text>
      </View>
      <View className="bg-white/20 border border-white/25 px-3 py-1.5 rounded-2xl flex-row items-center space-x-1">
        <Text className="text-[8px] font-black text-white uppercase tracking-wider">{banner.cta}</Text>
        <ExternalLink size={9} color="#ffffff" />
      </View>
    </TouchableOpacity>
  );
};
