/* Khaireluna Tech — dados da loja (EDITÁVEL)
   Catálogo aprovado em 2026-12-12: na loja só e-books e produtos digitais
   em PDF; a versão impressa dos livros é vendida no Clube dos Autores.
   A compra direta no site é mais barata que no Clube dos Autores.
   Pagamento real via Mercado Pago (Pix/cartão): Comprar agora usa o
   linkPagamento de cada produto e o carrinho soma todos os itens e
   quantidades num pagamento único (api/checkout.js, preços validados
   no servidor). A entrega do PDF é por e-mail após a confirmação do
   pagamento. Mentoria mensal e serviços sob consulta não têm link. */
const SITE = {
  nome: "Khaireluna Tech",
  criador: "Lalowehklage",
  usuario: "Lalowehklage",
  email: "lalowehklage@gmail.com",
  clubeAutores: "https://clubedeautores.com.br/books/search?where=books-search&what=Lalowehklage+",
  avisoDemo: "Pagamento real via Mercado Pago (Pix/cartão), com o total do carrinho somado num pagamento único. Contas, pedidos, progresso e anotações ficam só neste navegador (localStorage)."
};

/* IA integrada (Mara) — VERSÃO GRATUITA (Gemini)
   A Mara responde por regras quando o backend não está disponível.
   Com o backend gratuito ligado, ela usa o Gemini (plano gratuito).
   - habilitada: true, endpoint: "/api/chat" (função em api/chat.js)
   - provedor: "gemini", modelo: "gemini-3.5-flash-lite" (modelo Flash,
     com plano gratuito — confira o plano gratuito atual no
     Google AI Studio e ajuste GEMINI_MODEL no backend se preciso)
   NUNCA coloque chave de API aqui: este repositório é público.
   A chave gratuita do Gemini fica só como variável de ambiente
   GEMINI_API_KEY no servidor (Vercel). O backend recebe
   { mensagem, historico } e devolve { resposta: "..." }. */
/* Login com Google (Google Identity Services)
   GOOGLE_CLIENT_ID é o ID do cliente OAuth 2.0 (Web) criado no Google Cloud
   (não é segredo: ele aparece no HTML). Sem ele, o botão do Google não aparece.
   Criar em: Google Cloud Console > APIs e serviços > Credenciais > Criar credencial
   > ID do cliente OAuth, com origem JavaScript autorizada:
   https://painel-de-vendas-khaireluna-tech.vercel.app */
const GOOGLE_CLIENT_ID = "968486237217-nvduksfg8jqnaqutnii8nokqhtm605ai.apps.googleusercontent.com";

const IA_CONFIG = {
  habilitada: true,
  provedor: "gemini",
  modelo: "gemini-3.5-flash-lite",
  endpoint: "/api/chat",
};

const CHAPTERS_PYTHON = [
  "1. Começo da jornada: o Colab e o primeiro código",
  "2. Variáveis e tipos de dados",
  "3. Entrada e saída de dados",
  "4. Operadores e expressões",
  "5. Condições: if, elif e else",
  "6. Repetições: while",
  "7. Repetições: for",
  "8. Listas",
  "9. Tuplas e dicionários",
  "10. Strings na prática",
  "11. Funções",
  "12. Escopo e boas práticas",
  "13. Tratamento de erros",
  "14. Arquivos: ler e escrever",
  "15. Módulos e bibliotecas",
  "16. Projetos guiados I",
  "17. Projetos guiados II",
  "18. Dados e tabelas no Colab",
  "19. Gráficos simples",
  "20. Automação de tarefas",
  "21. Projeto final",
  "22. Próximos passos e revisão"
];

const PRODUCTS = [
  {
    id: "ebook-python",
    nome: "Python no Google Colab — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: 37.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/1AFCi5G", // Mercado Pago (Pix/cartão)
    linkImpresso: SITE.clubeAutores,
    selo: "Mais vendido",
    descricao: "E-book completo com 79 páginas, 22 capítulos, 22 projetos e 176 exercícios. Aprenda Python do zero, direto no Google Colab, sem instalar nada.",
    detalhes: ["79 páginas", "22 capítulos", "22 projetos", "176 exercícios", "E-book em PDF, compra direta no site (mais barato que no Clube dos Autores)", "Versão impressa no Clube dos Autores"],
    capitulos: CHAPTERS_PYTHON,
  },
  {
    id: "ebook-ia-generativa",
    nome: "Inteligência Artificial e Análise de Dados — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: 79.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/2hF7ySw", // Mercado Pago (Pix/cartão)
    linkImpresso: SITE.clubeAutores,
    selo: "Novo",
    descricao: "Material completo de IA Generativa e análise de dados: 534 páginas, 13 unidades e 300 projetos passo a passo, do iniciante ao avançado.",
    detalhes: ["534 páginas", "13 unidades", "300 projetos (100 iniciantes, 100 intermediários, 100 avançados)", "E-book em PDF, compra direta no site (mais barato que no Clube dos Autores)", "Versão impressa no Clube dos Autores"],
    capitulos: [],
  },
  {
    id: "pacote-python-ia",
    nome: "Pacote Programação Completa — E-books Python + IA",
    categoria: "E-books",
    tipo: "digital",
    preco: 99.90,
    precoAntigo: 117.80,
    linkPagamento: "https://mpago.la/29juSU1", // Mercado Pago (Pix/cartão)
    selo: "Pacote",
    descricao: "Os dois e-books juntos: Python no Google Colab e Inteligência Artificial e Análise de Dados. Separados custam R$ 117,80; no pacote, R$ 99,90.",
    detalhes: ["E-book Python no Google Colab (79 páginas)", "E-book Inteligência Artificial e Análise de Dados (534 páginas)", "E-books em PDF", "Economia de R$ 17,90 em relação aos dois separados"],
    capitulos: [],
  },
  {
    id: "ebook-javascript",
    nome: "JavaScript — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "JavaScript do zero: lógica, DOM, eventos e projetos práticos para a web. Em breve na Khaireluna Tech.",
    detalhes: ["Em breve", "Conteúdo em preparação", "E-book digital", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "ebook-html-css",
    nome: "HTML e CSS — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "HTML e CSS: estrutura, estilo, responsividade e páginas bonitas do zero. Em breve na Khaireluna Tech.",
    detalhes: ["Em breve", "Conteúdo em preparação", "E-book digital", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "ebook-criacao-web",
    nome: "Criação Web — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "Criação Web: do primeiro site à publicação, com HTML, CSS e JavaScript juntos. Em breve na Khaireluna Tech.",
    detalhes: ["Em breve", "Conteúdo em preparação", "E-book digital", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "ebook-jogos-programacao",
    nome: "Jogos no ensino de programação — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "Jogos no ensino de programação: aprenda programando jogos, com lógica, desafios e projetos. Em breve na Khaireluna Tech.",
    detalhes: ["Em breve", "Conteúdo em preparação", "E-book digital", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "ebook-ia",
    nome: "IA na programação — E-book",
    categoria: "E-books",
    tipo: "digital",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "IA (Inteligência Artificial) no ensino de programação: como usar IA para aprender, criar e acelerar projetos, com ética e prática. Em breve na Khaireluna Tech.",
    detalhes: ["Em breve", "Conteúdo em preparação", "E-book digital", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "baralho-khaireluna",
    nome: "Baralho Khaireluna Tech — 52 cartas + 2 coringas (PDF)",
    categoria: "Jogos",
    tipo: "digital",
    preco: 39.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/28kn2yP", // Mercado Pago (Pix/cartão)
    selo: "Edição da casa",
    descricao: "Baralho personalizado com o tema tecnologia e magia, em PDF para imprimir em casa: 52 cartas + 2 coringas, naipes temáticos, versos com lua sobre circuitos. Para jogar, colecionar e presentear.",
    detalhes: ["54 cartas no total", "Tamanho pôquer", "Naipes: Lâminas Lunares, Corações de Cristal, Sóis de Circuito e Cajados do Éter", "2 coringas: Tecno-Mago da Lua e Eclipse", "PDF para imprimir a 100%, em papel 250–300 g/m², e recortar nas linhas tracejadas"],
    capitulos: [],
  },
  {
    id: "uno-programacao",
    nome: "UNO da Programação — 72 cartas (PDF)",
    categoria: "Jogos",
    tipo: "digital",
    preco: 39.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/2ggrKa6", // Mercado Pago (Pix/cartão)
    selo: "Novo",
    descricao: "Jogo de cartas estilo UNO para aprender programação brincando: 72 cartas com conceitos de código, em PDF para imprimir em casa.",
    detalhes: ["72 cartas", "PDF para imprimir a 100%, em papel 250–300 g/m²", "Recortar nas linhas tracejadas", "Para sala de aula, família e estudo"],
    capitulos: [],
  },
  {
    id: "expansao-uno-html-css-bd",
    nome: "Expansão UNO — HTML, CSS e Banco de Dados, 36 cartas (PDF)",
    categoria: "Jogos",
    tipo: "digital",
    preco: 19.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/2NPZRDX", // Mercado Pago (Pix/cartão)
    selo: "Expansão",
    descricao: "Expansão do UNO da Programação com 36 cartas de HTML, CSS e Banco de Dados, em PDF para imprimir em casa.",
    detalhes: ["36 cartas", "Requer o UNO da Programação", "PDF para imprimir a 100%, em papel 250–300 g/m²", "Recortar nas linhas tracejadas"],
    capitulos: [],
  },
  {
    id: "kit-uno-completo",
    nome: "Kit UNO Completo — jogo base + expansão, 108 cartas (PDF)",
    categoria: "Jogos",
    tipo: "digital",
    preco: 49.90,
    precoAntigo: 59.80,
    linkPagamento: "https://mpago.la/2jfZzVp", // Mercado Pago (Pix/cartão)
    selo: "Pacote",
    descricao: "O UNO da Programação completo: jogo base com 72 cartas mais a expansão HTML, CSS e Banco de Dados com 36 cartas. Separados custam R$ 59,80; no kit, R$ 49,90.",
    detalhes: ["108 cartas no total", "Jogo base + expansão", "PDF para imprimir a 100%, em papel 250–300 g/m²", "Recortar nas linhas tracejadas"],
    capitulos: [],
  },
  {
    id: "calendario-magico-2027",
    nome: "Calendário Mágico Tecnológico 2027 (PDF + wallpapers)",
    categoria: "E-books",
    tipo: "digital",
    preco: 29.90,
    precoAntigo: null,
    checkoutOnline: true, // sem link fixo: Comprar agora e carrinho usam o checkout somado
    selo: "Novo",
    descricao: "Um ano inteiro de magia e tecnologia: 12 meses com fases da Lua, sabbats da Roda Sul e feriados, grimório tecnológico mensal com ritual, checklist e notas, o Ritual da Virada 2026 para 2027, a Roda Tech do Ano e o calendário lunar completo de 2027. Bônus: 12 wallpapers para celular, um para cada mês. PDF para imprimir ou usar na tela, na identidade dark da Khaireluna Tech.",
    detalhes: ["PDF de 29 páginas A4", "12 meses com fases da Lua, sabbats da Roda Sul e feriados", "Grimório tecnológico mensal com ritual, checklist e notas", "Ritual da Virada 2026 para 2027 e Roda Tech do Ano", "Bônus: ZIP com 12 wallpapers para celular", "Entrega por e-mail após a confirmação do pagamento"],
    capitulos: [],
  },
  {
    id: "pequenos-magos-do-codigo",
    nome: "Pequenos Magos do Código — livro de colorir e programar (PDF)",
    categoria: "Jogos",
    tipo: "digital",
    preco: 49.90,
    precoAntigo: null,
    checkoutOnline: true, // sem link fixo: Comprar agora e carrinho usam o checkout somado
    selo: "Novo",
    descricao: "500 missões para colorir, desenhar e programar com a Mara e o Khaire, em 10 mundos: Comandos, Algoritmos, Padrões e Loops, Variáveis, Decisões, Funções, Dados, Debug, Jogos e IA. Labirintos, criptogramas, desenho passo a passo, completar o desenho e código de verdade, sempre com o fundamento de pensamento computacional na página e níveis Bronze, Prata e Ouro para cada idade. Para crianças de 7 a 12 anos. Acompanha gabarito para adultos. PDF em A4 paisagem, para imprimir em casa.",
    detalhes: ["Para crianças de 7 a 12 anos", "505 páginas em A4 paisagem", "500 missões em 10 mundos, com chefão por mundo", "Níveis Bronze, Prata e Ouro na mesma página", "Gabarito para adultos com 290 respostas, incluído", "PDF para imprimir em casa, quantas páginas quiser", "Entrega por e-mail após a confirmação do pagamento"],
    capitulos: [],
  },
  {
    id: "kit-personalizados",
    nome: "Kit de personalizados Khaireluna Tech",
    categoria: "Personalizados",
    tipo: "fisico",
    preco: null,
    precoAntigo: null,
    selo: "Em breve",
    emBreve: true,
    descricao: "Camiseta, caneca, garrafa, caderno e adesivos com a arte da Khaireluna Tech. Em breve na loja.",
    detalhes: ["Em breve", "Camiseta, caneca, garrafa, caderno e adesivos", "Preço a definir"],
    capitulos: [],
  },
  {
    id: "mentoria-1h",
    nome: "Mentoria individual — 1 hora",
    categoria: "Mentoria",
    tipo: "mentoria",
    preco: 149.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/32MCSK9", // Mercado Pago (Pix/cartão)
    selo: "Ao vivo",
    descricao: "Uma hora com Lalowehklage para destravar um projeto, revisar código, planejar um site ou tirar dúvidas de Python, Colab e tecnologia.",
    detalhes: ["1 hora ao vivo", "Encontro online", "Pauta definida por você", "Resumo e próximos passos por escrito"],
    capitulos: [],
  },
  {
    id: "mentoria-mensal",
    nome: "Mentoria mensal — acompanhamento",
    categoria: "Mentoria",
    tipo: "mentoria",
    preco: 397.00,
    precoAntigo: 497.00,
    selo: "Acompanhamento",
    descricao: "Acompanhamento por um mês: encontros semanais, revisão de projetos, plano de estudos e suporte para você evoluir com constância.",
    detalhes: ["4 encontros no mês", "Plano de estudos personalizado", "Revisão de projetos", "Suporte entre encontros"],
    capitulos: [],
  },
  {
    id: "aula-particular-avulsa",
    nome: "Aula particular avulsa — 1 hora",
    categoria: "Mentoria",
    tipo: "mentoria",
    preco: 99.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/1vLqRUQ", // Mercado Pago (Pix/cartão)
    selo: "Ao vivo",
    descricao: "Uma hora de aula particular online de Python, desenvolvimento web ou IA, no seu ritmo e com as suas dúvidas.",
    detalhes: ["1 hora ao vivo", "Encontro online", "Python, web ou IA", "Material e próximos passos por escrito"],
    capitulos: [],
  },
  {
    id: "servico-site",
    nome: "Criação de site profissional — a partir de R$ 990",
    categoria: "Serviços",
    tipo: "servico",
    preco: null,
    precoAntigo: null,
    selo: "Orçamento",
    descricao: "Site institucional, loja ou página de vendas com a identidade da sua marca, a partir de R$ 990, conforme o escopo. Conte o que você precisa no formulário de serviços.",
    detalhes: ["Site responsivo", "Identidade visual", "Textos e estrutura", "Prazo combinado com você"],
    capitulos: [],
  },
  {
    id: "servico-programa",
    nome: "Programa / sistema sob medida — sob consulta",
    categoria: "Serviços",
    tipo: "servico",
    preco: null,
    precoAntigo: null,
    selo: "Orçamento",
    descricao: "Programas, sistemas e ferramentas sob medida: automação de tarefas, painéis, planilhas inteligentes e fluxos de trabalho.",
    detalhes: ["Levantamento do problema", "Proposta com escopo e prazo", "Entregas por etapas", "Suporte após a entrega"],
    capitulos: [],
  },
  {
    id: "servico-automacao-iot",
    nome: "Automação e assistente de voz / IoT — sob consulta",
    categoria: "Serviços",
    tipo: "servico",
    preco: null,
    precoAntigo: null,
    selo: "Orçamento",
    descricao: "Automações, assistentes de voz e projetos com ESP32 e Home Assistant — como a Mara. Ideal para casas, estudos e pequenos projetos.",
    detalhes: ["Assistente de voz", "Automação residencial", "ESP32 e Home Assistant", "Projeto por etapas"],
    capitulos: [],
  },
  {
    id: "servico-assistente-virtual",
    nome: "Assistente virtual personalizado para empresas — sob consulta",
    categoria: "Serviços",
    tipo: "servico",
    preco: null,
    precoAntigo: null,
    selo: "Orçamento",
    descricao: "Um assistente virtual no estilo da Mara para a sua empresa: responde clientes, apresenta produtos e executa ações, com a identidade da sua marca.",
    detalhes: ["Assistente com a identidade da sua marca", "Responde dúvidas de clientes", "Integração com site e catálogo", "Projeto por etapas"],
    capitulos: [],
  },
  {
    id: "consultoria-ia-1h",
    nome: "Consultoria de IA para empresas e professores — 1 hora",
    categoria: "Serviços",
    tipo: "mentoria",
    preco: 199.90,
    precoAntigo: null,
    linkPagamento: "https://mpago.la/1sWLdwN", // Mercado Pago (Pix/cartão)
    selo: "Ao vivo",
    descricao: "Uma hora de consultoria online para aplicar IA na sua empresa ou nas suas aulas: ferramentas, automações, materiais e plano de próximos passos.",
    detalhes: ["1 hora ao vivo", "Encontro online", "Para empresas e professores", "Plano de próximos passos por escrito"],
    capitulos: [],
  }
];

const SERVICOS_OPCOES = [
  "Criação de site",
  "Programa / sistema sob medida",
  "Automação",
  "Assistente de voz / IoT",
  "Assistente virtual para empresas",
  "Consultoria de IA",
  "Outro"
];

function formatarPreco(valor) {
  if (valor === null || valor === undefined) return "Sob consulta";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
