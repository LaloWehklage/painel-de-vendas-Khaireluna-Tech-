/* Khaireluna Tech — dados da loja (EDITÁVEL)
   Todos os preços abaixo são PLACEHOLDERS iniciais.
   Ajuste preços, descrições e links aqui, em data.js.
   Nenhum preço aqui é definitivo. */
const SITE = {
  nome: "Khaireluna Tech",
  criador: "Lalo Alex Aron Schuetzler",
  usuario: "Lalowehklage",
  email: "lalowehklage@gmail.com",
  avisoDemo: "Versão demonstrativa: sem backend e sem pagamento real. Contas, pedidos, progresso e anotações ficam só neste navegador (localStorage)."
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
    preco: 47.90,
    precoAntigo: 67.90,
    selo: "Mais vendido",
    descricao: "E-book completo com 79 páginas, 22 capítulos, 22 projetos e 176 exercícios. Aprenda Python do zero, direto no Google Colab, sem instalar nada.",
    detalhes: ["79 páginas", "22 capítulos", "22 projetos", "176 exercícios", "Acesso imediato (versão final, após integração de entrega)"],
    capitulos: CHAPTERS_PYTHON,
    icone: "📖"
  },
  {
    id: "livro-impresso-python",
    nome: "Python no Google Colab — Livro impresso",
    categoria: "Livros impressos",
    tipo: "fisico",
    preco: 89.90,
    precoAntigo: 119.90,
    selo: "Impresso",
    descricao: "A mesma jornada do e-book, em livro impresso. 79 páginas, 22 capítulos, 22 projetos e 176 exercícios para estudar longe da tela e anotar à mão.",
    detalhes: ["79 páginas", "22 capítulos", "22 projetos", "176 exercícios", "Envio para todo o Brasil (prazo e frete a confirmar)"],
    capitulos: CHAPTERS_PYTHON,
    icone: "📚"
  },
  {
    id: "baralho-khaireluna",
    nome: "Baralho Khaireluna Tech — 52 cartas + 2 coringas",
    categoria: "Físico",
    tipo: "fisico",
    preco: 129.90,
    precoAntigo: null,
    selo: "Edição da casa",
    descricao: "Baralho personalizado com o tema tecnologia e magia: 52 cartas + 2 coringas, naipes temáticos, versos com lua sobre circuitos. Para jogar, colecionar e presentear.",
    detalhes: ["54 cartas no total", "Tamanho pôquer", "Naipes: Lâminas Lunares, Corações de Cristal, Sóis de Circuito e Cajados do Éter", "2 coringas: Tecno-Mago da Lua e Eclipse"],
    capitulos: [],
    icone: "🃏"
  },
  {
    id: "mentoria-1h",
    nome: "Mentoria individual — 1 hora",
    categoria: "Mentoria",
    tipo: "mentoria",
    preco: 149.90,
    precoAntigo: null,
    selo: "Ao vivo",
    descricao: "Uma hora com o Lalo para destravar um projeto, revisar código, planejar um site ou tirar dúvidas de Python, Colab e tecnologia.",
    detalhes: ["1 hora ao vivo", "Encontro online", "Pauta definida por você", "Resumo e próximos passos por escrito"],
    capitulos: [],
    icone: "🌙"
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
    icone: "✨"
  },
  {
    id: "servico-site",
    nome: "Criação de site — sob consulta",
    categoria: "Serviços",
    tipo: "servico",
    preco: null,
    precoAntigo: null,
    selo: "Orçamento",
    descricao: "Site institucional, loja ou página de vendas com a identidade da sua marca. Conte o que você precisa no formulário de serviços.",
    detalhes: ["Site responsivo", "Identidade visual", "Textos e estrutura", "Prazo combinado com você"],
    capitulos: [],
    icone: "🌐"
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
    icone: "💻"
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
    icone: "🤖"
  }
];

const SERVICOS_OPCOES = [
  "Criação de site",
  "Programa / sistema sob medida",
  "Automação",
  "Assistente de voz / IoT",
  "Outro"
];

function formatarPreco(valor) {
  if (valor === null || valor === undefined) return "Sob consulta";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
