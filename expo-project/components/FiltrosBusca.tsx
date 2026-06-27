import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useAppStore } from '../lib/store';

const CATEGORIAS = [
  'caminhao', 'cavalo_mecanico', 'van', 'pickup',
  'carreta', 'graneleira', 'cacamba', 'bau', 'bitrem',
  'pneus', 'rodas', 'motores', 'cabines', 'lonas', 'pecas_reposicao',
  'oficina', 'guincho', 'autopecas',
  'vagas', 'fretes'
];
const CATEGORIA_LABELS: Record<string, string> = {
  caminhao: '🚛 Caminhões',
  cavalo_mecanico: '🏍️ Cavalos',
  van: '🚐 Vans',
  pickup: '🛻 Pickups',
  carreta: '📦 Carretas',
  graneleira: '🌾 Graneleiras',
  cacamba: '⛏️ Caçambas',
  bau: '📋 Baús',
  bitrem: '🔗 Bitrens',
  pneus: '🛞 Pneus',
  rodas: '⚙️ Rodas',
  motores: '🔧 Motores',
  cabines: '🪟 Cabines',
  lonas: '🏗️ Lonas',
  pecas_reposicao: '🔩 Reposição',
  oficina: '🔨 Oficinas',
  guincho: '🚨 Guinchos',
  autopecas: '🏪 Autopeças',
  vagas: '💼 Vagas',
  fretes: '📋 Fretes'
};
const ESTADOS = ['SP', 'PR', 'SC', 'RS', 'MG', 'RJ', 'GO', 'BA', 'MT', 'MS', 'TO', 'PA', 'MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'ES', 'DF', 'RO', 'AC', 'AM', 'RR', 'AP'];
const MARCAS = ['Scania', 'Volvo', 'Mercedes-Benz', 'MAN', 'DAF', 'Iveco', 'Volkswagen', 'Ford', 'Toyota', 'Hyundai', 'Fiat', 'Renault'];

export const FiltrosBusca: React.FC = () => {
  const { filters, setFilters, resetFilters } = useAppStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [localSearch, setLocalSearch] = useState(filters.busca);

  const handleSearchChange = (text: string) => {
    setLocalSearch(text);
    setFilters({ busca: text });
  };

  const selectCategoria = (cat: string) => {
    const newVal = filters.categoria === cat ? '' : cat;
    setFilters({ categoria: newVal });
  };

  const selectMarca = (brand: string) => {
    const newVal = filters.marca === brand ? '' : brand;
    setFilters({ marca: newVal });
  };

  const selectEstado = (uf: string) => {
    const newVal = filters.estado === uf ? '' : uf;
    setFilters({ estado: newVal });
  };

  const countActiveFilters = () => {
    let count = 0;
    if (filters.categoria) count++;
    if (filters.marca) count++;
    if (filters.estado) count++;
    if (filters.precoMin) count++;
    if (filters.precoMax) count++;
    return count;
  };

  return (
    <View className="px-5 pb-4 bg-white border-b border-slate-100/50 shadow-sm shadow-slate-100/30">
      {/* Barra de Busca Principal */}
      <View className="flex-row space-x-2.5 items-center mt-3">
        <View className="flex-1 flex-row bg-slate-100/55 rounded-2xl px-4 py-3 items-center space-x-2.5">
          <Search size={15} color="#64748b" />
          <TextInput
            value={localSearch}
            onChangeText={handleSearchChange}
            placeholder="Buscar marca, modelo, categoria..."
            placeholderTextColor="#94a3b8"
            className="flex-1 text-slate-800 text-sm font-semibold outline-none"
          />
          {localSearch.length > 0 && (
            <TouchableOpacity onPress={() => handleSearchChange('')}>
              <X size={15} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setModalVisible(true)}
          className={`h-[48px] w-[48px] rounded-2xl justify-center items-center shadow-md ${
            countActiveFilters() > 0 ? 'bg-blue-600 shadow-md shadow-blue-500/20' : 'bg-slate-100/55'
          }`}
        >
          <View className="relative">
            <SlidersHorizontal size={15} color={countActiveFilters() > 0 ? '#ffffff' : '#64748b'} />
            {countActiveFilters() > 0 && (
              <View className="absolute -top-2.5 -right-2.5 bg-red-500 w-4 h-4 rounded-full items-center justify-center border-2 border-white">
                <Text className="text-[8px] font-black text-white leading-none">{countActiveFilters()}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Categorias em Carrossel Horizontal Rápido */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-row mt-3.5"
        contentContainerStyle={{ paddingRight: 20 }}
      >
        {CATEGORIAS.map((cat) => {
          const isSelected = filters.categoria === cat;
          return (
            <TouchableOpacity
              activeOpacity={0.8}
              key={cat}
              onPress={() => selectCategoria(cat)}
              className={`mr-2 px-4.5 py-2.5 rounded-2xl active:scale-95 transition-all duration-150 ${
                isSelected
                  ? 'bg-blue-600 shadow-md shadow-blue-500/15'
                  : 'bg-slate-100/50'
              }`}
            >
              <Text className={`text-[9px] font-black uppercase tracking-widest ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                {CATEGORIA_LABELS[cat] || cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Modal de Filtros Completos */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[85%] p-6">
            <View className="flex-row justify-between items-center pb-4 border-b border-slate-100">
              <Text className="text-xl font-bold text-slate-900">Filtros Avançados</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView className="mt-4" showsVerticalScrollIndicator={false}>
              {/* Categorias */}
              <View className="mb-5">
                <Text className="text-sm font-bold text-slate-800 mb-2">Categoria</Text>
                <View className="flex-row flex-wrap">
                  {CATEGORIAS.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => selectCategoria(cat)}
                      className={`mr-2 mb-2 px-3.5 py-1.5 rounded-lg border ${
                        filters.categoria === cat ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${filters.categoria === cat ? 'text-white' : 'text-slate-600'}`}>
                        {CATEGORIA_LABELS[cat] || cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Marcas */}
              <View className="mb-5">
                <Text className="text-sm font-bold text-slate-800 mb-2">Marca</Text>
                <View className="flex-row flex-wrap">
                  {MARCAS.map((brand) => (
                    <TouchableOpacity
                      key={brand}
                      onPress={() => selectMarca(brand)}
                      className={`mr-2 mb-2 px-3 py-1.5 rounded-lg border ${
                        filters.marca === brand ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Text className={`text-xs font-semibold ${filters.marca === brand ? 'text-white' : 'text-slate-600'}`}>
                        {brand}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Estados */}
              <View className="mb-5">
                <Text className="text-sm font-bold text-slate-800 mb-2">Localização (Estado)</Text>
                <View className="flex-row flex-wrap">
                  {ESTADOS.map((uf) => (
                    <TouchableOpacity
                      key={uf}
                      onPress={() => selectEstado(uf)}
                      className={`mr-2 mb-2 w-12 h-10 rounded-lg border items-center justify-center ${
                        filters.estado === uf ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${filters.estado === uf ? 'text-white' : 'text-slate-600'}`}>
                        {uf}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Faixa de Preço */}
              <View className="mb-5">
                <Text className="text-sm font-bold text-slate-800 mb-2">Faixa de Preço (R$)</Text>
                <View className="flex-row space-x-3">
                  <View className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <Text className="text-[10px] text-slate-400 font-bold uppercase">Mínimo</Text>
                    <TextInput
                      value={filters.precoMin}
                      onChangeText={(val) => setFilters({ precoMin: val })}
                      placeholder="Ex: 100000"
                      keyboardType="numeric"
                      className="text-slate-800 text-sm font-bold outline-none mt-0.5"
                    />
                  </View>
                  <View className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <Text className="text-[10px] text-slate-400 font-bold uppercase">Máximo</Text>
                    <TextInput
                      value={filters.precoMax}
                      onChangeText={(val) => setFilters({ precoMax: val })}
                      placeholder="Ex: 500000"
                      keyboardType="numeric"
                      className="text-slate-800 text-sm font-bold outline-none mt-0.5"
                    />
                  </View>
                </View>
              </View>

              {/* Ordenação */}
              <View className="mb-5">
                <Text className="text-sm font-bold text-slate-800 mb-2.5">Ordenar por</Text>
                <View className="flex-row flex-wrap gap-2">
                  {[
                    { key: 'recentes', label: 'Mais Recentes 📅' },
                    { key: 'preco_asc', label: 'Menor Preço 💰' },
                    { key: 'preco_desc', label: 'Maior Preço 📈' },
                    { key: 'km_asc', label: 'Menor KM 🛣️' }
                  ].map((item) => {
                    const isSelected = (filters.orderBy || 'recentes') === item.key;
                    return (
                      <TouchableOpacity
                        key={item.key}
                        onPress={() => setFilters({ orderBy: item.key })}
                        className={`px-3.5 py-2 rounded-xl border active:scale-95 transition-all ${
                          isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text className={`text-xs font-extrabold ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {/* Ações */}
            <View className="flex-row space-x-3 mt-4 pt-4 border-t border-slate-100">
              <TouchableOpacity
                onPress={() => {
                  resetFilters();
                  setLocalSearch('');
                }}
                className="flex-1 py-3.5 rounded-xl border border-slate-200 items-center bg-white"
              >
                <Text className="text-slate-600 font-bold text-sm">Limpar Tudo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="flex-1 py-3.5 rounded-xl bg-blue-600 items-center shadow-sm active:bg-blue-700"
              >
                <Text className="text-white font-bold text-sm">Aplicar Filtros</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
