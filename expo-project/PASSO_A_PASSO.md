y# 🚀 Passo a Passo para Gerar seu APK

Eu já configurei os ícones, permissões de câmera/galeria e o sistema de build para você. Agora, siga estes 3 comandos no terminal (dentro da pasta `expo-project`):

### 1. Instalar a ferramenta de build (se não tiver)
```bash
npm install -g eas-cli
```

### 2. Fazer login na sua conta Expo
```bash
eas login
```

### 3. Gerar o arquivo APK (Link para download)
```bash
eas build --platform android --profile preview
```

---

### 💡 O que eu fiz:
1. **Ícones e Splash**: Recuperei os logos do projeto Android e configurei no Expo.
2. **Permissões**: Ativei Câmera, Galeria e Notificações no `app.json`.
3. **EAS Config**: Criei o `eas.json` configurado para gerar um arquivo `.apk` instalável diretamente.
4. **Supabase**: Verifiquei que as chaves já estão no código, o app deve conectar automaticamente.

**Qualquer erro no terminal, cole aqui que eu resolvo na hora!**
