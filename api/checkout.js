// Khaireluna Tech — checkout somado do Mercado Pago (Checkout Pro).
// Função serverless (Vercel): recebe { itens: [{ id, qtd }], nome, email }
// e cria uma preferência de pagamento com TODOS os itens e quantidades,
// para o cliente pagar uma vez só, com o total somado (Pix/cartão).
//
// Segurança:
// - Os preços ficam NESTE arquivo, no servidor. Preço vindo do navegador
//   é ignorado: o navegador só manda id e quantidade.
// - O token do Mercado Pago fica só na variável de ambiente
//   MP_ACCESS_TOKEN na Vercel (Settings > Environment Variables,
//   Production e Preview). NUNCA coloque o token neste arquivo, no
//   GitHub ou no chat: o repositório é público.
// - Sem MP_ACCESS_TOKEN configurado, responde { fallback: true } e a
//   loja volta graciosamente para os links de pagamento por produto
//   (linkPagamento em data.js), sem quebrar a compra.
//
// Fora deste checkout: mentoria mensal (cobrança recorrente, combinada
// por e-mail) e serviços sob consulta (orçamento). Se vierem no pedido,
// a resposta é erro claro, sem criar preferência.

// Catálogo de preços no servidor — manter igual ao data.js.
const CATALOGO = {
  "ebook-python": { nome: "Python no Google Colab — E-book", preco: 37.90 },
  "ebook-ia-generativa": { nome: "Inteligência Artificial e Análise de Dados — E-book", preco: 79.90 },
  "pacote-python-ia": { nome: "Pacote Programação Completa — E-books Python + IA", preco: 99.90 },
  "baralho-khaireluna": { nome: "Baralho Khaireluna Tech — 52 cartas + 2 coringas (PDF)", preco: 39.90 },
  "uno-programacao": { nome: "UNO da Programação — 72 cartas (PDF)", preco: 39.90 },
  "expansao-uno-html-css-bd": { nome: "Expansão UNO — HTML, CSS e Banco de Dados, 36 cartas (PDF)", preco: 19.90 },
  "kit-uno-completo": { nome: "Kit UNO Completo — jogo base + expansão, 108 cartas (PDF)", preco: 49.90 },
  "calendario-magico-2027": { nome: "Calendário Mágico Tecnológico 2027 (PDF + wallpapers)", preco: 29.90 },
  "pequenos-magos-do-codigo": { nome: "Pequenos Magos do Código — livro de colorir e programar (PDF)", preco: 49.90 },
  "mentoria-1h": { nome: "Mentoria individual — 1 hora", preco: 149.90 },
  "aula-particular-avulsa": { nome: "Aula particular avulsa — 1 hora", preco: 99.90 },
  "consultoria-ia-1h": { nome: "Consultoria de IA para empresas e professores — 1 hora", preco: 199.90 }
};

const SITE_URL = "https://painel-de-vendas-khaireluna-tech.vercel.app";

function validarItens(itens) {
  if (!Array.isArray(itens) || !itens.length || itens.length > 20) return null;
  const porId = new Map();
  for (const item of itens) {
    const id = item && typeof item.id === "string" ? item.id : "";
    const qtd = Number(item && item.qtd);
    if (!CATALOGO[id]) return { erro: "Produto fora do checkout online: " + (id || "(sem id)") + ". Mentoria mensal e serviços sob consulta são combinados por e-mail/orçamento." };
    if (!Number.isInteger(qtd) || qtd < 1 || qtd > 20) return { erro: "Quantidade inválida para " + CATALOGO[id].nome + "." };
    porId.set(id, (porId.get(id) || 0) + qtd);
    if (porId.get(id) > 20) return { erro: "Quantidade inválida para " + CATALOGO[id].nome + "." };
  }
  return {
    itens: [...porId.entries()].map(([id, qtd]) => ({ id, qtd, ...CATALOGO[id] }))
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ erro: "Use POST." });
    return;
  }
  const validado = validarItens(req.body?.itens);
  if (!validado) {
    res.status(400).json({ erro: "Carrinho inválido ou vazio." });
    return;
  }
  if (validado.erro) {
    res.status(400).json({ erro: validado.erro });
    return;
  }
  const nome = typeof req.body?.nome === "string" ? req.body.nome.trim().slice(0, 80) : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().slice(0, 120) : "";
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    res.status(400).json({ erro: "E-mail inválido." });
    return;
  }
  const total = validado.itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) {
    // Checkout somado ainda não ativado: a loja usa os links por produto.
    res.status(200).json({
      fallback: true,
      motivo: "token_nao_configurado",
      total: Math.round(total * 100) / 100,
      mensagem: "O pagamento somado ainda não foi ativado. Pague cada item pelo seu link do Mercado Pago."
    });
    return;
  }
  const referencia = "KT-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const preferencia = {
    items: validado.itens.map((i) => ({
      id: i.id,
      title: i.nome,
      quantity: i.qtd,
      unit_price: i.preco,
      currency_id: "BRL"
    })),
    back_urls: {
      success: SITE_URL + "/?pagamento=sucesso",
      failure: SITE_URL + "/?pagamento=falha",
      pending: SITE_URL + "/?pagamento=pendente"
    },
    auto_return: "approved",
    external_reference: referencia,
    statement_descriptor: "KHAIRELUNA TECH"
  };
  if (email) {
    preferencia.payer = { email };
    if (nome) preferencia.payer.name = nome;
  }
  try {
    const r = await fetch("https://api.mercadolibre.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify(preferencia)
    });
    const dados = await r.json().catch(() => null);
    if (!r.ok || !dados || !dados.init_point) {
      console.error("Mercado Pago erro", r.status, dados && dados.message ? dados.message : "");
      res.status(502).json({
        fallback: true,
        motivo: "mercado_pago_erro",
        total: Math.round(total * 100) / 100,
        mensagem: "Não foi possível abrir o pagamento somado agora. Pague cada item pelo seu link do Mercado Pago."
      });
      return;
    }
    res.status(200).json({
      init_point: dados.init_point,
      referencia,
      total: Math.round(total * 100) / 100
    });
  } catch (e) {
    res.status(502).json({
      fallback: true,
      motivo: "mercado_pago_erro",
      total: Math.round(total * 100) / 100,
      mensagem: "Não foi possível abrir o pagamento somado agora. Pague cada item pelo seu link do Mercado Pago."
    });
  }
}
