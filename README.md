# UseiGostei Partner Router — MVP

Sistema de gestão de parceiros afiliados para reviews da Amazon em Next.js e FastAPI.

## Estrutura do Projeto

- `/frontend`: Next.js 16 (App Router, Tailwind, shadcn/ui)
- `/backend`: FastAPI (Python 3.11+, Pydantic v2, Supabase Client)
- `/database`: Migrações SQL e Seeds para Supabase

## Pré-requisitos

1. **Supabase**: Tenha um projeto no Supabase criado.
2. **Python 3.11+**
3. **Node.js 18+**

## Configuração do Banco de Dados

1. No SQL Editor do Supabase, execute o conteúdo de:
   - `database/migrations/001_initial_schema.sql`
   - `database/seeds/seed.sql`

## Configuração Local

### Backend

1. Entre na pasta: `cd backend`
2. Crie um ambiente virtual: `python -m venv venv`
3. Ative o ambiente:
   - Windows: `venv\Scripts\activate`
   - Unix/Mac: `source venv/bin/activate`
4. Instale as dependências: `pip install -r requirements.txt`
5. Crie seu `.env` baseado no `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *Preencha SUPABASE_URL e SUPABASE_SERVICE_KEY.*
6. Rode o servidor: `uvicorn main:app --reload`

### Frontend

1. Entre na pasta: `cd frontend`
2. Instale as dependências: `npm install`
3. Crie seu `.env.local` baseado no `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   *Defina um IRON_SESSION_PASSWORD forte (32 chars).*
4. Rode o servidor: `npm run dev`

## Phase 6 — Amazon Reports & Payouts (Novidade)

O sistema agora processa relatórios de ganhos da Amazon para atribuir comissões automáticas aos parceiros.

### Como Testar o Pipeline de Pagamentos:

1. **Upload de Relatório**:
   - Vá em **Relatórios Amazon**.
   - Use o arquivo `backend/seed_amazon_report.csv` para teste.
   - O sistema irá processar as linhas e mapear os `Tracking IDs` para os parceiros cadastrados.

2. **Verificar Pedidos**:
   - Vá na página **Pedidos** para ver as linhas individuais processadas.
   - Pedidos com `Tracking ID` desconhecido aparecerão como "Não mapeado".

3. **Gerenciar Pagamentos**:
   - Vá em **Pagamentos**.
   - Os valores acumulados por parceiro e por período aparecerão como **Aguardando Amazon** (Status: `pending_amazon`).
   - Clique em **Aprovar** para mover para **Aprovado para Pagar**.
   - Clique em **Pagar**, insira uma referência de transação (ex: ID do PIX) para marcar como **Pago**.

## Credenciais de Teste (Seed)

- **Admin**: `admin@useigostei.com.br` / `admin123`
- **Parceiro**: `joao@blogtechreviews.com.br` / `partner123`

## Funcionalidades Core (MVP)

- **Auth Admin**: Acesso restrito para gestão do sistema.
- **Router**: `/go/{asin}` (Atribuição Last-Click, Cookie 30 dias).
- **Tracking**: Registro em tempo real de cliques por parceiro/produto.
- **Gestão**: Cadastro de parceiros e produtos associados a ASINs.
- **Reconciliação**: Upload de CSV da Amazon e match por Tracking ID.
- **Payouts**: Cálculo automático de comissão, aprovação e marcação de pagamento.
- **Frontend**: Dashboard premium e relatórios simplificados.

> [!NOTE]
> Funcionalidades como Log de Auditoria, Campanhas, Integrações e Portal do Parceiro foram removidas do escopo inicial para agilizar o lançamento do MVP, mas o código base permanece disponível no repositório.
