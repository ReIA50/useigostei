# UseiGostei — Project Specifications & Technical Audit
**Versão:** 1.0.0
**Status do Projeto:** MVP em Desenvolvimento
**Data do Audit:** 18/04/2026

---

## 1. ANÁLISE DO REPOSITÓRIO
O projeto segue uma arquitetura moderna dividindo responsabilidades entre frontend, backend e automação.

- **`/backend`**: API FastAPI em Python com arquitetura baseada em módulos.
  - `main.py`: Ponto de entrada e configuração de middlewares (CORS, Auth).
  - `modules/`: Contém a lógica de negócio separada por domínio (clicks, partners, products, etc).
  - `database.py`: Interface de conexão com o Supabase.
- **`/frontend`**: Aplicação Next.js utilizando App Router e TypeScript.
  - `src/app`: Rotas da aplicação (Dashboard, Admin, Auth).
  - `src/components`: Componentes UI baseados em Radix UI e Lucide.
- **`/database`**: Scripts de infraestrutura de dados.
  - `migrations/`: Definição do esquema SQL e políticas de RLS.
- **`AUDIT_DIAGNOSTICO_v1.0.0.md`**: Relatório de status atual.
- **Raiz**: Configurações de ambiente, arquivos de workflow n8n (JSON) e documentação estratégica (PDF).

---

## 2. BACKEND (FastAPI)
- **Endpoints Existentes**:
  - `/auth/`: Login e gestão de usuários parceiros.
  - `/partners/`: CRUD de parceiros e consulta de slugs/tracking IDs.
  - `/products/`: Listagem e gestão de ASINs.
  - `/go/{asin}`: Router de redirecionamento.
  - `/clicks/`: Métricas de cliques e histórico.
  - `/reports/`: Upload e processamento de CSVs da Amazon.
  - `/payouts/`: Gestão de pagamentos e aprovações.
- **Router `/go/{asin}`**: **IMPLEMENTADO**.
- **Lógica de Tracking de Clique**: **IMPLEMENTADO**. Registra `partner_id`, `asin`, `device`, `ip_hash` e `source`.
- **Lógica de Cookie (Last Click)**: **IMPLEMENTADO**. Cookie `ug_partner` com validade de 30 dias.
- **Integração com Banco**: **IMPLEMENTADO** via Supabase (PostgreSQL).

---

## 3. FRONTEND (Next.js)
- **Páginas Existentes**:
  - `/login`: Autenticação.
  - `/dashboard`: Visão geral de métricas.
  - `/clicks`: Detalhamento de tráfego.
  - `/orders`: Pedidos reconciliados.
  - `/payouts`: Histórico de pagamentos.
  - `/products`: Catálogo de produtos/ASINs.
  - `/reports`: Upload de relatórios Amazon.
- **Dashboard Admin**: **IMPLEMENTADO** (compartilha componentes do dashboard do parceiro com controles adicionais de visibilidade baseados em role).
- **Tela de Parceiros**: **IMPLEMENTADO** (acesso administrativo).
- **Tela de Produtos**: **IMPLEMENTADO**.
- **Tela de Relatórios**: **IMPLEMENTADO**.

---

## 4. BANCO DE DADOS (Supabase)
### Tabelas Principais:
- `partners`: Armazena dados cadastrais e o `tracking_id` Amazon (Tag).
- `partner_users`: Contas de login vinculadas a parceiros.
- `products`: Catálogo de ASINs ativos no sistema.
- `clicks`: Tabela de alta volumetria para rastreio de acessos.
- `amazon_reports`: Histórico de arquivos CSV importados.
- `amazon_orders`: Pedidos individuais extraídos dos relatórios.
- `payouts`: Acumulado de comissões por parceiro/período.

### Relacionamentos:
- **Partners ↔ Products**: Atualmente sem relacionamento direto (N:N via Clicks).
- **Partners ↔ Clicks**: **EXISTE** (`partner_id`).
- **Partners ↔ Orders**: **EXISTE** (`partner_id` resolvido via `tracking_id`).
- **Orders ↔ Payouts**: **EXISTE** (`report_id/partner_id`).

---

## 5. TRACKING E ATRIBUIÇÃO
- **Salva Clique?**: Sim, persistência em banco via `clicks` table.
- **Identificação via URL?**: Sim, através do parâmetro `?ref={slug}` ou `?ref={tracking_id}`.
- **Persistência Cookie?**: Sim, a validade de 30 dias é reiniciada a cada novo clique atribuído.
- **Lógica Last-Click?**: Sim, o sistema prioriza o clique mais recente para definir o `tracking_id` na URL de redirecionamento.

---

## 6. IMPORTAÇÃO AMAZON
- **Fluxo CSV**: **IMPLEMENTADO**. Suporta `.csv` e `.tsv`.
- **Tratamento de Dados**: Normaliza valores monetários e trata variações de cabeçalhos de colunas da Amazon.
- **Vínculo Tracking ID**: **IMPLEMENTADO**. Resolve automaticamente o parceiro buscando a Tag Amazon correspondente na linha do relatório.

---

## 7. CÁLCULO DE COMISSÃO
- **Regra Implementada**: `Valor Comissionável (Amazon) * Taxa de Comissão (Parceiro)`.
- **Faixas de Revenue Share (Tiers)**: **NÃO IMPLEMENTADO**.
- **Onde acontece?**: No Backend (`modules/payouts/service.py`).

---

## 8. DASHBOARD
- **Métricas Presentes**: Cliques Totais, Pedidos Conciliados, Taxa de Conversão, Receita (Comissões).
- **O que falta**:
  - Filtros temporais dinâmicos (Hoje/Semana/Mês).
  - Gráficos de performance (Tráfego vs Conversão).
  - Status detalhado de cada Payout (Aguardando Amazon).

---

## 9. N8N / AUTOMAÇÕES
- **Integração Pronta**: **NÃO IMPLEMENTADO** (existem rascunhos de JSON, mas sem conexão via código).
- **Conexão WordPress**: **NÃO IMPLEMENTADO**.
- **Geração de Conteúdo**: **NÃO IMPLEMENTADO** (está no roadmap de automação).

---

## 10. GAPS DO MVP
### [PRONTO]
- Sistema de Redirecionamento Inteligente.
- Atribuição Last Click persistente.
- Processamento de CSV da Amazon Associados.
- Relatório de Pedidos Conciliados.

### [PARCIAL]
- Dashboard Admin (faltam ferramentas de gestão de disputa e alteração manual).
- Gestão de Payouts (o cálculo ocorre, mas o controle de status é manual).

### [NÃO EXISTE / NÃO IMPLEMENTADO]
- **Revenue Share Tiers** (Faixas de comissão progressiva).
- **Trigger de Automação SEO** (Botão para gerar review no WordPress).
- **Onboarding Automatizado** (Fluxo de signup do parceiro).
- **Exportação de Relatórios**.

---

## 11. PRÓXIMOS PASSOS (TOP 10 PRIORIDADES)

### CRÍTICO (Bloqueia Operação)
1. **Lógica de Tiers (Revenue Share)**: Criar sub-tabelas ou campos para definir faixas de comissão dinâmicas.
2. **Fluxo de Signup**: Implementar página de registro público para parceiros.
3. **Segurança de Payout**: Adicionar verificação de dois fatores ou aprovação manual obrigatória para dados bancários.
4. **Resiliência do Parser**: Adicionar logs detalhados para falhas em linhas de CSV não reconhecidas.

### IMPORTANTE (Melhora Operação)
5. **Gatilho N8N**: Expor endpoint no backend para o dashboard frontend disparar a criação de conteúdo.
6. **DateRange Picker**: Implementar filtro de datas global no frontend.
7. **Detalhamento de Comissão**: Mostrar ao parceiro o cálculo exato de cada linha de pedido (Transparência).
8. **Status de Repasse**: Interface para o parceiro anexar NF ou confirmar recebimento.

### OPCIONAL (Escala)
9. **Integração API Amazon**: Automotizar a busca de ASINs sem depender de upload manual de catálogo.
10. **Gráficos Avançados**: Implementar Dashboards visuais com bibliotecas como Recharts.
