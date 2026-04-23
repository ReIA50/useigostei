# Auditoria e Diagnóstico Técnico — UseiGostei
**Versão:** 1.0.0
**Data:** 18/04/2026

## 1. RESUMO DO PROJETO
O UseiGostei é uma plataforma de afiliados para reviews de produtos, focada em rastreamento de cliques, atribuição Last Click e gestão de comissões via integração com relatórios da Amazon.

---

## 2. ANÁLISE DO REPOSITÓRIO
- **Backend (FastAPI)**: Estrutura modular bem definida. Roteamento de cliques e gestão de parceiros operacionais.
- **Frontend (Next.js)**: Interface moderna com App Router. Dashboards para parceiro e admin unificados.
- **Banco de Dados (Supabase)**: Esquema relacional completo com suporte a RLS e triggers.
- **Automações (N8N)**: Workflows de SEO e conteúdo presentes como arquivos de configuração, mas sem integração nativa com o backend.

---

## 3. DIAGNÓSTICO POR COMPONENTE

### A. Backend & Router
- **Router `/go/{asin}`**: [IMPLEMENTADO] Funciona com resolução de Tag Amazon via ref param ou cookie.
- **Tracking**: [IMPLEMENTADO] Salva dados de dispositivo, IP (hash) e origem.
- **Atribuição**: [IMPLEMENTADO] Lógica Last-Click de 30 dias funcional.

### B. Gestão de Pedidos (Amazon)
- **Importação CSV**: [IMPLEMENTADO] Parser robusto que associa Tracking ID ao parceiro correspondente.
- **Normalização**: [IMPLEMENTADO] Dados de receita e comissão amazon normalizados na tabela `amazon_orders`.

### C. Comissões e Payouts
- **Cálculo Base**: [IMPLEMENTADO] `comissão_amazon * taxa_parceiro`.
- **Revenue Share Tiers**: [NÃO IMPLEMENTADO] Falta lógica de faixas progressivas.
- **Fluxo de Payout**: [PARCIAL] Registros são gerados (`pending_amazon`), mas sem automação de aprovação ou integração de pagamento.

### D. Interface (Dashboard)
- **Métricas**: [PRONTO] Cliques, pedidos, conversão e receita mostrados em cards.
- **Admin**: [PARCIAL] Visualização de performance de parceiros funcional.
- **Faltando**: Gráficos temporais e filtros avançados de data.

---

## 4. GAPS DO MVP (O que falta?)
1. **Lógica de Tiers**: Implementar faixas de comissão dinâmicas por parceiro.
2. **Trigger SEO**: Botão no dashboard para disparar o workflow de geração de review no n8n.
3. **Autocadastro**: Fluxo de onboarding de parceiros (atualmente apenas manual via DB/Admin).
4. **Relatórios Detalhados**: Exportação de dados e visão granular por produto/campanha.
5. **Integração Wordpess**: Publicação direta do conteúdo gerado pelo sistema.

---

## 5. PRÓXIMOS PASSOS (Priorizados)

### Nível 1: Crítico (Bloqueia Operação)
- [ ] Implementar Tiers de Comissão no `payouts/service.py`.
- [ ] Criar fluxo de Signup/Convite para parceiros.

### Nível 2: Importante (Melhoria de Fluxo)
- [ ] Criar gatilho (Webhook) do Backend para o n8n.
- [ ] Adicionar DatePicker global no Dashboard (Hoje, 7d, 30d, Custom).
- [ ] Implementar tela de Approval de Payouts para Admin.

### Nível 3: Opcional (Escala/UX)
- [ ] Integração com Amazon PA-API para metadados de produto.
- [ ] Gráficos de tendência (Cliques vs Vendas).
