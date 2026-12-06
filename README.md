# Khaireluna Tech — Loja (primeira versão)

Loja estática em português (pt-BR), por Lalo Alex Aron Schuetzler (Lalowehklage).
Identidade: magia + tecnologia + medieval — roxo, dourado e verde-água, lua e circuitos.
Sem imagens externas e sem emojis: lua, estrelas e circuitos são CSS/SVG.

## Como abrir

Abra `index.html` no navegador (duplo clique) ou sirva a pasta com um servidor
estático, por exemplo:

```bash
cd khaireluna-loja
python3 -m http.server 8000
# depois abra http://localhost:8000
```

Não há build, dependências nem backend.

## Arquivos

- `index.html` — estrutura: Início, Loja, Mentoria, Serviços, Contato, Minha conta / AVA, carrinho, checkout e chatbot Mara.
- `styles.css` — visual responsivo e acessível (roxo/dourado/verde-água).
- `data.js` — **todos os produtos, preços e capítulos editáveis aqui**.
- `app.js` — carrinho, contas, AVA, serviços e chatbot (só localStorage).
- `api/chat.js` — backend gratuito da Mara (Gemini, plano gratuito), para deploy na Vercel.
- `assets/mara-logo.svg` — logo completa da Mara (lua dourada + circuitos, com o nome MARA).
- `manifest.webmanifest` e `sw.js` — a Mara é um PWA (app instalável): manifest com nome, ícones 192/512 e início em `chat.html`; service worker cacheia a interface para abrir rápido e offline (o Gemini precisa de rede). Para instalar no Android: abra o site no Chrome, toque nos três pontos e em “Instalar app” / “Adicionar à tela inicial”.
- `chat.html` — página da Mara em tela cheia, estilo ChatGPT: abre em nova aba ao clicar na Mara, com a saudação “Sou a Mara, assistente de Lalowehklage, como posso te ajudar?” e histórico salvo no navegador.
- A Mara executa ordens: além de responder, ela age na loja — adiciona/remove produtos do carrinho, mostra o carrinho, registra interesse em e-books em breve, salva anotações e marca capítulos no AVA, solicita orçamentos, abre seções da loja, cria contas e finaliza pedidos (simulação Pix). Fora da loja, ela escreve textos e códigos, explica, resume e traduz, como o Gemini, o ChatGPT e a Muse. O backend (`api/chat.js`) devolve `{resposta, acao}` e o `chat.html` executa a ação no navegador. O que ela NÃO faz: pagamento real (o Mercado Pago ainda não foi ligado — o checkout é simulação), enviar e-mails, apagar contas ou pedir senhas, chaves, cartões e dados bancários.
- `assets/mara-icon.svg` — ícone da Mara, usado no botão do chat, no cabeçalho do chat e como favicon.
- `assets/mara-logo.png` e `assets/mara-icon.webp` — versões em imagem da logo, geradas para download (não entram no deploy por serem binárias).
- `README.md` — este arquivo.

## O que cada seção faz

- **Início:** apresentação da marca, destaques e chamada para a loja e para criar conta.
- **Loja:** busca + filtros (Todos, E-books, Livros impressos, Mentoria, Físico, Serviços),
  detalhes de cada produto, adicionar ao carrinho.
- **Mentoria:** mentoria individual de 1h e mentoria mensal, com explicação de como funciona.
- **Em breve:** e-books de JavaScript, HTML e CSS, Criação Web, Jogos no ensino de programação e IA — com selo “Em breve”, sem preço e sem botão de compra; o botão “Quero ser avisado” registra o interesse neste navegador.
- **Serviços:** sites, programas/sistemas e automação/voz/IoT, mais formulário de orçamento
  (tipo, descrição, prazo). A solicitação é salva localmente e gera um resumo com botão
  `mailto:` para `lalowehklage@gmail.com`.
- **Contato:** e-mail `lalowehklage@gmail.com`. Não há WhatsApp/telefone publicado.
- **Minha conta / AVA:** criar conta (nome, e-mail, senha), entrar/sair.
  Depois do login aparece o AVA com:
  - progresso por livro (22 capítulos marcáveis de “Python no Google Colab”),
  - anotações salvas por produto,
  - lista de pedidos feitos neste navegador.
- **Carrinho / checkout:** alterar quantidade, remover, total. Checkout simulado com Pix:
  mostra um código Pix **fictício/placeholder** e registra o pedido como
  “Aguardando pagamento (simulação Pix)”. Nenhum pagamento real é feito.
- **Chatbot Mara:** botão flutuante "Mara". Sem backend, responde por regras/keywords sobre produtos,
  preços, mentoria, serviços, entrega, pagamento, contato e como criar conta. Com o backend
  gratuito ligado (abaixo), responde com o Gemini gratuito.

## IA integrada (gratuita) — Mara com Gemini

A Mara já vem configurada para a versão gratuita: `IA_CONFIG` em `data.js` usa
provedor `gemini`, modelo `gemini-3.5-flash-lite` e endpoint `/api/chat`.
Sem backend, ela responde por regras/keywords, sem custo. Com o backend ligado,
ela responde com o Gemini (plano gratuito) e, se falhar, volta sozinha para as regras.

Para ligar a versão gratuita, em 3 passos:

1. **Chave gratuita do Gemini:** entre no Google AI Studio, crie uma chave de API
   gratuita (plano gratuito, sem cartão). Guarde a chave — ela não vai para o chat
   nem para o repositório.
2. **Deploy gratuito na Vercel:** importe este repositório na Vercel (plano gratuito)
   e publique. O arquivo `api/chat.js` vira a função `/api/chat` automaticamente.
   No GitHub Pages o `/api/chat` não existe — é preciso a Vercel (ou outro host
   com funções serverless) para a IA funcionar.
3. **Variável de ambiente:** na Vercel, em Settings > Environment Variables,
   crie `GEMINI_API_KEY` com a chave do passo 1. Opcional: `GEMINI_MODEL` para
   trocar o modelo Flash. Faça o redeploy.

Nunca coloque a chave de API no `data.js`, no `app.js`, no `api/chat.js` ou em
qualquer arquivo do repositório: ele é público e a chave seria roubada. O plano
gratuito do Gemini tem limites de uso e pode usar os dados para melhorar os
produtos do Google — para uso com dados sensíveis, use o plano pago.

## Produtos e preços — PLACEHOLDERS

**Atenção: nenhum preço abaixo é definitivo. Ajuste em `data.js`.**

| Produto | Preço inicial |
|---|---:|
| Python no Google Colab — E-book | R$ 47,90 (antes R$ 67,90) |
| Python no Google Colab — Livro impresso | R$ 89,90 (antes R$ 119,90) |
| Baralho Khaireluna Tech — 52 cartas + 2 coringas | R$ 129,90 |
| Mentoria individual — 1 hora | R$ 149,90 |
| Mentoria mensal — acompanhamento | R$ 397,00/mês (antes R$ 497,00) |
| Criação de site — sob consulta | Sob consulta |
| Programa / sistema sob medida — sob consulta | Sob consulta |
| Automação e assistente de voz / IoT — sob consulta | Sob consulta |

Dados reais usados: livro “Python no Google Colab” — 79 páginas, 22 capítulos,
22 projetos, 176 exercícios. Baralho — 52 cartas + 2 coringas, tamanho pôquer,
naipes Lâminas Lunares, Corações de Cristal, Sóis de Circuito e Cajados do Éter.

## Dados salvos (localStorage)

Tudo fica só no navegador do usuário, sem servidor:

- `khaireluna_users` — contas criadas neste navegador (senha guardada como hash simples de demonstração, **não é segurança real**)
- `khaireluna_session` — sessão atual
- `khaireluna_cart` — carrinho
- `khaireluna_orders` — pedidos (simulação)
- `khaireluna_progress` — capítulos concluídos por livro
- `khaireluna_notes` — anotações por produto
- `khaireluna_service_requests` — solicitações de serviço
- `khaireluna_interesses` — interesses em e-books “Em breve” (botão “Quero ser avisado”)

Limpar os dados do site no navegador apaga contas, pedidos, progresso e anotações.

## O que ficou pendente (não está nesta versão)

1. **Pagamento real (Pix):** integrar um provedor real (ex.: Mercado Pago, Stripe, etc.),
   gerar QR Code/Copia e cola de verdade e confirmar o pagamento no servidor.
2. **Backend de contas:** contas, pedidos, progresso e anotações hoje existem só no
   navegador de cada usuário. Para valer em qualquer dispositivo, é preciso um backend
   com banco de dados, autenticação segura e recuperação de senha.
3. **Entrega de produtos digitais e frete de físicos:** links de download, cálculo de
   frete, prazos e rastreio ainda não integrados.
4. **Agendamento de mentoria:** hoje o agendamento é combinado por e-mail após o pedido.
5. **E-mail automático:** o envio de orçamentos hoje usa `mailto:` (abre o e-mail do usuário).

## Enviar ao GitHub

O repositório já criado é `LaloWehklage/painel-de-vendas-Khaireluna-Tech-`
(nome com hífen no final). Para publicar estes arquivos, suba o conteúdo desta pasta
para a branch `main` desse repositório.
