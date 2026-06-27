# Caminhões à Venda - Mobile App (Expo & React Native)

Este é o aplicativo mobile oficial para a plataforma **Caminhões à Venda** (caminhoesavenda.com), construído com **Expo (React Native)**, **TypeScript**, **Zustand**, **React Query** e **Tailwind CSS via NativeWind**.

O aplicativo consome o mesmo banco de dados **Supabase** do site Next.js existente, mantendo os dados de anúncios, usuários e fotos sincronizados em tempo real.

---

## 🚀 Como Executar o Projeto Localmente

### 1. Pré-requisitos
- **Node.js** v18+ instalado.
- **Expo Go** instalado no seu celular (para testes rápidos em ambiente físico) ou um emulador (iOS/Android) configurado no seu computador.

### 2. Instalar Dependências
Navegue até a pasta do aplicativo e execute o comando:
```bash
npm install
# ou
yarn install
```

As dependências principais adicionadas são:
- `expo-router`: Navegação moderna baseada em arquivos
- `@tanstack/react-query`: Cache de dados e queries inteligentes
- `zustand`: Gerenciamento de estado global leve
- `nativewind`: Tailwind CSS nativo para React Native
- `expo-image-picker`: Upload de imagens da galeria/câmera
- `expo-notifications`: Push notifications integradas com EAS
- `@supabase/supabase-js`: Integração com o banco de dados Supabase

### 3. Configurar as Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto mobile:
```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto-supabase.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=seu-anon-key-publico-do-supabase
```

### 4. Iniciar o Servidor de Desenvolvimento Expo
```bash
npx expo start
```
Escaneie o QR Code gerado com o aplicativo da câmera do seu celular (iOS) ou via app **Expo Go** (Android) para rodar o projeto na hora!

---

## 🗄️ Estrutura do Banco de Dados Supabase (PostgreSQL)

O aplicativo foi projetado para consumir a tabela `anuncios` já existente no seu Supabase. Caso precise recriar ou validar a estrutura do banco, use as queries SQL abaixo no editor do Supabase Dashboard:

### 1. Tabela de Anúncios (`anuncios`)
```sql
create table public.anuncios (
  id uuid default gen_random_uuid() primary key,
  titulo text not null,
  descricao text,
  preco numeric not null,
  marca text not null,
  modelo text not null,
  ano integer not null,
  km integer default 0,
  cor text,
  motor text,
  cambio text,
  categoria text check (categoria in ('truck', 'carreta', 'bitruck', 'implemento')),
  estado varchar(2) not null,
  cidade text not null,
  status text default 'pending' check (status in ('pending', 'approved', 'expired')),
  fotos text[] default array[]::text[],
  telefone_whatsapp text not null,
  verificado boolean default false,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Ativar RLS (Row Level Security)
alter table public.anuncios enable row level security;

-- Políticas de Acesso
create policy "Anúncios aprovados são públicos" on public.anuncios
  for select using (status = 'approved');

create policy "Usuários autenticados podem inserir seus anúncios" on public.anuncios
  for insert with check (auth.uid() = user_id);

create policy "Usuários podem modificar seus próprios anúncios" on public.anuncios
  for update using (auth.uid() = user_id);
```

### 2. Bucket de Mídia (Supabase Storage)
No Supabase Storage, crie um bucket público chamado:
- **`fotos-anuncios`**

Certifique-se de configurar a política de acesso (Storage Policies) para permitir que usuários autenticados realizem upload na pasta `anuncios/` do bucket.

---

## 📱 Compilando e Publicando nas Lojas (Google Play e Apple App Store)

Para gerar os pacotes de distribuição (.apk / .aab para Android e .ipa para iOS), recomendamos o **EAS Build (Expo Application Services)**, que realiza toda a compilação na nuvem de forma prática.

### 1. Instalar a CLI do EAS globalmente
```bash
npm install -g eas-cli
```

### 2. Fazer Login na sua conta Expo
```bash
eas login
```

### 3. Inicializar a Configuração do EAS
```bash
eas build:configure
```
Este comando criará o arquivo `eas.json` no projeto com as configurações recomendadas de desenvolvimento, homologação e produção.

### 4. Compilar para Android (.aab pronto para Google Play Store)
```bash
eas build --platform android --profile production
```
O Expo gerará um link para download do arquivo `.aab` assinado e pronto para upload no Google Play Console.

### 5. Compilar para iOS (.ipa pronto para Apple App Store)
```bash
eas build --platform ios --profile production
```
*(Requer conta Apple Developer vinculada para geração dos certificados de assinatura, que o próprio EAS gerencia automaticamente)*.

### 6. Enviar Direto para as Lojas (Opcional - EAS Submit)
Você pode configurar o EAS para enviar as builds diretamente para o portal da Apple TestFlight ou Google Play Console:
```bash
eas submit --platform android
# ou
eas submit --platform ios
```
---

Desenvolvido com carinho para o ecossistema **Caminhões à Venda**! 🚛💨
