# Squad Performance — Webapp

Interface de chat com o Squad Multidisciplinar de Alta Performance, alimentado pela API da Anthropic (Claude).

---

## Stack

- **Next.js 14** — framework React
- **Vercel** — hospedagem com deploy automático via GitHub
- **Anthropic API** — `claude-sonnet-4-5` com streaming
- **React Markdown** — renderização de respostas formatadas

---

## Setup local

### 1. Clonar o repositório

```bash
git clone https://github.com/SEU_USUARIO/squad-performance.git
cd squad-performance
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` e coloque sua chave da Anthropic:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxx
```

> Onde obter a chave: https://console.anthropic.com/settings/keys

### 4. Rodar localmente

```bash
npm run dev
```

Acesse: http://localhost:3000

---

## Deploy no Vercel (produção)

### Opção A — Via GitHub (recomendado)

1. Suba o código para um repositório no GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: squad performance webapp"
   git remote add origin https://github.com/SEU_USUARIO/squad-performance.git
   git push -u origin main
   ```

2. Acesse https://vercel.com e clique em **"Add New Project"**

3. Conecte sua conta GitHub e selecione o repositório `squad-performance`

4. Em **Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY` = `sk-ant-xxxxxxxxxx`

5. Clique em **Deploy**

6. Cada novo `git push` no GitHub fará um novo deploy automático ✓

### Opção B — Via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

Durante o setup, adicione a variável `ANTHROPIC_API_KEY` quando solicitado.

---

## Estrutura do projeto

```
squad-performance/
├── lib/
│   └── systemPrompt.js     # Contexto do atleta e prompt do Squad
├── pages/
│   ├── _app.js
│   ├── _document.js
│   ├── index.js            # Interface principal
│   └── api/
│       └── chat.js         # Proxy seguro para a API da Anthropic
├── styles/
│   ├── globals.css
│   └── Home.module.css
├── .env.example
├── .gitignore
├── next.config.js
├── package.json
└── README.md
```

---

## Atualizar o perfil do atleta

Edite o arquivo `lib/systemPrompt.js` para:
- Atualizar peso, dados de sono, VO₂máx
- Avançar para a Fase 2 (semanas 5–8)
- Adicionar novos dados do Garmin
- Ajustar cargas e exercícios

Após editar, faça commit e push — o Vercel fará o deploy automaticamente.

---

## Segurança

- A `ANTHROPIC_API_KEY` fica **apenas no servidor** (variável de ambiente no Vercel)
- O cliente (navegador) nunca tem acesso à chave
- O arquivo `.env.local` está no `.gitignore` — nunca será commitado
- Todo o histórico de conversa fica **apenas no navegador** (sem banco de dados)

---

## Personalização

### Trocar o modelo
Em `pages/api/chat.js`, linha `model`:
```js
model: 'claude-opus-4-5',  // mais capaz, mais lento
model: 'claude-haiku-4-5-20251001',  // mais rápido, menor custo
```

### Adicionar autenticação
Instale `next-auth` e adicione proteção de rota em `pages/index.js`.

### Persistir histórico
Integre com Supabase ou Firebase para salvar conversas por usuário.

---

## Licença

Uso pessoal.
