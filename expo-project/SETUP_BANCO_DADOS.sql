-- 🚀 SCRIPT DE CONFIGURAÇÃO DO BANCO DE DADOS (SUPABASE)
-- Copie e cole este código no SQL Editor do seu painel Supabase

-- 1. Criar Tabela de Anúncios
create table if not exists public.anuncios (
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

-- 2. Habilitar Segurança (RLS)
alter table public.anuncios enable row level security;

-- 3. Criar Políticas de Acesso (Segurança)
drop policy if exists "Anúncios aprovados são públicos" on public.anuncios;
create policy "Anúncios aprovados são públicos" on public.anuncios
for select using (status = 'approved');

drop policy if exists "Usuários autenticados podem inserir" on public.anuncios;
create policy "Usuários autenticados podem inserir" on public.anuncios
for insert with check (auth.uid() = user_id);

drop policy if exists "Usuários podem editar seus anúncios" on public.anuncios;
create policy "Usuários podem editar seus anúncios" on public.anuncios
for update using (auth.uid() = user_id);

-- 4. Inserir alguns dados de teste (Opcional)
insert into public.anuncios (titulo, descricao, preco, marca, modelo, ano, km, categoria, estado, cidade, status, fotos, telefone_whatsapp, verificado)
values
('Scania R450 2020', 'Excelente estado, único dono.', 550000, 'Scania', 'R450', 2020, 150000, 'truck', 'SP', 'São Paulo', 'approved', ARRAY['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d'], '11999999999', true),
('Volvo FH 540 2022', 'Completo, revisado em concessionária.', 780000, 'Volvo', 'FH 540', 2022, 50000, 'truck', 'PR', 'Curitiba', 'approved', ARRAY['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7'], '41988888888', true);
