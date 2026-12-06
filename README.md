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

- `index.html` — estrutura: Início, Loja, Mentoria, Serviços, Contato, Minha conta / AVA, carrinho, checkout e chatbot Luna.
- `styles.css` — visual responsivo e acessível (roxo/dourado/verde-água).
- `data.js` — **todos os produtos, preços e capítulos editáveis aqui**.
- `app.js` — carrinho, contas, AVA, serviços e chatbot (só localStorage).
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
- **Chatbot Luna:** botão flutuante "Luna". Respostas por regras/keywords sobre produtos,
  preços, mentoria, serviços, entrega, pagamento, contato e como criar conta.

## IA integrada (Luna)

Hoje a Luna responde por regras/keywords, sem custo e sem chave de API.
Para IA de verdade, o site já está preparado:

1. Crie uma conta no provedor de IA que preferir (OpenAI, Google Gemini ou Anthropic) e gere uma chave de API.
2. Crie um pequeno backend (ex.: uma função serverless na Vercel/Netlify, ou um servidor Node) que recebe `{ mensagem, historico }`, chama o provedor com a chave guardada em variável de ambiente no servidor e devolve `{ resposta: "..." }`.
3. Em `data.js`, no `IA_CONFIG`, coloque `habilitada: true`, o provedor, o modelo e o `endpoint` do seu backend.

Nunca coloque a chave de API no `data.js`, no `app.js` ou em qualquer arquivo do repositório: ele é público e a chave seria roubada. A IA real tem custo por uso, conforme o provedor e o modelo. Se o backend falhar ou não estiver configurado, a Luna volta sozinha para as respostas por regras.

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
