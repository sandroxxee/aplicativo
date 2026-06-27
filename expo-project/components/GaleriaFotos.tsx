import React, { useState } from 'react';
import { View, Text, Image, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

interface GaleriaFotosProps {
  fotos: string[];
}

export const GaleriaFotos: React.FC<GaleriaFotosProps> = ({ fotos }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const screenWidth = Dimensions.get('window').width;

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setActiveIndex(index);
  };

  const safeFotos = fotos && fotos.length > 0 ? fotos : [
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
  ];

  return (
    <View className="relative h-72 w-full bg-slate-900">
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        className="h-full w-full"
      >
        {safeFotos.map((foto, idx) => (
          <View key={idx} style={{ width: screenWidth }} className="h-full justify-center bg-slate-900">
            <Image
              source={{ uri: foto }}
              className="w-full h-full object-cover"
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>

      {/* Indicadores de Página (Pontinhos) */}
      {safeFotos.length > 1 && (
        <View className="absolute bottom-4 left-0 right-0 flex-row justify-center space-x-1.5">
          {safeFotos.map((_, idx) => (
            <View
              key={idx}
              className={`h-2 rounded-full ${
                idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </View>
      )}

      {/* Contador de Fotos */}
      <View className="absolute top-4 right-4 bg-black/60 px-3 py-1 rounded-full">
        <Text className="text-white text-xs font-bold font-mono">
          {activeIndex + 1} / {safeFotos.length}
        </Text>
      </View>
    </View>
  );
};
