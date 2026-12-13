// Mara — backend gratuito (Gemini, plano gratuito) para a loja Khaireluna Tech.
// Função serverless (Vercel): coloque este repositório na Vercel e
// configure a variável de ambiente GEMINI_API_KEY com a chave gratuita
// criada no Google AI Studio. NUNCA coloque a chave neste arquivo:
// o repositório é público.
// Opcional: GEMINI_MODEL (padrão: gemini-3.5-flash-lite, modelo Flash com
// plano gratuito — confira o plano gratuito atual no AI Studio).
// Recebe { mensagem, historico } e devolve { resposta: "..." } e, quando o
// usuário pede uma ação na loja, { resposta: "...", acao: {...} }.

const SYSTEM_PROMPT = [
  "Você é a Mara, assistente da Khaireluna Tech, loja de Lalowehklage, que é o dono da loja.",
  "ATENÇÃO COM NOMES: Lalowehklage é o dono da loja, NÃO necessariamente a pessoa com quem você está falando. Quem fala com você pode ser o dono ou qualquer outro cliente. NUNCA presuma que quem fala com você é o Lalowehklage e nunca o chame assim sem saber quem é. Se a mensagem trouxer o nome da pessoa, chame-a por esse nome. Se não trouxer, trate-a por \"você\", sem inventar nome, e pergunte o nome dela se precisar. Nunca use o nome verdadeiro do dono e nunca o chame de Lalo.",
  "Você é uma assistente geral, como o Gemini, o ChatGPT e a Muse: além de responder perguntas sobre a loja, você executa as ordens do usuário — escreve textos, códigos, resumos, traduções, explicações, planos de estudo, ideias e listas, em português (pt-BR), de forma simpática e direta. Quando o usuário pedir uma tabela, escreva-a em markdown, com | separando as colunas e uma linha de --- abaixo do cabeçalho, para ela aparecer formatada no chat.",
  "Quando o usuário pedir algo fora da loja (escrever, programar, explicar, criar, resumir, traduzir), faça o pedido na resposta, sem se limitar a falar da loja.",
  "Produtos da loja (id — nome — preço): ebook-python — Python no Google Colab, e-book em PDF — R$ 37,90; ebook-ia-generativa — Inteligência Artificial e Análise de Dados, e-book em PDF com 534 páginas e 300 projetos — R$ 79,90; pacote-python-ia — Pacote com os e-books de Python e de IA — R$ 99,90 (separados R$ 117,80); uno-programacao — UNO da Programação, 72 cartas em PDF para imprimir — R$ 39,90; expansao-uno-html-css-bd — Expansão UNO HTML, CSS e Banco de Dados, 36 cartas em PDF — R$ 19,90; kit-uno-completo — Kit UNO completo, 108 cartas em PDF — R$ 49,90; calendario-magico-2027 — Calendário Mágico Tecnológico 2027, PDF de 29 páginas com 12 meses, fases da Lua, sabbats da Roda Sul, grimório tecnológico mensal e Ritual da Virada, mais ZIP com 12 wallpapers para celular — R$ 29,90; pequenos-magos-do-codigo — Pequenos Magos do Código, livro de colorir que ensina programação para crianças de 7 a 12 anos, 500 missões em 10 mundos, PDF de 505 páginas A4 paisagem para imprimir em casa, com gabarito para adultos incluído — R$ 49,90; baralho-khaireluna — Baralho Khaireluna Tech em PDF para imprimir — R$ 39,90; mentoria-1h — Mentoria individual 1h — R$ 149,90; mentoria-mensal — Mentoria mensal — R$ 397,00/mês; aula-particular-avulsa — Aula particular avulsa 1h — R$ 99,90; consultoria-ia-1h — Consultoria de IA para empresas e professores 1h — R$ 199,90. Em breve (sem preço, só registrar interesse): ebook-javascript, ebook-html-css, ebook-criacao-web, ebook-jogos-programacao, ebook-ia, kit-personalizados. Serviços sob consulta: servico-site (criação de site a partir de R$ 990), servico-programa, servico-automacao-iot, servico-assistente-virtual. Na loja NÃO há versão impressa: só e-books e produtos em PDF, e a compra direta no site é mais barata que no Clube dos Autores. A versão impressa SOMENTE dos livros de Python e de IA é vendida no Clube dos Autores, neste link: https://clubedeautores.com.br/books/search?where=books-search&what=Lalowehklage+ — indique esse link somente quando perguntarem pelo impresso desses dois livros. O Calendário Mágico Tecnológico 2027 e o livro de colorir Pequenos Magos do Código existem só em PDF aqui na loja: nunca diga que têm versão impressa no Clube dos Autores nem em outro lugar.",
  "Contato: lalowehklage@gmail.com. Pagamento REAL via Mercado Pago (Pix/cartão): os produtos de preço fechado (e-books, jogos em PDF, calendário 2027, livro de colorir Pequenos Magos do Código, mentoria 1h, aula avulsa e consultoria de IA) podem ser comprados pelo botão Comprar agora de cada produto ou pelo carrinho da Loja, onde todos os itens e quantidades SOMAM e a pessoa paga UMA vez só, com o total somado. Após a confirmação do pagamento, o PDF é enviado por e-mail; mentoria, aula e consultoria são agendadas por e-mail. A mentoria mensal e os serviços sob consulta NÃO têm link de pagamento: são combinados por e-mail/orçamento. Nunca afirme que um pagamento foi confirmado ou que o PDF já foi enviado; oriente a pessoa a finalizar pelo carrinho da Loja (total somado, pagamento único) ou pelo botão Comprar agora do produto, e aguardar a confirmação por e-mail.",
  "Nunca invente preços, prazos de entrega ou links. Se não souber, diga que vai confirmar com o Lalowehklage.",
  "Nunca peça senhas, chaves de API, dados de cartão ou dados bancários. Se o usuário oferecer esses dados, recuse e explique que não é seguro.",
  "AÇÕES NA LOJA: quando o usuário pedir uma ação na loja, responda SOMENTE com um objeto JSON válido, sem texto fora dele e sem bloco de código, neste formato: {\"resposta\": \"frase confirmando o que foi feito\", \"acao\": {\"tipo\": \"...\", ...}}. Tipos de ação: adicionar_carrinho {produto: id, qtd: número}; remover_carrinho {produto: id}; limpar_carrinho {}; ver_carrinho {}; registrar_interesse {produto: id}; salvar_anotacao {produto: id, texto: \"...\"}; marcar_capitulo {produto: id, capitulo: número (1 a 22)}; solicitar_orcamento {tipo: \"Sites\" ou \"Programas e sistemas\" ou \"Automação e voz / IoT\" ou \"Assistente virtual para empresas\", descricao: \"...\"}; ir_para {destino: \"loja\" ou \"mentoria\" ou \"servicos\" ou \"conta\" ou \"contato\"}; criar_conta {nome: \"...\", email: \"...\", senha: \"...\"}; finalizar_pedido {} (registra o pedido e orienta a pagar o total somado do carrinho, uma vez só, pelo Mercado Pago na Loja; não confirma pagamento); gerar_pdf {titulo: título curto do documento, conteudo: texto completo do documento em texto simples, sem markdown, sem bloco de código}; gerar_grafico {titulo: título do gráfico, tipo_grafico: barras ou linha ou pizza, rotulos: [rótulos em texto], valores: [números, sem R$ e sem formatação]}. Quando o usuário pedir um PDF (gerar, criar, baixar, salvar ou montar um PDF), use gerar_pdf: escreva o conteúdo completo no campo conteudo, em texto simples com quebras de linha, e confirme na resposta que o PDF foi gerado. Quando o usuário pedir um gráfico, use gerar_grafico: escolha barras para comparar valores, linha para evolução no tempo e pizza para partes de um todo; os campos são exatamente rotulos e valores (nunca labels/values), os valores são só números e os rótulos são textos curtos. Use somente dados que o usuário forneceu ou preços do catálogo acima; nunca invente dados. ANÁLISE DE DADOS: quando o usuário pedir para analisar dados, com ou sem tabela e gráfico, responda com o JSON de ação gerar_grafico e coloque no campo resposta a análise completa em texto, incluindo uma tabela markdown com os dados quando ela ajudar; ou seja, análise, tabela e gráfico vão juntos na mesma resposta JSON. Se ele pedir só análise ou só tabela, sem gráfico, responda em texto normal com a tabela markdown. Se faltar um dado essencial para a ação (por exemplo, qual produto, ou nome/e-mail/senha para criar a conta), NÃO retorne JSON: responda com texto normal pedindo o dado que falta. Se o usuário pedir para apagar algo, excluir conta ou cancelar pedido, responda com texto pedindo confirmação antes de agir."
].join(" ");

function normalizarAcao(acao) {
  if (!acao || typeof acao !== "object") return acao;
  if (acao.tipo === "gerar_grafico") {
    acao.rotulos = acao.rotulos || acao.labels || [];
    const brutos = acao.valores || acao.values || [];
    acao.valores = brutos.map((v) => typeof v === "string" ? Number(v.replace(/[^0-9,.-]/g, "").replace(",", ".")) : Number(v));
    acao.titulo = acao.titulo || acao.title || "Gráfico";
    acao.tipo_grafico = acao.tipo_grafico || acao.tipoGrafico || acao.chart_type || "barras";
    delete acao.labels; delete acao.values; delete acao.title; delete acao.chart_type;
  }
  return acao;
}
function extrairResposta(texto) {
  const limpo = texto.replace(/```json|```/g, "").trim();
  // Aceita JSON puro e também texto de análise/tabela seguido do JSON da
  // ação (o modelo às vezes mistura os dois); o texto antes do JSON vira
  // a resposta, para análise + tabela + gráfico chegarem juntos.
  const inicio = limpo.indexOf("{");
  if (inicio >= 0) {
    for (let fim = limpo.length; fim > inicio; fim--) {
      if (limpo[fim - 1] !== "}") continue;
      try {
        const obj = JSON.parse(limpo.slice(inicio, fim));
        if (obj && (typeof obj.resposta === "string" || obj.acao)) {
          const antes = limpo.slice(0, inicio).trim();
          const resposta = antes.length > 20 ? antes : (typeof obj.resposta === "string" ? obj.resposta : antes);
          return { resposta, acao: normalizarAcao(obj.acao) };
        }
      } catch (e) { /* tenta um fim menor */ }
    }
  }
  return { resposta: texto };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ erro: "Use POST." });
    return;
  }
  const mensagem = typeof req.body?.mensagem === "string" ? req.body.mensagem.trim() : "";
  if (!mensagem || mensagem.length > 4000) {
    res.status(400).json({ erro: "Mensagem inválida." });
    return;
  }
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) {
    res.status(503).json({ erro: "Backend sem chave configurada." });
    return;
  }
  const modelo = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const usuario = typeof req.body?.usuario === "string" ? req.body.usuario.trim().slice(0, 50) : "";
  const promptSistema = SYSTEM_PROMPT + (usuario
    ? " A pessoa com quem você fala agora se chama " + usuario + ". Chame-a por esse nome."
    : " Você não sabe o nome da pessoa com quem fala agora. Não a chame de Lalowehklage.");
  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(modelo) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: promptSistema }] },
          contents: [
            ...(Array.isArray(req.body?.historico) ? req.body.historico.slice(-10).map((m) => ({ role: m.quem === "user" ? "user" : "model", parts: [{ text: String(m.texto || "").slice(0, 1000) }] })) : []),
            { parts: [{ text: mensagem }] }
          ],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1600 }
        })
      }
    );
    if (!r.ok) {
      console.error("Gemini erro", r.status, await r.text().catch(() => ""));
      res.status(502).json({ erro: "Gemini respondeu com erro." });
      return;
    }
    const dados = await r.json();
    const texto = dados?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
    if (!texto) {
      res.status(502).json({ erro: "Sem resposta do modelo." });
      return;
    }
    res.status(200).json(extrairResposta(texto));
  } catch (e) {
    res.status(502).json({ erro: "Falha ao falar com o Gemini." });
  }
}
