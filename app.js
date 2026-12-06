/* Khaireluna Tech — app estático, sem backend.
   Tudo salvo em localStorage, só neste navegador. */
"use strict";
const LS = {
  users: "khaireluna_users",
  session: "khaireluna_session",
  cart: "khaireluna_cart",
  orders: "khaireluna_orders",
  progress: "khaireluna_progress",
  notes: "khaireluna_notes",
  services: "khaireluna_service_requests"
};
function ler(chave, padrao) { try { const v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
function salvar(chave, valor) { localStorage.setItem(chave, JSON.stringify(valor)); }
function hashSimples(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; } return "h" + h.toString(16); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
}
let filtroAtual = "Todos";
let buscaAtual = "";

function produtoPorId(id) { return PRODUCTS.find(p => p.id === id); }

/* ---------- Loja ---------- */
function renderProdutos() {
  const grade = document.getElementById("grade-produtos");
  if (!grade) return;
  const lista = PRODUCTS.filter(p => {
    const okFiltro = filtroAtual === "Todos" || p.categoria === filtroAtual || (filtroAtual === "Em breve" && p.emBreve);
    const q = buscaAtual.trim().toLowerCase();
    const okBusca = !q || (p.nome + " " + p.descricao).toLowerCase().includes(q);
    return okFiltro && okBusca;
  });
  if (!lista.length) { grade.innerHTML = '<p class="card">Nenhum produto encontrado com esse filtro. Tente outra busca.</p>'; return; }
  grade.innerHTML = lista.map(p => `
    <article class="card produto">
      <span class="categoria">${esc(p.categoria)}</span>
      <h3>${esc(p.nome)}</h3>
      ${p.selo ? `<p><span class="selo">${esc(p.selo)}</span></p>` : ""}
      <p class="muted">${esc(p.descricao)}</p>
      <ul>${p.detalhes.map(d => `<li>${esc(d)}</li>`).join("")}</ul>
      <p class="preco">${p.emBreve ? "Em breve — preço a definir" : formatarPreco(p.preco)}${p.precoAntigo ? `<span class="preco-antigo">${formatarPreco(p.precoAntigo)}</span>` : ""}</p>
      <div class="acoes">
        ${p.emBreve
          ? `<button class="btn" data-aviso="${p.id}">Quero ser avisado</button>`
          : p.tipo === "servico"
          ? `<button class="btn" data-orcamento="${p.id}">Solicitar orçamento</button>`
          : `<button class="btn" data-add="${p.id}">Adicionar ao carrinho</button>`}
        <button class="btn sec peq" data-detalhe="${p.id}">Ver detalhes</button>
      </div>
    </article>`).join("");
}
function definirFiltro(valor, botao) {
  filtroAtual = valor;
  document.querySelectorAll(".filtro").forEach(b => b.setAttribute("aria-pressed", String(b === botao)));
  renderProdutos();
}
function mostrarDetalhe(id) {
  const p = produtoPorId(id); if (!p) return;
  const box = document.getElementById("detalhe-produto");
  box.classList.remove("hidden");
  box.innerHTML = `<h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
    <ul>${p.detalhes.map(d => `<li>${esc(d)}</li>`).join("")}</ul>
    <p><strong>Preço:</strong> ${p.emBreve ? "Em breve — preço a definir" : formatarPreco(p.preco) + " (placeholder)"}</p>
    ${p.capitulos && p.capitulos.length ? `<p><strong>Conteúdo:</strong> ${p.capitulos.length} capítulos. O progresso pode ser acompanhado no AVA, depois de criar a conta.</p>` : ""}
    <p>${p.emBreve ? "Este e-book ainda está em preparação. Clique em “Quero ser avisado” na Loja para registrar seu interesse." : p.tipo === "servico" ? "Este é um serviço sob consulta. Use o formulário de serviços para pedir um orçamento." : "Para comprar, adicione ao carrinho e finalize com Pix (simulação)."}</p>
    <button class="btn sec peq" id="fechar-detalhe">Fechar detalhes</button>`;
  document.getElementById("fechar-detalhe").addEventListener("click", () => box.classList.add("hidden"));
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- Carrinho ---------- */
function getCarrinho() { return ler(LS.cart, []); }
function setCarrinho(c) { salvar(LS.cart, c); renderCarrinho(); }
function addCarrinho(id) {
  const c = getCarrinho(); const item = c.find(i => i.id === id);
  if (item) item.qtd += 1; else c.push({ id, qtd: 1 });
  setCarrinho(c); toast("Adicionado ao carrinho.");
}
function registrarAviso(id) {
  const p = produtoPorId(id); if (!p) return;
  const lista = ler("khaireluna_interesses", []);
  if (!lista.find(x => x.id === id)) lista.push({ id, nome: p.nome, data: new Date().toISOString() });
  salvar("khaireluna_interesses", lista);
  toast("Interesse registrado! Avisaremos quando " + p.nome + " for lançado.");
}
function mudarQtd(id, delta) {
  let c = getCarrinho(); const item = c.find(i => i.id === id); if (!item) return;
  item.qtd += delta; if (item.qtd <= 0) c = c.filter(i => i.id !== id);
  setCarrinho(c);
}
function removerItem(id) { setCarrinho(getCarrinho().filter(i => i.id !== id)); }
function totalCarrinho() {
  return getCarrinho().reduce((s, i) => { const p = produtoPorId(i.id); return s + (p && p.preco ? p.preco * i.qtd : 0); }, 0);
}
function renderCarrinho() {
  const c = getCarrinho();
  const n = c.reduce((s, i) => s + i.qtd, 0);
  const badge = document.getElementById("cart-count"); if (badge) badge.textContent = n;
  const lista = document.getElementById("itens-carrinho"); if (!lista) return;
  if (!c.length) { lista.innerHTML = "<p>Seu carrinho está vazio.</p>"; }
  else {
    lista.innerHTML = c.map(i => { const p = produtoPorId(i.id); if (!p) return "";
      return `<div class="item-carrinho"><div><strong>${esc(p.nome)}</strong><br><span class="muted">${formatarPreco(p.preco)} cada</span></div>
      <div class="qtd"><button data-menos="${p.id}" aria-label="Diminuir quantidade">−</button><span>${i.qtd}</span><button data-mais="${p.id}" aria-label="Aumentar quantidade">+</button><button data-remover="${p.id}" aria-label="Remover item">x</button></div></div>`; }).join("");
  }
  document.getElementById("total-carrinho").textContent = formatarPreco(totalCarrinho());
  document.getElementById("btn-finalizar").disabled = !c.length;
}
function abrirCarrinho() { document.getElementById("carrinho").classList.remove("hidden"); renderCarrinho(); }
function fecharCarrinho() { document.getElementById("carrinho").classList.add("hidden"); }

/* ---------- Checkout simulado (Pix) ---------- */
function abrirCheckout() {
  if (!getCarrinho().length) { toast("O carrinho está vazio."); return; }
  const total = totalCarrinho();
  const modal = document.getElementById("modal-checkout");
  document.getElementById("resumo-pedido").innerHTML = getCarrinho().map(i => { const p = produtoPorId(i.id); return `<li>${esc(p.nome)} × ${i.qtd} — ${formatarPreco(p.preco * i.qtd)}</li>`; }).join("") + `<li><strong>Total: ${formatarPreco(total)}</strong></li>`;
  document.getElementById("pix-total").textContent = formatarPreco(total);
  modal.classList.remove("hidden");
}
function fecharCheckout() { document.getElementById("modal-checkout").classList.add("hidden"); }
function confirmarPedido() {
  const nome = document.getElementById("checkout-nome").value.trim();
  const email = document.getElementById("checkout-email").value.trim();
  if (!nome || !email || !email.includes("@")) { document.getElementById("checkout-erro").textContent = "Informe nome e um e-mail válido."; return; }
  const pedidos = ler(LS.orders, []);
  const pedido = {
    id: "KT-" + Date.now().toString().slice(-6),
    data: new Date().toISOString(), nome, email,
    itens: getCarrinho().map(i => { const p = produtoPorId(i.id); return { id: i.id, nome: p.nome, qtd: i.qtd, preco: p.preco }; }),
    total: totalCarrinho(), status: "Aguardando pagamento (simulação Pix)"
  };
  pedidos.unshift(pedido); salvar(LS.orders, pedidos);
  setCarrinho([]); fecharCheckout(); fecharCarrinho();
  const ok = document.getElementById("confirmacao-pedido");
  ok.classList.remove("hidden");
  ok.innerHTML = `<h3>Pedido ${esc(pedido.id)} registrado!</h3>
    <p><strong>Total:</strong> ${formatarPreco(pedido.total)} — <strong>Status:</strong> ${esc(pedido.status)}</p>
    <p>Isso é uma <strong>simulação</strong>: nenhum pagamento real foi feito e nenhum Pix foi gerado de verdade. O pedido ficou salvo neste navegador e aparece na lista de pedidos do AVA.</p>
    <p>Para pagar de verdade, o pagamento real (Pix) ainda precisa ser integrado. Veja o README.</p>
    <button class="btn sec peq" id="fechar-confirmacao">Fechar</button>`;
  document.getElementById("fechar-confirmacao").addEventListener("click", () => ok.classList.add("hidden"));
  renderPedidos(); renderAVA();
  ok.scrollIntoView({ behavior: "smooth" });
}

/* ---------- Contas ---------- */
function getUsers() { return ler(LS.users, []); }
function getSessao() { return ler(LS.session, null); }
function atualizarAuthUI() {
  const s = getSessao();
  const logado = document.getElementById("area-logada");
  const formas = document.getElementById("area-login");
  const saudacao = document.getElementById("saudacao-usuario");
  const ava = document.getElementById("ava");
  const areaGoogle = document.getElementById("area-google");
  if (s) {
    formas.classList.add("hidden"); if (areaGoogle) areaGoogle.classList.add("hidden"); logado.classList.remove("hidden"); ava.classList.remove("hidden");
    saudacao.textContent = "Olá, " + s.nome + " — bem-vindo(a) ao seu AVA.";
    document.getElementById("nome-conta").textContent = s.nome;
    document.getElementById("email-conta").textContent = s.email;
    const foto = document.getElementById("foto-conta");
    if (s.foto) { foto.src = s.foto; foto.style.display = ""; } else { foto.style.display = "none"; }
  } else {
    formas.classList.remove("hidden"); if (areaGoogle) areaGoogle.classList.remove("hidden"); logado.classList.add("hidden"); ava.classList.add("hidden");
    saudacao.textContent = "Crie sua conta ou entre para acessar o AVA.";
  }
  renderAVA();
}
function criarConta(e) {
  e.preventDefault();
  const nome = document.getElementById("reg-nome").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const senha = document.getElementById("reg-senha").value;
  const erro = document.getElementById("reg-erro");
  if (!nome || !email.includes("@") || senha.length < 4) { erro.textContent = "Preencha nome, e-mail válido e senha com pelo menos 4 caracteres."; return; }
  const users = getUsers();
  if (users.some(u => u.email === email)) { erro.textContent = "Já existe uma conta com esse e-mail neste navegador. Tente entrar."; return; }
  users.push({ nome, email, senhaHash: hashSimples(senha), criadoEm: new Date().toISOString() });
  salvar(LS.users, users); salvar(LS.session, { nome, email });
  erro.textContent = ""; toast("Conta criada. Bem-vindo(a)!");
  atualizarAuthUI(); document.getElementById("conta").scrollIntoView({ behavior: "smooth" });
}
function entrar(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const senha = document.getElementById("login-senha").value;
  const erro = document.getElementById("login-erro");
  const u = getUsers().find(x => x.email === email && x.senhaHash === hashSimples(senha));
  if (!u) { erro.textContent = "E-mail ou senha incorretos (neste navegador)."; return; }
  salvar(LS.session, { nome: u.nome, email: u.email }); erro.textContent = "";
  toast("Login feito com sucesso."); atualizarAuthUI();
}
function sair() { localStorage.removeItem(LS.session); toast("Você saiu da conta."); atualizarAuthUI(); }

/* ---------- Entrar com o Google ---------- */
function decodificarGoogleJWT(token) {
  const partes = token.split(".");
  if (partes.length < 2) return null;
  const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(decodeURIComponent(atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")));
}
function entrarComGoogle(resposta) {
  try {
    const dados = decodificarGoogleJWT(resposta.credential);
    if (!dados || !dados.email) throw new Error("sem email");
    const nome = dados.name || dados.email.split("@")[0];
    const email = dados.email.toLowerCase();
    const users = getUsers();
    const existente = users.find(u => u.email === email);
    if (existente) { existente.nome = nome; existente.google = true; if (dados.picture) existente.foto = dados.picture; }
    else users.push({ nome, email, google: true, foto: dados.picture || "", criadoEm: new Date().toISOString() });
    salvar(LS.users, users);
    salvar(LS.session, { nome, email, foto: dados.picture || "", google: true });
    toast("Login com Google feito. Bem-vindo(a), " + nome + "!");
    atualizarAuthUI();
  } catch (e) {
    document.getElementById("google-erro").textContent = "Não foi possível entrar com o Google. Tente criar a conta com e-mail e senha.";
  }
}
function iniciarLoginGoogle() {
  const caixa = document.getElementById("botao-google");
  if (!caixa) return;
  if (!GOOGLE_CLIENT_ID) {
    document.getElementById("google-erro").textContent = "O login com Google ainda está sendo configurado. Enquanto isso, crie a conta com e-mail e senha abaixo.";
    return;
  }
  if (!window.google || !google.accounts || !google.accounts.id) {
    document.getElementById("google-erro").textContent = "O botão do Google não carregou. Verifique sua conexão e recarregue a página.";
    return;
  }
  google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: entrarComGoogle });
  google.accounts.id.renderButton(caixa, { theme: "filled_blue", size: "large", width: 280, text: "signin_with" });
}

/* ---------- AVA ---------- */
function getProgresso() { return ler(LS.progress, {}); }
function getNotas() { return ler(LS.notes, {}); }
function renderAVA() {
  const s = getSessao(); if (!s) return;
  renderProgresso(); renderNotas(); renderPedidos();
}
function renderProgresso() {
  const box = document.getElementById("lista-progresso"); if (!box) return;
  const prog = getProgresso();
  const livros = PRODUCTS.filter(p => p.capitulos && p.capitulos.length);
  box.innerHTML = livros.map(p => {
    const feitos = (prog[p.id] || []).length;
    const pct = Math.round((feitos / p.capitulos.length) * 100);
    return `<article class="card"><h3>${esc(p.nome)}</h3>
      <p>${feitos} de ${p.capitulos.length} capítulos concluídos — <strong>${pct}%</strong></p>
      <div class="progresso-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso em ${esc(p.nome)}"><span style="width:${pct}%"></span></div>
      <ul class="capitulos">${p.capitulos.map((c, idx) => {
        const marcado = (prog[p.id] || []).includes(idx);
        return `<li><label><input type="checkbox" data-capitulo="${p.id}:${idx}" ${marcado ? "checked" : ""}> ${esc(c)}</label></li>`;
      }).join("")}</ul></article>`;
  }).join("");
}
function renderNotas() {
  const sel = document.getElementById("nota-produto"); if (!sel) return;
  const livros = PRODUCTS.filter(p => p.capitulos && p.capitulos.length);
  const atual = sel.value || (livros[0] && livros[0].id);
  sel.innerHTML = livros.map(p => `<option value="${p.id}">${esc(p.nome)}</option>`).join("");
  if (atual) sel.value = atual;
  const notas = getNotas();
  document.getElementById("nota-texto").value = notas[sel.value] || "";
}
function salvarNota() {
  const sel = document.getElementById("nota-produto");
  const notas = getNotas(); notas[sel.value] = document.getElementById("nota-texto").value;
  salvar(LS.notes, notas); toast("Anotação salva neste navegador.");
}
function renderPedidos() {
  const box = document.getElementById("lista-pedidos"); if (!box) return;
  const pedidos = ler(LS.orders, []);
  if (!pedidos.length) { box.innerHTML = "<p>Você ainda não tem pedidos.</p>"; return; }
  box.innerHTML = pedidos.map(o => `<article class="card"><p><strong>${esc(o.id)}</strong> — ${new Date(o.data).toLocaleString("pt-BR")}</p>
    <p>${o.itens.map(i => esc(i.nome) + " × " + i.qtd).join("; ")}</p>
    <p><strong>Total:</strong> ${formatarPreco(o.total)} — ${esc(o.status)}</p></article>`).join("");
}

/* ---------- Serviços / Contato ---------- */
function enviarServico(e) {
  e.preventDefault();
  const nome = document.getElementById("serv-nome").value.trim();
  const email = document.getElementById("serv-email").value.trim();
  const tipo = document.getElementById("serv-tipo").value;
  const desc = document.getElementById("serv-desc").value.trim();
  const prazo = document.getElementById("serv-prazo").value;
  const erro = document.getElementById("serv-erro");
  if (!nome || !email.includes("@") || !desc) { erro.textContent = "Preencha nome, e-mail válido e a descrição do projeto."; return; }
  const lista = ler(LS.services, []);
  const req = { id: "SV-" + Date.now().toString().slice(-6), nome, email, tipo, descricao: desc, prazo: prazo || "A combinar", data: new Date().toISOString() };
  lista.unshift(req); salvar(LS.services, lista); erro.textContent = "";
  const assunto = encodeURIComponent("Orçamento — " + tipo + " — Khaireluna Tech");
  const corpo = encodeURIComponent(`Olá, Lalo!\n\nMeu nome é ${nome} (${email}).\nTipo de serviço: ${tipo}\nPrazo desejado: ${req.prazo}\n\nDescrição:\n${desc}\n\nSolicitação registrada no site como ${req.id}.`);
  const resumo = document.getElementById("resumo-servico");
  resumo.classList.remove("hidden");
  resumo.innerHTML = `<h3>Solicitação ${esc(req.id)} salva!</h3>
    <p><strong>Tipo:</strong> ${esc(tipo)} — <strong>Prazo:</strong> ${esc(req.prazo)}</p>
    <p>${esc(desc)}</p>
    <p>A solicitação ficou salva neste navegador. Para enviar, use o botão abaixo — ele abre seu e-mail com o texto pronto para <strong>${esc(SITE.email)}</strong>.</p>
    <p><a class="btn" href="mailto:${SITE.email}?subject=${assunto}&body=${corpo}">Enviar por e-mail</a></p>`;
  toast("Solicitação de serviço salva.");
  e.target.reset();
}

/* ---------- IA integrada (Mara) ----------
   Se IA_CONFIG.habilitada e endpoint configurado, tenta a IA real
   pelo backend do Lalowehklage. Se falhar ou não estiver configurada,
   volta para as respostas por regras abaixo. A chave de API
   nunca vai para o navegador: ela fica só no backend. */
async function buscarRespostaIA(pergunta) {
  try {
    if (!IA_CONFIG || !IA_CONFIG.habilitada || !IA_CONFIG.endpoint) return null;
    const controle = new AbortController();
    const tempo = setTimeout(() => controle.abort(), 20000);
    const res = await fetch(IA_CONFIG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensagem: pergunta, historico: [] }),
      signal: controle.signal
    });
    clearTimeout(tempo);
    if (!res.ok) return null;
    const dados = await res.json();
    const r = dados.resposta || dados.answer || dados.texto || dados.text;
    return typeof r === "string" && r.trim() ? r.trim() : null;
  } catch (e) { return null; }
}
function respostaMara(q) {
  const t = q.toLowerCase();
  const preco = (id) => { const p = produtoPorId(id); return p ? `${p.nome}: ${formatarPreco(p.preco)} (valor inicial, pode mudar — veja data.js)` : ""; };
  if (/preço|preco|valor|quanto custa|quanto é/.test(t)) {
    if (t.includes("python") || t.includes("e-book") || t.includes("ebook")) return preco("ebook-python") + " O livro impresso: " + formatarPreco(produtoPorId("livro-impresso-python").preco) + ".";
    if (t.includes("baralho")) return preco("baralho-khaireluna");
    if (t.includes("mentoria")) return preco("mentoria-1h") + " Mentoria mensal: " + formatarPreco(produtoPorId("mentoria-mensal").preco) + ".";
    return "Preços iniciais (placeholders): " + preco("ebook-python") + " | " + preco("baralho-khaireluna") + " | " + preco("mentoria-1h") + ". Serviços são sob consulta.";
  }
  if (/em breve|lançamento|lançamentos|novos livros|novos ebooks|novos e-books/.test(t)) return "Em breve: JavaScript, HTML e CSS, Criação Web, Jogos no ensino de programação e IA. Na Loja, clique em “Quero ser avisado” no e-book que você quer.";
  if (/javascript|java script/.test(t)) return "O e-book de JavaScript está em breve: lógica, DOM, eventos e projetos práticos para a web. Clique em “Quero ser avisado” na Loja.";
  if (/html|css/.test(t)) return "O e-book de HTML e CSS está em breve: estrutura, estilo, responsividade e páginas bonitas do zero. Clique em “Quero ser avisado” na Loja.";
  if (/criação web|criacao web|criar site|criar um site/.test(t)) return "O e-book de Criação Web está em breve: do primeiro site à publicação, com HTML, CSS e JavaScript juntos. Clique em “Quero ser avisado” na Loja.";
  if (/jogos|jogo/.test(t)) return "O e-book Jogos no ensino de programação está em breve: aprenda programando jogos, com lógica, desafios e projetos. Clique em “Quero ser avisado” na Loja.";
  if (/integrada|integrar/.test(t) && /\bia\b|inteligência artificial|inteligencia artificial|mara/.test(t)) return "A Mara usa o Gemini gratuito quando o backend está ligado; sem backend, ela responde por regras. Veja o README, seção “IA integrada (gratuita)”.";
  if ((/\bia\b|inteligência artificial|inteligencia artificial/.test(t)) && (/e-book|ebook|livro|curso|aprender|ensino|na programação/.test(t))) return "O e-book de IA na programação está em breve: como usar Inteligência Artificial para aprender, criar e acelerar projetos. Clique em “Quero ser avisado” na Loja.";
  if (/python|colab|livro|e-book|ebook/.test(t)) return "O livro “Python no Google Colab” tem 79 páginas, 22 capítulos, 22 projetos e 176 exercícios. Tem versão e-book e versão impressa na Loja.";
  if (/baralho|carta/.test(t)) return preco("baralho-khaireluna") + " São 52 cartas + 2 coringas, com tema tecnologia e magia, em tamanho pôquer.";
  if (/mentoria/.test(t)) return "Tem mentoria individual de 1 hora (" + formatarPreco(produtoPorId("mentoria-1h").preco) + ") e mentoria mensal (" + formatarPreco(produtoPorId("mentoria-mensal").preco) + "). Veja a seção Mentoria e adicione ao carrinho, ou pergunte aqui.";
  if (/serviço|servico|site|programa|sistema|automação|automacao|iot|assistente de voz|mara/.test(t)) return "Fazemos sites, programas/sistemas sob medida, automações e assistentes de voz/IoT. Preencha o formulário em Serviços com o tipo, a descrição e o prazo — a solicitação fica salva e você pode enviar por e-mail.";
  if (/entrega|frete|prazo/.test(t)) return "Produtos digitais são de acesso imediato na versão final. Livros impressos e o baralho são físicos: prazo e frete ainda serão confirmados, pois dependem da entrega real.";
  if (/pagamento|pix|pagar|comprar/.test(t)) return "O checkout aqui é simulado com Pix: o pagamento real ainda não está integrado. O pedido fica registrado como “aguardando pagamento (simulação)” e aparece no seu AVA.";
  if (/conta|login|cadastro|entrar|senha/.test(t)) return "Para criar sua conta, vá em “Minha conta / AVA”, preencha nome, e-mail e senha e clique em “Criar conta”. Depois é só entrar com e-mail e senha. Os dados ficam só neste navegador.";
  if (/\bia\b|inteligência artificial|inteligencia artificial/.test(t) && !/e-book|ebook|livro/.test(t)) return "A Mara usa o Gemini gratuito quando o backend está ligado; sem backend, ela responde por regras. Veja o README, seção “IA integrada (gratuita)”.";
  if (/contato|email|e-mail|falar/.test(t)) return "Você pode falar com o Lalowehklage pelo e-mail " + SITE.email + " ou pelo formulário de Serviços/Contato aqui no site.";
  if (/ava|progresso|anotação|anotacao|capítulo|capitulo/.test(t)) return "O AVA fica em “Minha conta / AVA”, depois do login. Lá você marca capítulos, acompanha o progresso e salva anotações por livro.";
  if (/oi|olá|ola|bom dia|boa tarde|boa noite/.test(t)) return "Olá! Eu sou a Mara, assistente da Khaireluna Tech. Pergunte sobre produtos, preços, mentoria, serviços, entrega ou como criar sua conta.";
  return "Posso ajudar com produtos, preços, mentoria, serviços, entrega, pagamento (Pix simulado), contato e como criar sua conta. O que você quer saber?";
}
async function enviarChat(e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  const texto = input.value.trim(); if (!texto) return;
  addMsg(texto, "user"); input.value = "";
  const respostaIA = await buscarRespostaIA(texto);
  addMsg(respostaIA || respostaMara(texto), "bot");
}

/* ---------- Inicialização ---------- */
document.addEventListener("DOMContentLoaded", () => {
  if ("serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js").catch(() => {}); }
  renderProdutos(); renderCarrinho(); atualizarAuthUI();
  document.querySelectorAll(".filtro").forEach(b => b.addEventListener("click", () => definirFiltro(b.dataset.filtro, b)));
  const busca = document.getElementById("busca-produto");
  if (busca) busca.addEventListener("input", () => { buscaAtual = busca.value; renderProdutos(); });

  document.getElementById("grade-produtos").addEventListener("click", (e) => {
    const aviso = e.target.closest("[data-aviso]"); if (aviso) { registrarAviso(aviso.dataset.aviso); return; }
    const add = e.target.closest("[data-add]"); if (add) { addCarrinho(add.dataset.add); return; }
    const det = e.target.closest("[data-detalhe]"); if (det) { mostrarDetalhe(det.dataset.detalhe); return; }
    const orc = e.target.closest("[data-orcamento]"); if (orc) {
      const p = produtoPorId(orc.dataset.orcamento);
      document.getElementById("serv-tipo").value = p.id === "servico-site" ? "Criação de site" : p.id === "servico-programa" ? "Programa / sistema sob medida" : "Assistente de voz / IoT";
      document.getElementById("servicos").scrollIntoView({ behavior: "smooth" });
      toast("Conte seu projeto no formulário de serviços.");
    }
  });
  document.getElementById("itens-carrinho").addEventListener("click", (e) => {
    const mais = e.target.closest("[data-mais]"); if (mais) mudarQtd(mais.dataset.mais, 1);
    const menos = e.target.closest("[data-menos]"); if (menos) mudarQtd(menos.dataset.menos, -1);
    const rem = e.target.closest("[data-remover]"); if (rem) removerItem(rem.dataset.remover);
  });
  document.getElementById("btn-carrinho").addEventListener("click", abrirCarrinho);
  document.getElementById("fechar-carrinho").addEventListener("click", fecharCarrinho);
  document.getElementById("btn-finalizar").addEventListener("click", abrirCheckout);
  document.getElementById("fechar-checkout").addEventListener("click", fecharCheckout);
  document.getElementById("btn-confirmar-pedido").addEventListener("click", confirmarPedido);
  document.getElementById("form-cadastro").addEventListener("submit", criarConta);
  document.getElementById("form-login").addEventListener("submit", entrar);
  document.getElementById("btn-sair").addEventListener("click", sair);
  document.getElementById("lista-progresso").addEventListener("change", (e) => {
    const el = e.target.closest("[data-capitulo]"); if (!el) return;
    const [pid, idx] = el.dataset.capitulo.split(":"); const n = Number(idx);
    const prog = getProgresso(); prog[pid] = prog[pid] || [];
    if (el.checked) { if (!prog[pid].includes(n)) prog[pid].push(n); }
    else prog[pid] = prog[pid].filter(x => x !== n);
    salvar(LS.progress, prog); renderProgresso();
  });
  document.getElementById("nota-produto").addEventListener("change", renderNotas);
  document.getElementById("btn-salvar-nota").addEventListener("click", salvarNota);
  document.getElementById("form-servico").addEventListener("submit", enviarServico);
  iniciarLoginGoogle();
});
