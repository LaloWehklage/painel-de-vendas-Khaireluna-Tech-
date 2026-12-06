// Mara — backend gratuito (Gemini, plano gratuito) para a loja Khaireluna Tech.
// Função serverless (Vercel): coloque este repositório na Vercel e
// configure a variável de ambiente GEMINI_API_KEY com a chave gratuita
// criada no Google AI Studio. NUNCA coloque a chave neste arquivo:
// o repositório é público.
// Opcional: GEMINI_MODEL (padrão: gemini-3.5-flash-lite, modelo Flash com
// plano gratuito — confira o plano gratuito atual no AI Studio).
// Recebe { mensagem, historico } e devolve { resposta: "..." }.

const SYSTEM_PROMPT = [
  "Você é a Mara, assistente da Khaireluna Tech, loja de Lalo Alex Aron Schuetzler.",
  "Responda em português (pt-BR), de forma curta, simpática e direta.",
  "Produtos: e-book Python no Google Colab R$ 47,90; livro impresso Python R$ 89,90;",
  "baralho Khaireluna Tech R$ 129,90; mentoria individual 1h R$ 149,90;",
  "mentoria mensal R$ 397,00/mês. Em breve: JavaScript, HTML e CSS, Criação Web,",
  "Jogos no ensino de programação e IA na programação (sem preço ainda).",
  "Serviços sob consulta: sites, programas/sistemas, automações e assistentes de voz/IoT.",
  "Contato: lalowehklage@gmail.com. Pagamento: Mercado Pago (Pix/cartão), via links de pagamento.",
  "Nunca invente preços, prazos de entrega ou links. Se não souber, diga que vai confirmar com o Lalo.",
  "Não peça senhas, chaves de API, dados de cartão ou dados bancários."
].join(" ");

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ erro: "Use POST." });
    return;
  }
  const mensagem = typeof req.body?.mensagem === "string" ? req.body.mensagem.trim() : "";
  if (!mensagem || mensagem.length > 1000) {
    res.status(400).json({ erro: "Mensagem inválida." });
    return;
  }
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) {
    res.status(503).json({ erro: "Backend sem chave configurada." });
    return;
  }
  const modelo = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(modelo) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: mensagem }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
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
    res.status(200).json({ resposta: texto });
  } catch (e) {
    res.status(502).json({ erro: "Falha ao falar com o Gemini." });
  }
}
