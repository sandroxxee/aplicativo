import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#1877f2' }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Início', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home" size={24} color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="anunciar" 
        options={{ 
          title: 'Anunciar', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="plus-circle" size={24} color={color} /> 
        }} 
      />
    </Tabs>
  );
}