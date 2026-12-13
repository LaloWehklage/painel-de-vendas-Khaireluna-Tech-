# Khaireluna Tech — Loja (primeira versão)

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
- `api/checkout.js` — checkout somado do Mercado Pago (Checkout Pro): cria a
  preferência com todos os itens e quantidades do carrinho, com preços
  validados no servidor, e devolve o `init_point` para o cliente pagar uma
  vez só, com o total somado. Requer a variável de ambiente
  `MP_ACCESS_TOKEN` na Vercel (token criado no painel de desenvolvedores do
  Mercado Pago; nunca no código, no GitHub ou no chat). Sem o token, a loja
  volta para os links de pagamento por produto.
- `assets/mara-logo.svg` — logo completa da Mara (lua dourada + circuitos, com o nome MARA).
- `manifest.webmanifest` e `sw.js` — a Mara é um PWA (app instalável): manifest com nome, ícones 192/512 e início em `chat.html`; service worker cacheia a interface para abrir rápido e offline (o Gemini precisa de rede). Para instalar no Android: abra o site no Chrome, toque nos três pontos e em “Instalar app” / “Adicionar à tela inicial”.
- `chat.html` — página da Mara em tela cheia, estilo ChatGPT: abre em nova aba ao clicar na Mara, com a saudação “Sou a Mara, assistente de Lalowehklage, como posso te ajudar?” e histórico salvo no navegador.
- A Mara executa ordens: além de responder, ela age na loja — adiciona/remove produtos do carrinho, mostra o carrinho, registra interesse em e-books em breve, salva anotações e marca capítulos no AVA, solicita orçamentos, abre seções da loja, cria contas e finaliza pedidos orientando a pagar o total somado do carrinho, uma vez só, pelo Mercado Pago. Fora da loja, ela escreve textos e códigos, explica, resume e traduz, como o Gemini, o ChatGPT e a Muse. O backend (`api/chat.js`) devolve `{resposta, acao}` e o `chat.html` executa a ação no navegador. O que ela NÃO faz: confirmar pagamento, enviar e-mails, apagar contas ou pedir senhas, chaves, cartões e dados bancários.
- `assets/mara-icon.svg` — ícone da Mara, usado no botão do chat, no cabeçalho do chat e como favicon.
- `assets/mara-logo.png` e `assets/mara-icon.webp` — versões em imagem da logo, geradas para download (não entram no deploy por serem binárias).
- `README.md` — este arquivo.

## O que cada seção faz

- **Início:** apresentação da marca, destaques e chamada para a loja e para criar conta.
- **Loja:** busca + filtros (Todos, E-books, Jogos, Mentoria, Serviços, Em breve),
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
- **Carrinho / checkout:** alterar quantidade, remover, total. Pagamento real
  via Mercado Pago (Pix ou cartão): “Comprar agora” usa o link de cada
  produto (`linkPagamento` em `data.js`) e finalizar o carrinho soma todos
  os itens e quantidades num pagamento único (`api/checkout.js`, preços
  validados no servidor; requer `MP_ACCESS_TOKEN` na Vercel). Sem o token,
  o checkout mostra os links por produto como alternativa. O pedido é
  registrado como “Aguardando pagamento no Mercado Pago” e o PDF é enviado
  por e-mail após a confirmação do pagamento. Mentoria mensal e serviços
  sob consulta não entram no pagamento online: são combinados por
  e-mail/orçamento.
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

## Produtos e preços

Catálogo aprovado em 2026-12-12. Na loja só e-books e produtos digitais em
PDF; a versão impressa dos livros é vendida no Clube dos Autores
(https://clubedeautores.com.br/books/search?where=books-search&what=Lalowehklage+).
A compra direta no site é mais barata que no Clube dos Autores.
Ajuste preços e links de pagamento (`linkPagamento`, Mercado Pago) em `data.js`.

| Produto | Preço |
|---|---:|
| Python no Google Colab — E-book | R$ 37,90 |
| Inteligência Artificial e Análise de Dados — E-book | R$ 79,90 |
| Pacote Programação Completa (e-books Python + IA) | R$ 99,90 |
| UNO da Programação — 72 cartas (PDF) | R$ 39,90 |
| Expansão UNO HTML, CSS e Banco de Dados — 36 cartas (PDF) | R$ 19,90 |
| Kit UNO Completo — 108 cartas (PDF) | R$ 49,90 |
| Baralho Khaireluna Tech — 52 cartas + 2 coringas (PDF) | R$ 39,90 |
| Calendário Mágico Tecnológico 2027 (PDF + 12 wallpapers) | R$ 29,90 |
| Pequenos Magos do Código — livro de colorir e programar, 7 a 12 anos (PDF) | R$ 49,90 |
| Mentoria individual — 1 hora | R$ 149,90 |
| Mentoria mensal — acompanhamento | R$ 397,00/mês |
| Aula particular avulsa — 1 hora | R$ 99,90 |
| Consultoria de IA — 1 hora | R$ 199,90 |
| Criação de site profissional | A partir de R$ 990, sob consulta |
| Programa / sistema sob medida | Sob consulta |
| Automação e assistente de voz / IoT | Sob consulta |
| Assistente virtual para empresas | Sob consulta |

Em breve, sem preço: e-books de JavaScript, HTML e CSS, Criação Web, Jogos
no ensino de programação e IA na programação, e o kit de personalizados.

Dados reais usados: livro “Python no Google Colab” — 79 páginas, 22 capítulos,
22 projetos, 176 exercícios. Baralho — 52 cartas + 2 coringas, tamanho pôquer,
naipes Lâminas Lunares, Corações de Cristal, Sóis de Circuito e Cajados do Éter.

## Dados salvos (localStorage)

Tudo fica só no navegador do usuário, sem servidor:

- `khaireluna_users` — contas criadas neste navegador (senha guardada como hash simples de demonstração, **não é segurança real**)
- `khaireluna_session` — sessão atual
- `khaireluna_cart` — carrinho
- `khaireluna_orders` — pedidos registrados neste navegador
- `khaireluna_progress` — capítulos concluídos por livro
- `khaireluna_notes` — anotações por produto
- `khaireluna_service_requests` — solicitações de serviço
- `khaireluna_interesses` — interesses em e-books “Em breve” (botão “Quero ser avisado”)

Limpar os dados do site no navegador apaga contas, pedidos, progresso e anotações.

## O que ficou pendente (não está nesta versão)

1. **Confirmação automática de pagamento:** o checkout somado do Mercado
   Pago já está implementado (`api/checkout.js`), mas só funciona depois de
   configurar `MP_ACCESS_TOKEN` na Vercel; até lá valem os links por
   produto. A entrega do PDF continua manual, por e-mail, após a
   confirmação. Falta webhook para confirmar e entregar automaticamente, e
   cobrança recorrente para a mentoria mensal.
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
