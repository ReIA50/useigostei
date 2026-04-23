# 📄 UseiGostei — Arquitetura de Integração com Publishers

## 🎯 Objetivo

Criar uma integração robusta do **UseiGostei** dentro de veículos (publishers), permitindo:

* exibir conteúdo (home + matérias)
* manter navegação interna
* preservar domínio do publisher
* garantir tracking e monetização via afiliados

---

# 🧠 Decisão Estratégica Principal

## Modelo escolhido:

**Microsite White-Label em subpath + fase inicial com script**

### Estrutura final:

```
veiculo.com/useigostei
veiculo.com/useigostei/melhores-air-fryers
veiculo.com/useigostei/melhor-cafeteira
```

---

# 🧩 Arquitetura Geral

## Fluxo do usuário

```
Usuário acessa → veiculo.com/useigostei
→ navega pelas matérias
→ clica em CTA
→ useigostei.com/go/{asin}?ref=publisher
→ Amazon
```

---

# ⚙️ FASES DE IMPLEMENTAÇÃO

## 🚀 FASE 1 — MVP RÁPIDO (Script Embed SPA)

### Objetivo:

Validar UX + navegação + tracking sem depender de infra do publisher

### Implementação:

### Publisher:

```html
<div id="ug-app"></div>

<script
  src="https://useigostei.com/sdk/app.js"
  data-ref="publisher-x"
  data-target="#ug-app"
  async>
</script>
```

### Comportamento:

* carrega home do UseiGostei
* navega entre matérias sem reload
* renderiza conteúdo dentro da página
* CTAs apontam para `/go/{asin}`

---

## 🏗️ FASE 2 — MODELO PROFISSIONAL (Microsite via Subpath)

### Objetivo:

Criar seção real dentro do site do publisher

### URL final:

```
veiculo.com/useigostei
```

---

# 🔧 REQUISITOS TÉCNICOS

## 🧱 Lado Publisher (Veículo)

### 1. Criar rota dedicada:

```
/useigostei
```

### 2. Configurar Reverse Proxy:

* todo tráfego de `/useigostei/*`
  → direcionado para infraestrutura do UseiGostei

### 3. Ajustes necessários:

* CORS
* CSP (Content Security Policy)
* Cache (CDN)
* Headers de segurança

### 4. Definir layout:

Escolher:

* usar header/footer do veículo
* ou layout próprio do UseiGostei

---

## 🧠 Lado UseiGostei

### 1. Frontend completo (obrigatório)

Precisa existir:

* Home
* Listagem de matérias
* Página de artigo
* Categorias (opcional)
* Busca (opcional)

---

### 2. Suporte a subpath

Aplicação deve funcionar em:

```
/useigostei
```

Não apenas na raiz `/`

---

### 3. Rotas públicas

Exemplo:

```
/useigostei
/useigostei/melhores-air-fryers
/useigostei/guias
```

---

### 4. API de conteúdo

Endpoints necessários:

```
GET /api/home
GET /api/articles
GET /api/articles/:slug
GET /api/categories
```

---

### 5. Tracking (CRÍTICO)

Todos os CTAs devem usar:

```
https://useigostei.com/go/{asin}?ref={publisher}&placement={origem}
```

---

# 🧾 ESTRUTURA DE CONTEÚDO

Cada matéria deve conter:

* título
* subtítulo
* imagem de capa
* conteúdo HTML estruturado
* blocos:

  * comparativo
  * produtos
  * FAQ
* CTAs com tracking
* disclaimer afiliado

---

# 🧩 COMPONENTES DO SISTEMA

## 1. Router de afiliado (já existe)

```
/go/{asin}
```

Responsável por:

* salvar clique
* identificar publisher
* setar cookie
* redirecionar para Amazon

---

## 2. SDK Script (fase 1)

Arquivo:

```
/sdk/app.js
```

Responsável por:

* carregar app do UseiGostei
* renderizar conteúdo
* controlar navegação interna

---

## 3. Microsite App (fase 2)

Aplicação completa com:

* rotas
* páginas
* SEO básico
* consumo de API

---

# 📊 TRACKING E DADOS

## O que será rastreado:

* clique
* parceiro (publisher)
* ASIN
* placement (posição)
* session
* device (opcional)

---

# 🚨 GAPS IDENTIFICADOS (DO PROJETO ATUAL)

## Não implementado ainda:

* revenue share por faixa
* onboarding de parceiros
* automação N8N integrada
* exportação de relatórios
* melhorias no dashboard admin

---

# 🎯 PRIORIDADES

## CRÍTICO

* garantir tracking via `/go/{asin}`
* estruturar frontend como microsite
* suportar subpath `/useigostei`

## IMPORTANTE

* API de conteúdo
* melhoria de dashboard
* controle de payout

## FUTURO

* automação SEO (N8N)
* integração WordPress
* multi-marketplace

---

# 🧠 DECISÕES IMPORTANTES

✔ Não usar apenas widget de cards
✔ Não copiar DOM do site inteiro
✔ Não usar apenas iframe para produção

✔ Usar:

* Script SPA para MVP
* Microsite via subpath para produção

---

# 💡 RESUMO EXECUTIVO

O UseiGostei deixará de ser apenas um gerador de links e passará a ser:

> **uma camada de conteúdo monetizável embutida dentro de publishers**

Com isso:

* publishers ganham conteúdo + monetização
* UseiGostei centraliza tracking e operação
* experiência parece nativa para o usuário

---

# 🔥 PRÓXIMO PASSO

1. Validar decisão com sócios
2. Definir Fase 1 (script) ou ir direto para Fase 2
3. Alinhar com time técnico do publisher
4. Iniciar implementação

---
Precisamos integrar o UseiGostei como microsite dentro do domínio.

Para isso:

- liberar chamadas para a API do UseiGostei (CORS)
- permitir scripts externos do UseiGostei via CSP
- configurar cache adequado para evitar conteúdo desatualizado
- garantir que rotas /useigostei não sejam cacheadas indevidamente
- permitir execução de scripts e requisições externas sem bloqueio

Na fase inicial, podemos usar um script embed simples.
Na fase final, precisaremos configurar um reverse proxy para /useigostei.


# ✅ Checklist Técnico — Integração UseiGostei (Microsite)

## 1. Criar rota no domínio

Reservar o path:

```txt
/useigostei
```

---

## 2. Configurar proxy

Regra:

```txt
se URL começa com /useigostei
→ encaminhar para o app do UseiGostei
```

---

## 3. Ajustar cache (CDN)

```txt
/useigostei → pode cachear (curto prazo)
/useigostei/* → pode cachear (conteúdo)
/go/* → NÃO pode cachear
```

---

## 4. Liberar scripts e API (CSP)

Permitir:

```txt
script-src https://useigostei.com
connect-src https://useigostei.com
img-src https://useigostei.com
```

---

## 5. Garantir acesso à API (CORS)

UseiGostei precisa liberar:

```txt
Access-Control-Allow-Origin: dominio-do-veiculo.com
```

---

## 6. Testar fluxo completo

Checklist:

```txt
- acessar /useigostei
- navegar entre páginas
- abrir uma matéria
- clicar no botão
- validar redirect /go/{asin}
```

---

## 🎯 Resultado esperado

```txt
veiculo.com/useigostei
→ carrega home do UseiGostei

veiculo.com/useigostei/materia
→ navegação funcionando

clique em produto
→ passa pelo UseiGostei (/go)
→ vai para Amazon com tracking
```

---
