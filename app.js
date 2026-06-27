import React, { useState, useRef } from 'react';
import { View, TextInput, Button, Text, FlatList, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { GoogleGenerativeAI } from '@google/generative-ai';

// 1. Inicializa a IA usando a chave que está no arquivo .env
const ai = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY);

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [carregando, setCarregando] = useState(false);
  
  // useRef guarda a sessão do chat invisível para a tela não recarregar
  const chatRef = useRef(null);

  // 2. Função para criar o chat apenas uma vez
  const iniciarOuObterChat = () => {
    if (!chatRef.current) {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      chatRef.current = model.startChat({
        history: [], // O histórico começa vazio, o Gemini o atualiza automaticamente
      });
    }
    return chatRef.current;
  };

  const enviarMensagem = async () => {
    if (!prompt.trim()) return;

    const textoUsuario = prompt;
    setPrompt(''); // Limpa a caixa de texto
    
    // Mostra a mensagem do usuário na tela imediatamente
    setMessages((prev) => [...prev, { id: Date.now().toString(), text: textoUsuario, isUser: true }]);
    setCarregando(true);

    try {
      const chat = iniciarOuObterChat();
      
      // 3. chat.sendMessage envia a mensagem e já salva o contexto na sessão
      const result = await chat.sendMessage(textoUsuario);
      const response = await result.response;
      const textoResposta = response.text();

      // Mostra a resposta do Gemini na tela
      setMessages((prev) => [...prev, { id: Date.now().toString(), text: textoResposta, isUser: false }]);
    } catch (error) {
      console.error("Erro no chat:", error);
      setMessages((prev) => [...prev, { id: Date.now().toString(), text: "Erro ao comunicar com a IA.", isUser: false }]);
    } finally {
      setCarregando(false);
    }
  };

  // 4. Desenha o balão azul para o usuário e cinza para o Gemini
  const renderizarMensagem = ({ item }) => (
    <View style={[styles.balao, item.isUser ? styles.balaoUsuario : styles.balaoIA]}>
      <Text style={[styles.texto, item.isUser ? styles.textoUsuario : styles.textoIA]}>
        {item.text}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderizarMensagem}
        contentContainerStyle={styles.listaMensagens}
      />
      
      {carregando && <ActivityIndicator style={styles.loading} size="small" color="#007BFF" />}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Escreva algo..."
          value={prompt}
          onChangeText={setPrompt}
        />
        <Button title="Enviar" onPress={enviarMensagem} disabled={carregando || !prompt} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  listaMensagens: { padding: 15 },
  balao: { padding: 12, borderRadius: 10, marginVertical: 5, maxWidth: '80%' },
  balaoUsuario: { backgroundColor: '#007BFF', alignSelf: 'flex-end', borderBottomRightRadius: 0 },
  balaoIA: { backgroundColor: '#e0e0e0', alignSelf: 'flex-start', borderBottomLeftRadius: 0 },
  texto: { fontSize: 16 },
  textoUsuario: { color: '#fff' },
  textoIA: { color: '#333' },
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, marginRight: 10 },
  loading: { marginVertical: 10 }
});