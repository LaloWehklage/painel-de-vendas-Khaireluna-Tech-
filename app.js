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
          : `${p.linkPagamento ? `<a class="btn" href="${p.linkPagamento}" target="_blank" rel="noopener">Comprar agora</a>` : p.checkoutOnline ? `<button class="btn" data-comprar="${p.id}">Comprar agora</button>` : ""}<button class="btn ${(p.linkPagamento || p.checkoutOnline) ? "sec" : ""}" data-add="${p.id}">Adicionar ao carrinho</button>`}
        ${p.linkImpresso ? `<a class="btn sec peq" href="${p.linkImpresso}" target="_blank" rel="noopener">Versão impressa no Clube dos Autores</a>` : ""}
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
    <p><strong>Preço:</strong> ${p.emBreve ? "Em breve — preço a definir" : formatarPreco(p.preco)}</p>
    ${p.capitulos && p.capitulos.length ? `<p><strong>Conteúdo:</strong> ${p.capitulos.length} capítulos. O progresso pode ser acompanhado no AVA, depois de criar a conta.</p>` : ""}
    ${p.linkImpresso ? `<p>Quer a versão impressa? Ela é vendida no <a href="${p.linkImpresso}" target="_blank" rel="noopener">Clube dos Autores</a>. Aqui no site, o e-book em PDF é mais barato.</p>` : ""}
    <p>${p.emBreve ? "Este produto ainda está em preparação. Clique em “Quero ser avisado” na Loja para registrar seu interesse." : p.tipo === "servico" ? "Este é um serviço sob consulta. Use o formulário de serviços para pedir um orçamento." : "Para comprar, clique em “Comprar agora” no card do produto ou adicione ao carrinho e finalize: o pagamento é pelo Mercado Pago (Pix ou cartão) — no carrinho, todos os itens somam e você paga uma vez só — e, após a confirmação, o PDF é enviado para o seu e-mail."}</p>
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

/* ---------- Checkout: Mercado Pago somando o carrinho ----------
   Finalizar chama /api/checkout (api/checkout.js), que cria a
   preferência no Mercado Pago com todos os itens e quantidades e
   devolve o init_point: o cliente paga UMA vez, com o total somado.
   Se o checkout somado ainda não estiver ativado no servidor
   (MP_ACCESS_TOKEN ausente) ou falhar, a loja mostra os links de
   pagamento por produto (linkPagamento em data.js) como alternativa.
   Mentoria mensal e serviços sob consulta ficam fora do pagamento
   online: são combinados por e-mail/orçamento. */
function itensCheckout() {
  return getCarrinho().map(i => ({ item: i, produto: produtoPorId(i.id) })).filter(x => x.produto);
}
function produtoPagavel(p) { return !!(p.linkPagamento || p.checkoutOnline); }
function itensPagaveis() { return itensCheckout().filter(x => produtoPagavel(x.produto)); }
function itensForaCheckout() { return itensCheckout().filter(x => !produtoPagavel(x.produto)); }
function comprarAgora(id) {
  const c = getCarrinho();
  if (!c.find(i => i.id === id)) { c.push({ id, qtd: 1 }); setCarrinho(c); }
  abrirCheckout();
}
function totalPagavel() {
  return itensPagaveis().reduce((s, x) => s + x.produto.preco * x.item.qtd, 0);
}
function htmlLinksPagamento() {
  return itensCheckout().map(({ item, produto: p }) => {
    if (p.linkPagamento) {
      return `<p><strong>${esc(p.nome)}</strong> — ${formatarPreco(p.preco)}${item.qtd > 1 ? ` (o link paga 1 unidade; quantidade no carrinho: ${item.qtd})` : ""}<br><a class="btn" href="${p.linkPagamento}" target="_blank" rel="noopener">Pagar no Mercado Pago</a></p>`;
    }
    if (p.checkoutOnline) {
      return `<p><strong>${esc(p.nome)}</strong> — ${formatarPreco(p.preco)}<br><span class="muted">Este produto não tem link de pagamento individual: ele é pago pelo botão “Pagar o total no Mercado Pago” acima. Se o pagamento somado falhar, registre o pedido e combine por e-mail (${esc(SITE.email)}).</span></p>`;
    }
    return `<p><strong>${esc(p.nome)}</strong> — ${formatarPreco(p.preco)}${p.id === "mentoria-mensal" ? "/mês" : ""}<br><span class="muted">Sem pagamento online por enquanto: registre o pedido e combine por e-mail (${esc(SITE.email)}).</span></p>`;
  }).join("");
}
function abrirCheckout() {
  if (!getCarrinho().length) { toast("O carrinho está vazio."); return; }
  const pagaveis = itensPagaveis();
  const fora = itensForaCheckout();
  const modal = document.getElementById("modal-checkout");
  document.getElementById("resumo-pedido").innerHTML = itensCheckout().map(({ item, produto: p }) =>
    `<li>${esc(p.nome)} × ${item.qtd} — ${formatarPreco(p.preco * item.qtd)}${produtoPagavel(p) ? "" : " (fora do pagamento online, combinar por e-mail)"}</li>`).join("");
  document.getElementById("pix-total").textContent = formatarPreco(totalPagavel());
  document.getElementById("checkout-aviso").textContent = fora.length
    ? "Atenção: " + fora.map(x => x.produto.nome).join(", ") + " não entra no pagamento online (mentoria mensal e serviços sob consulta são combinados por e-mail/orçamento). O total acima soma só os itens pagáveis."
    : "Você paga uma vez só, com todos os itens e quantidades somados, pelo Mercado Pago (Pix ou cartão). Depois da confirmação do pagamento, o PDF é enviado para o e-mail informado; mentoria, aula e consultoria são agendadas por e-mail.";
  document.getElementById("links-pagamento").innerHTML = "";
  document.getElementById("links-pagamento").classList.add("hidden");
  document.getElementById("checkout-erro").textContent = "";
  const btnPagar = document.getElementById("btn-pagar-total");
  btnPagar.disabled = !pagaveis.length;
  btnPagar.textContent = pagaveis.length ? "Pagar " + formatarPreco(totalPagavel()) + " no Mercado Pago" : "Sem itens para pagar online";
  modal.classList.remove("hidden");
}
function fecharCheckout() { document.getElementById("modal-checkout").classList.add("hidden"); }
function dadosCheckout() {
  const nome = document.getElementById("checkout-nome").value.trim();
  const email = document.getElementById("checkout-email").value.trim();
  if (!nome || !email || !email.includes("@")) {
    document.getElementById("checkout-erro").textContent = "Informe nome e um e-mail válido.";
    return null;
  }
  document.getElementById("checkout-erro").textContent = "";
  return { nome, email };
}
function registrarPedido(nome, email, referencia) {
  const itens = itensCheckout().map(({ item, produto: p }) => ({ id: p.id, nome: p.nome, qtd: item.qtd, preco: p.preco, linkPagamento: p.linkPagamento || null }));
  const pedidos = ler(LS.orders, []);
  const pedido = {
    id: referencia || ("KT-" + Date.now().toString().slice(-6)),
    data: new Date().toISOString(), nome, email,
    itens,
    total: totalPagavel(), status: "Aguardando pagamento no Mercado Pago"
  };
  pedidos.unshift(pedido); salvar(LS.orders, pedidos);
  return pedido;
}
function mostrarLinksPorItem(mensagem) {
  const box = document.getElementById("links-pagamento");
  box.innerHTML = `<p>${esc(mensagem)}</p>` + htmlLinksPagamento();
  box.classList.remove("hidden");
}
async function pagarTotal() {
  const dados = dadosCheckout(); if (!dados) return;
  const pagaveis = itensPagaveis();
  if (!pagaveis.length) { mostrarLinksPorItem("Nenhum item deste carrinho tem pagamento online. Registre o pedido e combine por e-mail."); return; }
  const btn = document.getElementById("btn-pagar-total");
  btn.disabled = true; btn.textContent = "Abrindo o Mercado Pago…";
  try {
    const controle = new AbortController();
    const tempo = setTimeout(() => controle.abort(), 20000);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itens: pagaveis.map(x => ({ id: x.produto.id, qtd: x.item.qtd })), nome: dados.nome, email: dados.email }),
      signal: controle.signal
    });
    clearTimeout(tempo);
    const resp = await res.json().catch(() => null);
    if (resp && resp.init_point) {
      registrarPedido(dados.nome, dados.email, resp.referencia);
      window.location.href = resp.init_point;
      return;
    }
    mostrarLinksPorItem((resp && resp.mensagem) || "Não foi possível abrir o pagamento somado agora. Pague cada item pelo seu link do Mercado Pago, em nova aba:");
  } catch (e) {
    mostrarLinksPorItem("Não foi possível abrir o pagamento somado agora. Pague cada item pelo seu link do Mercado Pago, em nova aba:");
  }
  btn.disabled = false;
  btn.textContent = "Pagar " + formatarPreco(totalPagavel()) + " no Mercado Pago";
}
function confirmarPedido() {
  const dados = dadosCheckout(); if (!dados) return;
  const linksHtml = htmlLinksPagamento();
  const pedido = registrarPedido(dados.nome, dados.email);
  setCarrinho([]); fecharCheckout(); fecharCarrinho();
  const ok = document.getElementById("confirmacao-pedido");
  ok.classList.remove("hidden");
  ok.innerHTML = `<h3>Pedido ${esc(pedido.id)} registrado!</h3>
    <p><strong>Total pagável online:</strong> ${formatarPreco(pedido.total)} — <strong>Status:</strong> ${esc(pedido.status)}</p>
    <p>Para concluir, pague pelo botão “Pagar no Mercado Pago” do carrinho (total somado, uma vez só) ou, se ele não abrir, pelos links de cada item abaixo, em nova aba:</p>
    ${linksHtml}
    <p>Após a confirmação do pagamento, o PDF é enviado para <strong>${esc(dados.email)}</strong>. Mentoria, aula e consultoria são agendadas por e-mail. O pedido ficou salvo neste navegador e aparece na lista de pedidos do AVA.</p>
    <button class="btn sec peq" id="fechar-confirmacao">Fechar</button>`;
  document.getElementById("fechar-confirmacao").addEventListener("click", () => ok.classList.add("hidden"));
  renderPedidos(); renderAVA();
  ok.scrollIntoView({ behavior: "smooth" });
}
function tratarRetornoPagamento() {
  const params = new URLSearchParams(window.location.search);
  const estado = params.get("pagamento");
  if (!estado) return;
  const mensagens = {
    sucesso: "Pagamento aprovado no Mercado Pago. Após a confirmação, o PDF é enviado para o seu e-mail; mentoria, aula e consultoria são agendadas por e-mail.",
    pendente: "Pagamento pendente no Mercado Pago. Assim que ele for confirmado, o PDF é enviado para o seu e-mail.",
    falha: "O pagamento não foi concluído no Mercado Pago. Seu carrinho continua aqui: você pode tentar de novo quando quiser."
  };
  if (!mensagens[estado]) return;
  if (estado === "sucesso") setCarrinho([]);
  const ok = document.getElementById("confirmacao-pedido");
  if (ok) {
    ok.classList.remove("hidden");
    ok.innerHTML = `<h3>Retorno do Mercado Pago</h3><p>${esc(mensagens[estado])}</p>
      <button class="btn sec peq" id="fechar-confirmacao">Fechar</button>`;
    document.getElementById("fechar-confirmacao").addEventListener("click", () => ok.classList.add("hidden"));
    ok.scrollIntoView({ behavior: "smooth" });
  }
  toast(mensagens[estado]);
  window.history.replaceState({}, "", window.location.pathname + window.location.hash);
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
  const corpo = encodeURIComponent(`Olá, Lalowehklage!\n\nMeu nome é ${nome} (${email}).\nTipo de serviço: ${tipo}\nPrazo desejado: ${req.prazo}\n\nDescrição:\n${desc}\n\nSolicitação registrada no site como ${req.id}.`);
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
  const preco = (id) => { const p = produtoPorId(id); return p ? `${p.nome}: ${formatarPreco(p.preco)}` : ""; };
  if (/impresso|impressa|clube dos autores|clube de autores/.test(t)) return "Na loja vendemos só e-books em PDF, e a compra direta aqui no site é mais barata. A versão impressa dos livros é vendida no Clube dos Autores: " + SITE.clubeAutores + " — nos cards dos livros na Loja tem o botão “Versão impressa no Clube dos Autores”.";
  if (/preço|preco|valor|quanto custa|quanto é/.test(t)) {
    if (t.includes("pacote")) return preco("pacote-python-ia");
    if (t.includes("uno")) return preco("uno-programacao") + " " + preco("expansao-uno-html-css-bd") + " " + preco("kit-uno-completo");
    if (/calend[aá]rio/.test(t)) return preco("calendario-magico-2027");
    if (/colorir|pequenos magos|magos do c[oó]digo/.test(t)) return preco("pequenos-magos-do-codigo");
    if (t.includes("baralho")) return preco("baralho-khaireluna");
    if (/inteligência artificial|inteligencia artificial|análise de dados|analise de dados/.test(t)) return preco("ebook-ia-generativa");
    if (t.includes("python")) return preco("ebook-python") + " Comprando direto aqui no site sai mais barato que no Clube dos Autores; a versão impressa é vendida lá.";
    if (t.includes("aula")) return preco("aula-particular-avulsa");
    if (t.includes("consultoria")) return preco("consultoria-ia-1h");
    if (t.includes("mentoria")) return preco("mentoria-1h") + " Mentoria mensal: " + formatarPreco(produtoPorId("mentoria-mensal").preco) + "/mês.";
    return "Preços: " + preco("ebook-python") + " | " + preco("ebook-ia-generativa") + " | " + preco("pacote-python-ia") + " | " + preco("calendario-magico-2027") + " | " + preco("pequenos-magos-do-codigo") + " | " + preco("uno-programacao") + " | " + preco("baralho-khaireluna") + " | " + preco("mentoria-1h") + ". Serviços são sob consulta, e a criação de site é a partir de R$ 990.";
  }
  if (/entrega|frete|prazo/.test(t)) return "E-books e jogos são em PDF: depois da compra, o arquivo é enviado para o seu e-mail. Não vendemos versão impressa na loja — os livros impressos ficam no Clube dos Autores: " + SITE.clubeAutores;
  if (/em breve|lançamento|lançamentos|novos livros|novos ebooks|novos e-books/.test(t)) return "Em breve: e-books de JavaScript, HTML e CSS, Criação Web, Jogos no ensino de programação e IA na programação, além do kit de personalizados Khaireluna Tech. Na Loja, clique em “Quero ser avisado” no produto que você quer.";
  if (/javascript|java script/.test(t)) return "O e-book de JavaScript está em breve: lógica, DOM, eventos e projetos práticos para a web. Clique em “Quero ser avisado” na Loja.";
  if (/html|css/.test(t)) return "O e-book de HTML e CSS está em breve: estrutura, estilo, responsividade e páginas bonitas do zero. Clique em “Quero ser avisado” na Loja.";
  if (/criação web|criacao web|criar site|criar um site/.test(t)) return "O e-book de Criação Web está em breve: do primeiro site à publicação, com HTML, CSS e JavaScript juntos. Clique em “Quero ser avisado” na Loja.";
  if (/calend[aá]rio/.test(t)) return preco("calendario-magico-2027") + " São 29 páginas em PDF com os 12 meses, fases da Lua, sabbats da Roda Sul, grimório tecnológico mensal e o Ritual da Virada, mais um ZIP com 12 wallpapers para celular. A entrega é por e-mail após a confirmação do pagamento.";
  if (/colorir|pequenos magos|magos do c[oó]digo|crian[cç]a|infantil/.test(t)) return preco("pequenos-magos-do-codigo") + " É o livro de colorir que ensina programação para crianças de 7 a 12 anos: 500 missões em 10 mundos com a Mara e o Khaire, em PDF A4 paisagem para imprimir em casa, com gabarito para adultos incluído. A entrega é por e-mail após a confirmação do pagamento.";
  if (/uno/.test(t)) return preco("uno-programacao") + " Tem também a expansão HTML, CSS e Banco de Dados (" + formatarPreco(produtoPorId("expansao-uno-html-css-bd").preco) + ") e o kit completo com 108 cartas (" + formatarPreco(produtoPorId("kit-uno-completo").preco) + "), tudo em PDF para imprimir em casa.";
  if (/jogos|jogo/.test(t)) return "Temos o UNO da Programação (" + formatarPreco(produtoPorId("uno-programacao").preco) + "), a expansão HTML, CSS e Banco de Dados, o kit UNO completo, o baralho Khaireluna Tech e o livro de colorir Pequenos Magos do Código para crianças de 7 a 12 anos, todos em PDF para imprimir. O e-book Jogos no ensino de programação está em breve.";
  if (/integrada|integrar/.test(t) && /\bia\b|inteligência artificial|inteligencia artificial|mara/.test(t)) return "A Mara usa o Gemini gratuito quando o backend está ligado; sem backend, ela responde por regras. Veja o README, seção “IA integrada (gratuita)”.";
  if ((/\bia\b|inteligência artificial|inteligencia artificial/.test(t)) && (/e-book|ebook|livro|curso|aprender|ensino|na programação/.test(t))) return "O e-book de IA na programação está em breve: como usar Inteligência Artificial para aprender, criar e acelerar projetos. Clique em “Quero ser avisado” na Loja.";
  if (/pacote/.test(t)) return preco("pacote-python-ia") + " São os e-books de Python e de IA juntos, mais barato que comprar separados.";
  if (/inteligência artificial|inteligencia artificial|análise de dados|analise de dados/.test(t) && /livro|e-book|ebook|material|534|300 projetos/.test(t)) return "O e-book “Inteligência Artificial e Análise de Dados” tem 534 páginas, 13 unidades e 300 projetos, por " + formatarPreco(produtoPorId("ebook-ia-generativa").preco) + " aqui no site — mais barato que no Clube dos Autores, onde fica a versão impressa.";
  if (/python|colab|livro|e-book|ebook/.test(t)) return "O e-book “Python no Google Colab” tem 79 páginas, 22 capítulos, 22 projetos e 176 exercícios, por " + formatarPreco(produtoPorId("ebook-python").preco) + " aqui no site. A versão impressa é vendida no Clube dos Autores.";
  if (/baralho|carta/.test(t)) return preco("baralho-khaireluna") + " São 52 cartas + 2 coringas, com tema tecnologia e magia, em tamanho pôquer, em PDF para imprimir em casa.";
  if (/aula particular|aula avulsa/.test(t)) return preco("aula-particular-avulsa") + " Aula online de Python, web ou IA, no seu ritmo.";
  if (/consultoria/.test(t)) return preco("consultoria-ia-1h") + " Consultoria online para empresas e professores aplicarem IA.";
  if (/mentoria/.test(t)) return "Tem mentoria individual de 1 hora (" + formatarPreco(produtoPorId("mentoria-1h").preco) + "), mentoria mensal (" + formatarPreco(produtoPorId("mentoria-mensal").preco) + "/mês) e aula particular avulsa (" + formatarPreco(produtoPorId("aula-particular-avulsa").preco) + "). Veja a seção Mentoria e adicione ao carrinho, ou pergunte aqui.";
  if (/serviço|servico|site|programa|sistema|automação|automacao|iot|assistente de voz|mara/.test(t)) return "Fazemos sites (a partir de R$ 990), programas/sistemas sob medida, automações, assistentes de voz/IoT e assistentes virtuais personalizados para empresas, no estilo da Mara. Preencha o formulário em Serviços com o tipo, a descrição e o prazo — a solicitação fica salva e você pode enviar por e-mail.";
  if (/pagamento|pix|pagar|comprar/.test(t)) return "A compra é pelo Mercado Pago (Pix ou cartão): clique em “Comprar agora” no card do produto na Loja, ou adicione ao carrinho e finalize — no carrinho todos os itens e quantidades somam e você paga uma vez só, com o total somado. Após a confirmação do pagamento, o PDF é enviado para o seu e-mail. A mentoria mensal e os serviços sob consulta são combinados por e-mail.";
  if (/conta|login|cadastro|entrar|senha/.test(t)) return "Para criar sua conta, vá em “Minha conta / AVA”, preencha nome, e-mail e senha e clique em “Criar conta”. Depois é só entrar com e-mail e senha. Os dados ficam só neste navegador.";
  if (/\bia\b|inteligência artificial|inteligencia artificial/.test(t) && !/e-book|ebook|livro/.test(t)) return "A Mara usa o Gemini gratuito quando o backend está ligado; sem backend, ela responde por regras. Veja o README, seção “IA integrada (gratuita)”.";
  if (/contato|email|e-mail|falar/.test(t)) return "Você pode falar com o Lalowehklage pelo e-mail " + SITE.email + " ou pelo formulário de Serviços/Contato aqui no site.";
  if (/ava|progresso|anotação|anotacao|capítulo|capitulo/.test(t)) return "O AVA fica em “Minha conta / AVA”, depois do login. Lá você marca capítulos, acompanha o progresso e salva anotações por livro.";
  if (/oi|olá|ola|bom dia|boa tarde|boa noite/.test(t)) return "Olá! Eu sou a Mara, assistente da Khaireluna Tech. Pergunte sobre produtos, preços, mentoria, serviços, entrega ou como criar sua conta.";
  return "Posso ajudar com produtos, preços, mentoria, serviços, entrega, pagamento pelo Mercado Pago, contato e como criar sua conta. O que você quer saber?";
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
    const comprar = e.target.closest("[data-comprar]"); if (comprar) { comprarAgora(comprar.dataset.comprar); return; }
    const add = e.target.closest("[data-add]"); if (add) { addCarrinho(add.dataset.add); return; }
    const det = e.target.closest("[data-detalhe]"); if (det) { mostrarDetalhe(det.dataset.detalhe); return; }
    const orc = e.target.closest("[data-orcamento]"); if (orc) {
      const p = produtoPorId(orc.dataset.orcamento);
      document.getElementById("serv-tipo").value = p.id === "servico-site" ? "Criação de site" : p.id === "servico-programa" ? "Programa / sistema sob medida" : p.id === "servico-assistente-virtual" ? "Assistente virtual para empresas" : p.id === "servico-automacao-iot" ? "Assistente de voz / IoT" : "Outro";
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
  document.getElementById("btn-pagar-total").addEventListener("click", pagarTotal);
  tratarRetornoPagamento();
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
