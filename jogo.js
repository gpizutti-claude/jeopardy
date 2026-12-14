// Lógica do telão: menu, painel, pistas, Daily Double, pergunta final e placar.
"use strict";

const VALORES = { 1: [100, 200, 300, 400, 500], 2: [200, 400, 600, 800, 1000] };
const CHAVE = "jeopardy-telao-v2", CHAVE_HIST = "jeopardy-historico-v1";
const SEG_BUZINA = 10, SEG_DD = 15, SEG_FINAL = 30;

// ---------- Painel de exemplo ----------
const p = (pista, resposta, explicacao, dificuldade) => ({ pista, resposta, explicacao, dificuldade });
const EXEMPLO = {
  titulo: "Painel de exemplo", origem: "exemplo",
  rodadas: {
    1: [
      { nome: "Artrites", pistas: [
        p("ESTE autoanticorpo, dirigido contra a porção Fc da IgG, é o clássico da artrite reumatoide.", "Fator reumatoide.", "Positivo em cerca de 70 a 80% dos casos, mas pouco específico: aparece em idosos, hepatite C e outras doenças."),
        p("ESTE anticorpo é mais específico que o fator reumatoide para artrite reumatoide.", "Anti-CCP.", "Especificidade em torno de 95%; pode preceder a doença em anos e indica pior prognóstico erosivo."),
        p("ESTE sinal ultrassonográfico da gota é uma linha hiperecoica sobre a cartilagem.", "Sinal do duplo contorno.", "Representa depósito de urato monossódico na superfície da cartilagem hialina."),
        p("ESTA articulação costuma ser poupada na artrite reumatoide e acometida na osteoartrite das mãos.", "Interfalângica distal.", "Nódulos de Heberden ocorrem nas IFD na osteoartrite; a AR prefere MCF, IFP e punhos."),
        p("ESTE cristal tem birrefringência positiva fraca à luz polarizada.", "Pirofosfato de cálcio.", "Cristais romboides; o urato é em agulha com birrefringência negativa forte.") ] },
      { nome: "Lúpus", pistas: [
        p("ESTE exame de triagem é positivo em mais de 95% dos pacientes com lúpus.", "FAN.", "Alta sensibilidade e baixa especificidade; é critério de entrada no ACR/EULAR 2019."),
        p("ESTE anticorpo é muito específico para lúpus e acompanha a atividade da nefrite.", "Anti-DNA de dupla hélice.", "Os títulos sobem com a atividade renal, junto com o consumo de complemento."),
        p("ESTA lesão de pele em asa de borboleta poupa o sulco nasolabial.", "Eritema malar.", "Lesão do lúpus cutâneo agudo, fotossensível."),
        p("ESTE antimalárico é recomendado para quase todos os pacientes com lúpus.", "Hidroxicloroquina.", "Reduz surtos, trombose e mortalidade; exige rastreio oftalmológico."),
        p("ESTE anticorpo materno associa-se ao bloqueio cardíaco congênito.", "Anti-Ro/SSA.", "Atravessa a placenta e lesa o sistema de condução fetal; a hidroxicloroquina reduz o risco.") ] },
      { nome: "Vasculites", pistas: [
        p("ESTA vasculite de grandes vasos causa cefaleia e claudicação de mandíbula em idosos.", "Arterite de células gigantes.", "Risco de amaurose; corticoide em dose alta não deve esperar a biópsia."),
        p("ESTE ANCA, de padrão citoplasmático, associa-se à granulomatose com poliangiite.", "Anti-PR3 (c-ANCA).", "O anti-MPO (p-ANCA) associa-se mais à poliangiite microscópica."),
        p("ESTA vasculite da infância cursa com púrpura palpável, dor abdominal e artrite.", "Vasculite por IgA (Henoch-Schönlein).", "A vasculite mais comum da infância; acompanhar a função renal."),
        p("ESTA doença causa aftas orais e genitais recorrentes e uveíte.", "Doença de Behçet.", "Vasculite de vasos de todos os calibres; teste de patergia pode ser positivo."),
        p("ESTA vasculite com asma e eosinofilia era chamada de Churg-Strauss.", "Granulomatose eosinofílica com poliangiite.", "ANCA positivo em cerca de 40%, geralmente anti-MPO.") ] },
      { nome: "Sjögren", pistas: [
        p("ESTE sintoma faz o paciente precisar de água para engolir um biscoito seco.", "Xerostomia.", "Boca seca; é pergunta de triagem nos critérios de classificação."),
        p("ESTAS glândulas, à frente das orelhas, aumentam de forma recorrente.", "Parótidas.", "Aumento persistente de parótida levanta suspeita de linfoma."),
        p("ESTE teste mede a produção de lágrima com uma tira de papel.", "Teste de Schirmer.", "Positivo se até 5 mm em 5 minutos."),
        p("ESTE achado da biópsia de glândula salivar labial vale 3 pontos nos critérios de 2016.", "Focus score maior ou igual a 1.", "O outro item de 3 pontos é o anti-Ro/SSA positivo."),
        p("ESTA neoplasia tem risco muito aumentado no Sjögren.", "Linfoma não Hodgkin (MALT).", "Fatores de risco: parotidomegalia, púrpura, crioglobulinemia e C4 baixo.") ] },
      { nome: "Espondiloartrites", pistas: [
        p("ESTE alelo HLA é o mais associado à espondilite anquilosante.", "HLA-B27.", "Presente em cerca de 90% dos pacientes com EA em populações europeias."),
        p("ESTA inflamação da inserção de tendões e ligamentos é típica das espondiloartrites.", "Entesite.", "O calcâneo (Aquiles e fáscia plantar) é local clássico."),
        p("ESTE dedo em salsicha é comum na artrite psoriásica.", "Dactilite.", "Inflamação do dedo inteiro, de tendões e articulações."),
        p("ESTE teste mede a mobilidade da coluna lombar em flexão.", "Teste de Schober.", "Aumento menor que 5 cm a partir de 10 cm sugere limitação."),
        p("ESTA manifestação ocular é a extra-articular mais comum da espondilite.", "Uveíte anterior aguda.", "Unilateral, alternante, com dor e vermelhidão.") ] },
      { nome: "Farmacologia", pistas: [
        p("ESTA vitamina é prescrita junto com o metotrexato para reduzir efeitos adversos.", "Ácido fólico.", "Reduz mucosite, alterações hepáticas e citopenias."),
        p("ESTE exame rastreia tuberculose latente antes do anti-TNF.", "PPD ou IGRA.", "Se positivo, tratar a infecção latente antes ou junto do início."),
        p("ESTE antídoto é usado na intoxicação por metotrexato.", "Ácido folínico (leucovorina).", "Contorna o bloqueio da di-hidrofolato redutase."),
        p("ESTE inibidor da xantina oxidase é o hipouricemiante mais usado.", "Alopurinol.", "Iniciar em dose baixa e titular; atenção ao HLA-B*58:01."),
        p("ESTES exames oftalmológicos monitoram a toxicidade da hidroxicloroquina.", "Campo visual e OCT.", "Rastreio anual após 5 anos de uso, ou antes se houver fatores de risco.") ] },
    ],
    2: null,
  },
  final: { categoria: "Critérios", pista: "Nos critérios ACR/EULAR 2016 para Sjögren, ESTES dois itens valem 3 pontos cada.",
    resposta: "Anti-Ro/SSA e focus score maior ou igual a 1.", explicacao: "Os demais itens valem 1 ponto; a classificação exige 4 pontos." },
};
EXEMPLO.rodadas[1].forEach(c => c.pistas.forEach((q, i) => q.dificuldade = ["facil", "facil", "media", "dificil", "dificil"][i]));

// ---------- Estado ----------
let estado = null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Imagens: uma célula pode ter vários endereços separados por ";" ou quebra de linha.
// Links de compartilhamento do Google Drive viram links diretos da imagem.
const ID_DRIVE = /(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]{20,})/;
function urlImagem(u) {
  const m = u.match(ID_DRIVE);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w1600` : u;
}
function listaImagens(s) {
  if (!s) return [];
  return String(s).split(/[;\n]+|\s+(?=https?:\/\/)/).map(x => x.trim()).filter(Boolean).map(urlImagem);
}
// Se o link direto do Drive falhar, tenta a miniatura grande do próprio Drive.
function imagemFalhou(img) {
  const m = img.src.match(/lh3\.googleusercontent\.com\/d\/([\w-]+)/);
  if (m && !img.dataset.tentou) { img.dataset.tentou = "1"; img.src = `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`; }
}
function htmlImagens(s, alt) {
  const l = listaImagens(s);
  return l.map(u => `<img src="${esc(u)}" alt="${esc(alt)}" referrerpolicy="no-referrer" onerror="imagemFalhou(this)">`).join("");
}
// Foto em tela cheia: clique numa foto do telão (ou comando do celular do apresentador).
const foto = { lista: [], i: -1 };
function abrirFoto(lista, i = 0) {
  if (!lista.length) return;
  foto.lista = lista; foto.i = Math.min(Math.max(0, i), lista.length - 1); mostrarFoto();
}
function mostrarFoto() {
  const img = $("#foto img"); img.dataset.tentou = ""; img.onerror = () => imagemFalhou(img);
  img.src = foto.lista[foto.i];
  $("#foto .cont").textContent = foto.lista.length > 1 ? `Foto ${foto.i + 1} de ${foto.lista.length} · ← → trocam · Esc fecha` : "Clique ou Esc para fechar";
  $("#foto").classList.add("aberta"); window.publicarHost?.();
}
function proximaFoto(d = 1) { if (foto.i < 0) return; foto.i = (foto.i + d + foto.lista.length) % foto.lista.length; mostrarFoto(); }
function fecharFoto() { if (foto.i < 0) return; foto.i = -1; $("#foto").classList.remove("aberta"); $("#foto img").removeAttribute("src"); window.publicarHost?.(); }
function fotoAberta() { return foto.i >= 0; }
document.addEventListener("click", ev => {
  if (ev.target.closest("#foto")) { fecharFoto(); return; }
  const img = ev.target.closest(".imagem img, .figResp img");
  if (!img) return;
  const grupo = [...img.parentElement.querySelectorAll("img")];
  abrirFoto(grupo.map(x => x.currentSrc || x.src), grupo.indexOf(img));
});
function porImagens(el, s, alt) {
  el.innerHTML = htmlImagens(s, alt);
  el.style.setProperty("--n", Math.max(1, listaImagens(s).length));
}
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {} }
function carregar() { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch (_) { return null; } }
function historico() { try { return JSON.parse(localStorage.getItem(CHAVE_HIST)) || []; } catch (_) { return []; } }

function novoJogo(painel, nomesEquipes, comDD = true) {
  const e = { tela: "jogo", painel, rodada: 1, usadas: {}, controle: null, dailyDoubles: {}, semDD: !comDD,
    equipes: nomesEquipes.map(nome => ({ nome, pontos: 0 })) };
  for (const r of [1, 2]) {   // um Daily Double por painel, fora da linha de menor valor
    if (!comDD || !painel.rodadas[r]) continue;
    e.dailyDoubles[`${r}-${Math.floor(Math.random() * 6)}-${1 + Math.floor(Math.random() * 4)}`] = true;
  }
  return e;
}
function mostrarTela(id) { document.querySelectorAll(".tela").forEach(t => t.classList.toggle("ativa", t.id === id)); }

// =====================================================================
// MENU
// =====================================================================
let banco = [], prontos = [], painelExcel = null, equipesMenu = null;
const menu = { modo: "sortear", formato: "unico", final: true, dd: true, temas: null, fora: new Set(), pronto: null };
// Subcategorias escolhidas: todas as dos grandes grupos marcados, menos as desmarcadas (menu.fora).
const categoriasEscolhidas = () => [...new Set(banco.filter(q => menu.temas?.has(q.tema) && !menu.fora.has(q.categoria)).map(q => q.categoria))];

function abrirMenu() {
  mostrarTela("menu");
  const salvo = carregar();
  equipesMenu ||= salvo?.equipes?.map(q => q.nome) || ["Equipe 1", "Equipe 2", "Equipe 3"];
  desenharEquipesMenu(); window.salaEventos?.equipesMudaram(); publicarHost();
  $("#menuContinuar").style.display = salvo?.painel ? "" : "none";
  atualizarHistorico();
}

function desenharEquipesMenu() {
  const d = $("#menuEquipes"); d.innerHTML = "";
  equipesMenu.forEach((n, i) => {
    const l = document.createElement("div"); l.className = "equipe-linha";
    l.innerHTML = `<input type="text" maxlength="24" value="${esc(n)}" aria-label="Nome da equipe ${i + 1}"><button title="Remover equipe">×</button>`;
    l.querySelector("input").oninput = ev => { equipesMenu[i] = ev.target.value; };
    l.querySelector("input").onchange = () => window.salaEventos?.equipesMudaram();
    l.querySelector("button").onclick = () => { if (equipesMenu.length > 1) { equipesMenu.splice(i, 1); desenharEquipesMenu(); window.salaEventos?.equipeRemovida(i); window.salaEventos?.equipesMudaram(); } };
    d.appendChild(l);
  });
  $("#menuAddEquipe").disabled = equipesMenu.length >= 8;
}
$("#menuAddEquipe").onclick = () => { equipesMenu.push(`Equipe ${equipesMenu.length + 1}`); desenharEquipesMenu(); window.salaEventos?.equipesMudaram(); };

// Equipes vistas pela sala: as do menu (antes de começar) ou as do jogo em andamento.
const noMenu = () => $("#menu").classList.contains("ativa") || !estado?.equipes;
function nomesEquipes() { return noMenu() ? (equipesMenu || ["Equipe 1", "Equipe 2", "Equipe 3"]).map((n, i) => n.trim() || `Equipe ${i + 1}`) : estado.equipes.map(q => q.nome); }
// Um celular pediu uma equipe com este nome: reaproveita a de mesmo nome ou cria uma nova. Devolve o número, ou -1 se estiver cheio.
function equipeDoCelular(nome) {
  const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const lista = nomesEquipes(), achou = lista.findIndex(n => norm(n) === norm(nome));
  if (achou >= 0) return achou;
  if (lista.length >= 8) return -1;
  if (noMenu()) { equipesMenu ||= lista; equipesMenu.push(nome); desenharEquipesMenu(); }
  else { estado.equipes.push({ nome, pontos: 0 }); salvar(); desenharPlacar(); }
  window.salaEventos?.equipesMudaram();
  return lista.length;
}

// ---- modo, formato e pergunta final ----
document.querySelectorAll(".modo").forEach(b => b.onclick = () => escolherModo(b.dataset.modo));
function escolherModo(m) {
  menu.modo = m;
  document.querySelectorAll(".modo").forEach(b => b.classList.toggle("ativo", b.dataset.modo === m));
  $("#areaSortear").hidden = m !== "sortear"; $("#areaPronto").hidden = m !== "pronto"; $("#areaExcel").hidden = m !== "excel";
  atualizarViabilidade(); publicarHost();
}
function segmentado(id, aoMudar) {
  $(id).querySelectorAll("button").forEach(b => b.onclick = () => {
    $(id).querySelectorAll("button").forEach(x => x.classList.toggle("ativo", x === b)); aoMudar(b.dataset.v); publicarHost();
  });
}
segmentado("#segFormato", v => { menu.formato = v; atualizarViabilidade(); });
segmentado("#segFinal", v => { menu.final = v === "sim"; });
segmentado("#segDD", v => { menu.dd = v === "sim"; });
$("#usarExemplo").onclick = () => comecar("exemplo");

// ---- banco de questões ----
async function carregarBancoPadrao() {
  try {
    const r = await fetch("banco/questoes.json", { cache: "no-store" });
    if (!r.ok) throw new Error(r.status === 404 ? "o banco ainda não foi publicado no site" : "erro " + r.status);
    usarBanco(await r.json(), "banco do site");
  } catch (e) {
    banco = [];
    $("#bancoStatus").textContent = `Banco indisponível: ${e.message}. Use um Excel ou o painel de exemplo.`;
    $("#temas").innerHTML = ""; atualizarViabilidade();
  }
  try {
    const r = await fetch("banco/paineis.json", { cache: "no-store" });
    if (!r.ok) throw new Error();
    prontos = (await r.json()).paineis || [];
  } catch (_) { prontos = []; }
  desenharProntos();
}
function usarBanco(json, nome) {
  banco = Banco.prepararBanco(json);
  const r = Banco.resumo(banco), temas = Object.keys(r).sort((a, b) => a.localeCompare(b, "pt"));
  const img = banco.filter(q => q.imagem).length;
  $("#bancoStatus").textContent = `${banco.length} pistas em ${temas.length} grupos${img ? `, ${img} com imagem` : ""} (${nome}). Escolha os grupos e, se quiser, as subcategorias:`;
  menu.temas = new Set(temas.filter(t => /reumato|sj[oö]gren/i.test(t)));
  if (!menu.temas.size) menu.temas = new Set(temas);
  const d = $("#temas"); d.innerHTML = "";
  const todos = document.createElement("button"); todos.className = "pilula todos"; todos.textContent = "Todos";
  todos.onclick = () => { const tudo = menu.temas.size === temas.length; menu.temas = new Set(tudo ? [] : temas); marcar(); };
  temas.forEach(t => {
    const b = document.createElement("button"); b.className = "pilula"; b.dataset.tema = t;
    b.innerHTML = `${esc(t)}<small>${r[t].total}</small>`;
    b.onclick = () => { menu.temas.has(t) ? menu.temas.delete(t) : menu.temas.add(t); marcar(); };
    d.appendChild(b);
  });
  d.appendChild(todos);
  function marcar() { d.querySelectorAll("[data-tema]").forEach(b => b.classList.toggle("ativo", menu.temas.has(b.dataset.tema))); desenharSubcategorias(); atualizarViabilidade(); publicarHost(); }
  menu.fora = new Set();
  marcar();
}
// Lista as subcategorias de cada grande grupo marcado; um toque liga ou desliga cada uma.
function desenharSubcategorias() {
  const d = $("#subcats"); if (!d) return;
  const abertos = new Set([...d.querySelectorAll("details[open]")].map(x => x.dataset.tema));
  d.innerHTML = "";
  const temas = [...menu.temas].sort((a, b) => a.localeCompare(b, "pt"));
  for (const t of temas) {
    const cont = {}; banco.filter(q => q.tema === t).forEach(q => cont[q.categoria] = (cont[q.categoria] || 0) + 1);
    const cats = Object.keys(cont).sort((a, b) => a.localeCompare(b, "pt"));
    const det = document.createElement("details"); det.className = "subgrupo"; det.dataset.tema = t; det.open = abertos.has(t);
    const resumoTxt = () => { const n = cats.filter(c => !menu.fora.has(c)).length; return `Subcategorias de ${t}: ${n === cats.length ? "todas" : `${n} de ${cats.length}`}`; };
    const sum = document.createElement("summary"); sum.textContent = resumoTxt(); det.appendChild(sum);
    const p = document.createElement("div"); p.className = "pilulas mini";
    const atualizar = () => { p.querySelectorAll("[data-cat]").forEach(b => b.classList.toggle("ativo", !menu.fora.has(b.dataset.cat))); sum.textContent = resumoTxt(); atualizarViabilidade(); publicarHost(); };
    cats.forEach(c => {
      const b = document.createElement("button"); b.className = "pilula"; b.dataset.cat = c;
      b.innerHTML = `${esc(c)}<small>${cont[c]}</small>`;
      b.onclick = () => { menu.fora.has(c) ? menu.fora.delete(c) : menu.fora.add(c); atualizar(); };
      p.appendChild(b);
    });
    const todas = document.createElement("button"); todas.className = "pilula todos"; todas.textContent = "Todas / nenhuma";
    todas.onclick = () => { const tudo = cats.every(c => !menu.fora.has(c)); cats.forEach(c => tudo ? menu.fora.add(c) : menu.fora.delete(c)); atualizar(); };
    p.appendChild(todas); det.appendChild(p); d.appendChild(det);
    atualizar();
  }
}
function atualizarViabilidade() {
  const v = $("#viabilidade"); if (!v) return;
  if (menu.modo !== "sortear" || !banco.length) { v.textContent = ""; return; }
  const sel = banco.filter(q => menu.temas.has(q.tema) && !menu.fora.has(q.categoria) && (!$("#opRevisadas").checked || q.status === "revisada"));
  const cont = {}; sel.forEach(q => cont[q.categoria] = (cont[q.categoria] || 0) + 1);
  const n = Object.values(cont).filter(x => x >= 5).length, precisa = menu.formato === "duplo" ? 12 : 6;
  v.textContent = !menu.temas.size ? "Escolha pelo menos um grupo."
    : n >= precisa ? `${n} categorias disponíveis: dá para sortear ${menu.formato === "duplo" ? "o painel duplo" : "o painel"} sem repetir nenhuma.`
    : `Só ${n} subcategorias com pistas suficientes; ${menu.formato === "duplo" ? "o painel duplo" : "o painel"} precisa de ${precisa}. Marque mais grupos ou subcategorias.`;
}
$("#opRevisadas").onchange = atualizarViabilidade;

function desenharProntos() {
  const d = $("#prontos");
  if (!prontos.length) { d.innerHTML = `<p class="nota">Ainda não há painéis prontos publicados no site.</p>`; return; }
  d.innerHTML = "";
  prontos.forEach((p, i) => {
    const b = document.createElement("button"); b.className = "pronto" + (menu.pronto === i ? " ativo" : "");
    const n = Array.isArray(p.rodadas) ? p.rodadas.filter(Boolean).length : Object.keys(p.rodadas || {}).length;
    b.innerHTML = `<b>${esc(p.titulo)}</b><small>${esc(p.descricao || "")}</small><small>${esc((p.temas || []).join(", "))} · ${n === 2 ? "único ou duplo" : "painel único"}</small>`;
    b.onclick = () => { menu.pronto = i; desenharProntos(); publicarHost(); };
    d.appendChild(b);
  });
}

function atualizarHistorico() {
  const n = historico().length;
  $("#historico").textContent = n ? `${n} pistas já usadas em jogos anteriores.` : "Nenhuma pista usada ainda.";
}
$("#limparHistorico").onclick = () => { try { localStorage.removeItem(CHAVE_HIST); } catch (_) {} atualizarHistorico(); };
$("#carregarBanco").onclick = () => $("#arquivoBanco").click();
$("#arquivoBanco").onchange = async ev => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  try { usarBanco(JSON.parse(await f.text()), f.name); } catch (e) { aviso("Arquivo de banco inválido: " + e.message); }
};
$("#menuImportar").onclick = () => $("#arquivo").click();

// ---- começar ----
$("#menuContinuar").onclick = () => { estado = carregar(); if (estado?.painel) { estado.tela = "jogo"; salvar(); entrarNoJogo(); } };
$("#menuComecar").onclick = () => comecar(menu.modo);
function comecar(modo) {
  const nomes = equipesMenu.map((n, i) => n.trim() || `Equipe ${i + 1}`);
  const duplo = menu.formato === "duplo";
  const op = { duplo, final: menu.final, imagens: $("#opImagens").checked, somenteRevisadas: $("#opRevisadas").checked,
    evitarIds: $("#opEvitar").checked ? historico() : [] };
  let painel;
  try {
    if (modo === "exemplo") painel = structuredClone(EXEMPLO);
    else if (modo === "excel") {
      if (!painelExcel) return aviso("Escolha primeiro um arquivo Excel.");
      painel = structuredClone(painelExcel);
      if (!duplo) painel.rodadas[2] = null;
    } else if (modo === "pronto") {
      if (!banco.length) return aviso("O banco de questões não está disponível.");
      if (menu.pronto == null) return aviso("Escolha um dos painéis prontos.");
      painel = Banco.montarPronto(banco, prontos[menu.pronto], op);
    } else {
      if (!banco.length) return aviso("O banco de questões não está disponível. Use um Excel ou o painel de exemplo.");
      if (!menu.temas.size) return aviso("Escolha pelo menos um grupo.");
      const temas = [...menu.temas], categorias = categoriasEscolhidas();
      if (!categorias.length) return aviso("Escolha pelo menos uma subcategoria.");
      painel = Banco.gerarJogo(banco, { ...op, temas, categorias, titulo: temas.length === 1 ? temas[0] : "Painel sorteado" });
    }
  } catch (e) { return aviso(e.message); }
  // pergunta final: sorteada do banco (ou a do arquivo, se não houver banco); removida se desligada
  if (!menu.final) painel.final = null;
  // Excel ou exemplo sem pergunta final: sorteia dentro dos grupos e subcategorias marcados no menu
  else if (modo !== "sortear" && modo !== "pronto" && !painel.final?.pista && banco.length)
    painel.final = Banco.sortearFinal(banco, painel, { ...op, temas: [...(menu.temas || [])], categorias: categoriasEscolhidas() });
  if (!duplo) painel.rodadas[2] = null;
  if (modo === "sortear" || modo === "pronto") {
    const ids = Banco.idsDoJogo(painel);
    try { localStorage.setItem(CHAVE_HIST, JSON.stringify([...new Set([...historico(), ...ids])])); } catch (_) {}
  }
  estado = novoJogo(painel, nomes, menu.dd);
  salvar(); entrarNoJogo();
  if (painel.avisos?.length) setTimeout(() => aviso(painel.avisos.join(" ")), 300);
}

function entrarNoJogo() { mostrarTela("jogo"); desenharTudo(); window.salaEventos?.equipesMudaram(); }
$("#btnMenu").onclick = () => { salvar(); equipesMenu = estado.equipes.map(q => q.nome); abrirMenu(); };

// =====================================================================
// PAINEL E PLACAR
// =====================================================================
function desenharPainel() {
  publicarHost();
  $("#titulo").textContent = "QUIZ SHOW · " + (estado.painel.titulo || "");
  document.querySelectorAll("#topo [data-rodada]").forEach(b => {
    b.classList.toggle("ativo", +b.dataset.rodada === estado.rodada);
    b.disabled = !estado.painel.rodadas[b.dataset.rodada];
  });
  $("#btnFinal").disabled = !estado.painel.final;
  const cats = estado.painel.rodadas[estado.rodada] || [];
  const p = $("#painel"); p.innerHTML = "";
  cats.forEach(c => { const d = document.createElement("div"); d.className = "cat"; d.textContent = c.nome; p.appendChild(d); });
  for (let l = 0; l < 5; l++) cats.forEach((c, ci) => {
    const k = `${estado.rodada}-${ci}-${l}`, b = document.createElement("button");
    b.className = "casa" + (estado.usadas[k] ? " usada" : "");
    b.textContent = "$" + VALORES[estado.rodada][l];
    if (!estado.usadas[k]) b.onclick = ev => abrirCasa(ci, l, ev.currentTarget);
    p.appendChild(b);
  });
}

function desenharPlacar() {
  const pl = $("#placar"); pl.innerHTML = "";
  const jog = window.salaEventos?.jogadoresPorEquipe?.() || {};
  estado.equipes.forEach((q, i) => {
    const d = document.createElement("div"); d.className = "equipe" + (estado.controle === i ? " controle" : "");
    d.innerHTML = `<input class="nome" value="${esc(q.nome)}" title="Nome da equipe">
      <div class="pontos ${q.pontos < 0 ? "neg" : ""}" title="Clique para ajustar">${q.pontos < 0 ? "−$" + Math.abs(q.pontos) : "$" + q.pontos}</div>
      <div class="jog">${esc((jog[i] || []).join(", "))}</div>`;
    d.querySelector(".nome").onchange = ev => { q.nome = ev.target.value; salvar(); window.salaEventos?.equipesMudaram(); };
    d.querySelector(".pontos").onclick = () => editarPontos(i);
    pl.appendChild(d);
  });
  const add = document.createElement("button"); add.id = "addEquipe"; add.textContent = "+"; add.title = "Adicionar equipe";
  publicarHost();
  add.onclick = () => { if (estado.equipes.length < 8) { estado.equipes.push({ nome: `Equipe ${estado.equipes.length + 1}`, pontos: 0 }); salvar(); desenharPlacar(); window.salaEventos?.equipesMudaram(); } };
  pl.appendChild(add);
}
function editarPontos(i) {
  const q = estado.equipes[i];
  abrirModal(`<h2>${esc(q.nome)}</h2>
    <p>Pontos: <input id="novoPonto" type="number" value="${q.pontos}" style="width:140px"></p>
    <div class="botoes"><button id="remEquipe">Remover equipe</button><button onclick="fecharModal()">Cancelar</button><button class="primario" id="okPonto">Salvar</button></div>`);
  $("#okPonto").onclick = () => { q.pontos = +$("#novoPonto").value || 0; salvar(); desenharPlacar(); fecharModal(); };
  $("#remEquipe").onclick = () => { if (estado.equipes.length > 1) { estado.equipes.splice(i, 1); if (estado.controle === i) estado.controle = null; else if (estado.controle > i) estado.controle--; salvar(); desenharPlacar(); window.salaEventos?.equipeRemovida(i); window.salaEventos?.equipesMudaram(); } fecharModal(); };
}
function pontuar(i, v) {
  estado.equipes[i].pontos += v;
  if (v > 0) estado.controle = i;
  salvar(); desenharPlacar();
}

// =====================================================================
// PISTA
// =====================================================================
let atual = null;

function abrirCasa(ci, l, botao) {
  const cat = estado.painel.rodadas[estado.rodada][ci], pista = cat.pistas[l];
  const k = `${estado.rodada}-${ci}-${l}`;
  atual = { k, valor: VALORES[estado.rodada][l], cat: cat.nome, ...normPista(pista), dd: !!estado.dailyDoubles[k] };
  atual.valorCasa = atual.valor;
  if (botao) {
    const r = botao.getBoundingClientRect();
    $("#pista").style.setProperty("--ox", `${r.left + r.width / 2}px`); $("#pista").style.setProperty("--oy", `${r.top + r.height / 2}px`);
  }
  if (atual.dd) abrirDailyDouble(); else mostrarPista();
}
function normPista(x) {
  if (Array.isArray(x)) return { pista: x[0], resposta: x[1], explicacao: x[2] || "" };
  return { pista: x.pista, resposta: x.resposta, explicacao: x.explicacao || "", imagem: x.imagem || null, credito: x.credito || "",
    imagemResposta: x.imagemResposta || null, creditoResposta: x.creditoResposta || "", id: x.id };
}

function mostrarPista() {
  const pi = $("#pista");
  pi.className = "sobre aberta" + (atual.imagem ? " com-imagem" : "") + (atual.imagemResposta ? " com-imgresp" : "");
  $("#pRotulo").textContent = atual.dd ? `${atual.cat} · Daily Double de ${estado.equipes[atual.ddEquipe].nome}: $${atual.valor}` : `${atual.cat} · $${atual.valor}`;
  $("#pTexto").textContent = atual.pista;
  porImagens($("#pImagem"), atual.imagem, "Imagem da pista");
  $("#pResposta").textContent = atual.resposta;
  $("#pExplicacao").textContent = atual.explicacao || "";
  $("#pExplicacao").classList.toggle("tem", !!atual.explicacao);
  $("#pCredito").textContent = atual.credito ? "Imagem: " + atual.credito : "";
  porImagens($("#pImgResp"), atual.imagemResposta, "Imagem da resposta"); $("#pFigResp").classList.toggle("tem", !!atual.imagemResposta);
  $("#pCredResp").textContent = atual.creditoResposta || "";
  $("#ranking").innerHTML = "";
  pararCrono();
  if (atual.dd) { iniciarCrono(SEG_DD); }
  else window.salaEventos?.pistaAberta();
  desenharAcoes();
}

function desenharAcoes() {
  const a = $("#pAcoes"); a.innerHTML = "";
  if (!atual) return;
  const equipes = atual.dd ? [atual.ddEquipe] : estado.equipes.map((_, i) => i);
  if (!atual.dd && !atual.liberada) {
    const lib = document.createElement("button"); lib.className = "liberar";
    lib.textContent = window.salaEventos?.ativa() ? "Liberar buzina e cronômetro (Espaço)" : "Iniciar cronômetro (Espaço)";
    lib.onclick = liberar; a.append(lib);
  }
  equipes.forEach(i => {
    const q = estado.equipes[i], g = document.createElement("span");
    g.className = "grupo" + (atual.vencedor === i ? " vencedor" : "");
    g.innerHTML = `<span>${esc(q.nome)}</span>`;
    const mais = document.createElement("button"); mais.className = "mais"; mais.textContent = `✓ +${atual.valor}`;
    const menos = document.createElement("button"); menos.className = "menos"; menos.textContent = `✗ −${atual.valor}`;
    const marca = atual.julgadas?.[i];
    if (marca) { mais.disabled = menos.disabled = true; (marca > 0 ? mais : menos).style.outline = "3px solid #fff"; }
    mais.onclick = () => julgar(i, +1); menos.onclick = () => julgar(i, -1);
    g.append(mais, menos); a.append(g);
  });
  const rev = document.createElement("button"); rev.textContent = "Mostrar resposta (R)"; rev.onclick = revelar;
  const vol = document.createElement("button"); vol.textContent = "Voltar ao painel (Esc)"; vol.onclick = fecharPista;
  a.append(rev, vol);
  publicarHost();
}
function julgar(i, sinal) {
  if (!atual || atual.final || !estado.equipes[i] || (atual.dd && atual.ddEquipe !== i)) return;
  atual.julgadas ||= {};
  if (atual.julgadas[i]) return;
  atual.julgadas[i] = sinal; pontuar(i, sinal * atual.valor);
  if (sinal > 0 || atual.dd) revelar();
  desenharAcoes();
}

function liberar() {
  if (!atual || atual.dd || atual.final || atual.liberada) return;
  atual.liberada = true;
  const online = window.salaEventos?.ativa() && window.salaEventos.liberar(() => iniciarCrono(SEG_BUZINA));
  if (!online) iniciarCrono(SEG_BUZINA);
  desenharAcoes();
}
// chamado pela sala quando o ranking da buzina muda
window.aoResultadoBuzina = lista => {
  if (!atual || !lista?.length) return;
  const eq = lista[0].equipe;
  atual.vencedor = typeof eq === "number" ? eq : null;
  desenharAcoes();
};
function revelar() { if (!atual) return; $("#pista").classList.add("revelada"); pararCrono(); publicarHost(); }
function fecharPista() { fecharFoto();
  if (!atual) return;
  estado.usadas[atual.k] = true;
  if (!atual.final) estado.ultima = atual.k;
  atual = null; pararCrono(); salvar();
  $("#pista").className = "sobre"; $("#dd").className = "sobre";
  window.salaEventos?.pistaFechada();
  desenharPainel(); desenharPlacar();
}

// ---------- Cronômetro ----------
let cronoId = null;
function iniciarCrono(seg, aoFim) {
  pararCrono();
  const t = $("#timer"), barra = t.querySelector("i"), num = t.querySelector("b");
  const fim = performance.now() + seg * 1000;
  t.className = "ativo"; barra.style.transition = "none"; barra.style.transform = "scaleX(1)";
  requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.transition = `transform ${seg}s linear`; barra.style.transform = "scaleX(0)"; }));
  const passo = () => {
    const resta = Math.max(0, Math.ceil((fim - performance.now()) / 1000));
    num.textContent = resta;
    if (resta <= 3 && resta > 0 && num.dataset.ult != resta) bip(660, .08);
    num.dataset.ult = resta;
    if (resta === 0) { t.classList.add("fim"); clearInterval(cronoId); cronoId = null; bip(300, .7); aoFim?.(); }
  };
  passo(); cronoId = setInterval(passo, 100);
}
function pararCrono() { clearInterval(cronoId); cronoId = null; $("#timer").className = ""; }

// ---------- Sons sintetizados (sem músicas de terceiros) ----------
let audio = null;
function bip(freq = 440, dur = .3, tipo = "sine", vol = .25) {
  try {
    audio ||= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (_) {}
}
function somDailyDouble() {
  try {
    audio ||= new AudioContext();
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(1400, t + 1.4);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.18, t + .2); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.7);
    [0, .12, .24].forEach((d, i) => setTimeout(() => bip([784, 988, 1319][i], .35, "triangle", .3), 1500 + d * 1000));
  } catch (_) {}
}

// =====================================================================
// DAILY DOUBLE
// =====================================================================
// Aposta do Daily Double: mínimo = valor original da casa; máximo = todo o placar da equipe.
// Se o placar for menor que o valor da casa (ou negativo), a aposta é exatamente o valor da casa.
function minDD() { return atual?.valorCasa ?? atual?.valor ?? 100; }
function maxDD(i) { return Math.max(estado.equipes[i].pontos, minDD()); }
function abrirDailyDouble() {
  const dd = $("#dd"); dd.className = "sobre aberta animando";
  somDailyDouble();
  setTimeout(() => { if (atual?.dd) instrucoesDD(); }, 2300);
}
function instrucoesDD() {
  const dd = $("#dd"); dd.className = "sobre aberta instrucoes";
  const eq = estado.controle ?? 0;
  $("#ddCaixa").innerHTML = `
    <p><b>${esc(atual.cat)}</b></p>
    <p>A equipe que escolheu esta casa responde <b>sozinha</b>, sem buzina, e é <b>obrigada a responder</b>.
       A aposta vai do valor desta casa ($${minDD()}) até tudo o que a equipe tem no placar
       (se tiver menos que isso, aposta o valor da casa).
       Se acertar, ganha a aposta; se errar, perde.</p>
    <div class="linha">
      <label>Equipe <select id="ddEquipe">${estado.equipes.map((q, i) => `<option value="${i}" ${i === eq ? "selected" : ""}>${esc(q.nome)}</option>`).join("")}</select></label>
      <span>Aposta: <span class="max" id="ddMax"></span></span>
    </div>
    <div class="linha">
      <input id="ddValor" type="number" min="${minDD()}" step="100" value="${minDD()}" placeholder="aposta" inputmode="numeric">
      <button class="btn ouro" id="ddOk" style="font-size:22px">Mostrar pista</button>
    </div>
    <p class="nota" id="ddNota" style="font-size:.75em;opacity:.8"></p>`;
  const atualizar = () => {
    const i = +$("#ddEquipe").value, max = maxDD(i), min = minDD();
    $("#ddMax").textContent = min === max ? `$${min}` : `de $${min} até $${max}`; $("#ddValor").max = max;
    const v = +$("#ddValor").value; if (!(v >= min && v <= max)) $("#ddValor").value = min;
    $("#ddNota").textContent = window.salaEventos?.ativa() ? "Os celulares desta equipe também podem digitar a aposta." : "";
    window.salaEventos?.dailyDouble?.(i, max, min);
    publicarHost();
  };
  $("#ddEquipe").onchange = atualizar; atualizar();
  $("#ddValor").oninput = publicarHost;
  $("#ddValor").focus();
  $("#ddValor").addEventListener("keydown", e => { if (e.key === "Enter") confirmarDD(); });
  $("#ddOk").onclick = confirmarDD;
}
window.aoApostaDD = v => { const c = $("#ddValor"); if (c && atual?.dd) { c.value = v; c.animate([{ background: "#ffe066" }, { background: "#fff" }], 600); publicarHost(); } };
function confirmarDD() {
  const i = +$("#ddEquipe").value, max = maxDD(i), min = minDD();
  let v = Math.round(+$("#ddValor").value);
  if (!(v >= min)) { $("#ddNota").textContent = `A aposta mínima é $${min}, o valor desta casa.`; publicarHost(); return; }
  if (v > max) { $("#ddNota").textContent = `A aposta máxima é $${max}.`; publicarHost(); return; }
  atual.valor = v; atual.ddEquipe = i;
  $("#dd").className = "sobre";
  window.salaEventos?.dailyDoubleFim?.();
  mostrarPista();
}

// =====================================================================
// PERGUNTA FINAL
// =====================================================================
let fin = null; // { etapa, apostas:{i:v}, respostas:{i:txt}, julgadas:{i:±1} }
function abrirFinal() {
  const f = estado.painel.final; if (!f) return aviso("Este painel não tem pergunta final.");
  atual = { final: true, ...normPista(f), cat: f.categoria };
  fin = { etapa: "apostas", apostas: {}, respostas: {}, julgadas: {} };
  window.salaEventos?.finalApostas?.(estado.equipes.map(q => Math.max(0, q.pontos)));
  desenharFinal();
  bip(523, .2, "triangle"); setTimeout(() => bip(784, .4, "triangle"), 200);
}
window.aoDadosFinal = dados => {   // { equipe: { aposta, resposta } } vindos dos celulares
  if (!fin) return;
  for (const [i, d] of Object.entries(dados || {})) {
    if (d.aposta != null && fin.etapa === "apostas") fin.apostas[i] = Math.min(Math.max(0, Math.round(d.aposta)), Math.max(0, estado.equipes[i]?.pontos ?? 0));
    // aceita também respostas que chegam logo após o encerramento (rascunho enviado automaticamente), se ainda não houver uma
    if (d.resposta != null && (fin.etapa === "pista" || (["revelar", "correta"].includes(fin.etapa) && !fin.respostas[i] && !fin.julgadas[i])))
      fin.respostas[i] = String(d.resposta).slice(0, 200);
  }
  if (fin.etapa !== "placar") desenharFinal();
};
function desenharFinal() {
  $("#pista").prepend($("#timer")); // tira o cronômetro antes de redesenhar
  const d = $("#final"); d.className = "sobre aberta" + (atual.imagem && fin.etapa !== "apostas" ? " com-imagem" : "");
  const f = atual, eqs = estado.equipes;
  const chips = campo => `<div class="final-equipes">${eqs.map((q, i) => `<div class="chip ${fin[campo][i] != null && fin[campo][i] !== "" ? "ok" : ""}" data-i="${i}">
      <b>${esc(q.nome)}</b><small>${fin[campo][i] != null && fin[campo][i] !== "" ? (campo === "apostas" ? "aposta registrada" : "resposta registrada") : "aguardando…"}</small></div>`).join("")}</div>`;
  let html = `<div class="final-titulo">PERGUNTA FINAL</div><div class="final-cat">${esc(f.cat)}</div>`;
  if (fin.etapa === "apostas") {
    html += `<p style="font-size:20px;text-align:center;max-width:900px">Cada equipe aposta em segredo, pelo celular, de $0 até o próprio placar. Sem celular, clique no nome da equipe para digitar.</p>
      ${chips("apostas")}
      <div class="acoes"><button class="liberar" id="fPista">Mostrar a pista (${SEG_FINAL} s)</button><button id="fSair">Voltar ao painel</button></div>`;
  } else if (fin.etapa === "pista") {
    html += `<div class="imagem" style="--n:${Math.max(1, listaImagens(f.imagem).length)}">${htmlImagens(f.imagem, "Imagem da pista")}</div><div class="texto">${esc(f.pista)}</div>${chips("respostas")}
      <div class="acoes"><button class="liberar" id="fRevelar">Encerrar e revelar respostas</button></div>`;
  } else if (fin.etapa === "revelar" || fin.etapa === "correta") {
    html += `<div class="texto" style="font-size:clamp(18px,2vw,30px)">${esc(f.pista)}</div>
      ${fin.etapa === "correta" ? `<div class="resposta" style="display:block">${esc(f.resposta)}</div>${f.imagemResposta ? `<figure class="figResp tem" style="display:block"><div class="imgs" style="--n:${Math.max(1, listaImagens(f.imagemResposta).length)}">${htmlImagens(f.imagemResposta, "Imagem da resposta")}</div><figcaption>${esc(f.creditoResposta || "")}</figcaption></figure>` : ""}${f.explicacao ? `<div class="explicacao tem" style="display:block">${esc(f.explicacao)}</div>` : ""}` : ""}
      <div class="cartas">${eqs.map((q, i) => {
        const j = fin.julgadas[i], ap = fin.apostas[i] ?? 0;
        return `<div class="carta ${j ? "julgada" : ""} ${fin.animou ? "" : "anim"}" style="animation-delay:${i * .25}s"><h3>${esc(q.nome)}</h3>
          <div class="resp">${esc(fin.respostas[i] || "(sem resposta)")}</div>
          <div class="ap">aposta $${ap}</div>
          ${j ? `<div>${j > 0 ? "✓ acertou: +" : "✗ errou: −"}$${ap}</div>` : `<button class="certo" data-i="${i}" data-s="1">✓ Acertou</button><button class="errado" data-i="${i}" data-s="-1">✗ Errou</button>`}
          </div>`;
      }).join("")}</div>
      <div class="acoes">${fin.etapa === "revelar" ? `<button id="fCorreta">Mostrar resposta correta</button>` : ""}<button class="liberar" id="fPlacar">Placar final</button></div>`;
  } else if (fin.etapa === "placar") {
    const ord = eqs.map((q, i) => ({ ...q, i })).sort((a, b) => b.pontos - a.pontos);
    html = `<div class="final-titulo">PLACAR FINAL</div><div class="podio">${ord.map((q, k) => `<div><span>${k + 1}º ${esc(q.nome)}</span><span>$${q.pontos}</span></div>`).join("")}</div>
      <div class="acoes"><button id="fSair">Voltar ao painel</button><button class="liberar" id="fMenu">Novo jogo (menu)</button></div>`;
  }
  d.innerHTML = html;
  if (fin.etapa === "revelar") fin.animou = true; // a virada das cartas acontece só uma vez
  if (fin.etapa === "pista") d.prepend($("#timer"));
  d.querySelectorAll(".chip").forEach(c => c.onclick = () => digitarFinal(+c.dataset.i));
  d.querySelectorAll(".carta button").forEach(b => b.onclick = () => julgarFinal(+b.dataset.i, +b.dataset.s));
  $("#fPista") && ($("#fPista").onclick = finalMostrarPista);
  $("#fRevelar") && ($("#fRevelar").onclick = finalRevelar);
  $("#fCorreta") && ($("#fCorreta").onclick = finalCorreta);
  $("#fPlacar") && ($("#fPlacar").onclick = finalPlacar);
  $("#fSair") && ($("#fSair").onclick = sairFinal);
  $("#fMenu") && ($("#fMenu").onclick = finalNovoJogo);
  publicarHost();
}
function finalMostrarPista() {
  if (fin?.etapa !== "apostas") return;
  fin.etapa = "pista"; window.salaEventos?.finalPista?.(SEG_FINAL); desenharFinal();
  iniciarCrono(SEG_FINAL, () => { if (fin?.etapa === "pista") window.salaEventos?.finalFechar?.(); });
}
function finalRevelar() { if (fin?.etapa !== "pista") return; fin.etapa = "revelar"; pararCrono(); $("#pista").prepend($("#timer")); window.salaEventos?.finalFechar?.(); desenharFinal(); bip(880, .15); }
function finalCorreta() { if (fin?.etapa !== "revelar") return; fin.etapa = "correta"; desenharFinal(); }
function finalPlacar() { if (!fin || !["revelar", "correta"].includes(fin.etapa)) return; fin.etapa = "placar"; desenharFinal(); bip(523, .2); setTimeout(() => bip(659, .2), 180); setTimeout(() => bip(784, .5), 360); }
function finalNovoJogo() { sairFinal(); $("#btnMenu").click(); }
function julgarFinal(i, s) {
  if (!fin || !["revelar", "correta"].includes(fin.etapa) || fin.julgadas[i] || !estado.equipes[i]) return;
  const ap = fin.apostas[i] ?? 0;
  fin.julgadas[i] = s; estado.equipes[i].pontos += s * ap; salvar(); desenharPlacar(); desenharFinal();
}
function digitarFinal(i) {
  const q = estado.equipes[i], ap = fin.etapa === "apostas";
  abrirModal(`<h2>${esc(q.nome)}: ${ap ? "aposta" : "resposta"}</h2>
    ${ap ? `<p>Aposta de $0 até $${Math.max(0, q.pontos)}: <input id="fCampo" type="number" min="0" max="${Math.max(0, q.pontos)}" value="${fin.apostas[i] ?? ""}"></p>`
         : `<p><textarea id="fCampo" rows="3" style="width:100%">${esc(fin.respostas[i] || "")}</textarea></p>`}
    <div class="botoes"><button onclick="fecharModal()">Cancelar</button><button class="primario" id="fOk">Salvar</button></div>`);
  $("#fCampo").focus();
  $("#fOk").onclick = () => {
    const v = $("#fCampo").value;
    if (ap) fin.apostas[i] = Math.min(Math.max(0, Math.round(+v || 0)), Math.max(0, q.pontos)); else fin.respostas[i] = v;
    fecharModal(); desenharFinal();
  };
}
function sairFinal() { fecharFoto();
  pararCrono(); $("#pista").prepend($("#timer"));
  $("#final").className = "sobre"; atual = null; fin = null;
  window.salaEventos?.finalLimpar?.(); publicarHost();
}

// =====================================================================
// IMPORTAÇÃO DO EXCEL
// =====================================================================
$("#arquivo").onchange = async ev => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  try { previa(lerModelo(XLSX.read(await f.arrayBuffer(), { type: "array" }), f.name)); }
  catch (e) { aviso("Não foi possível ler o arquivo: " + e.message); }
};
function lerModelo(wb, nomeArquivo) {
  const avisos = [], ws = wb.Sheets["PAINEL"] || wb.Sheets["JeopardyQuestionTemplate"];
  if (!ws) throw new Error("a aba PAINEL não foi encontrada. Use o modelo disponível no menu.");
  const cel = (c, l) => { const v = ws[c + l]; return v ? String(v.v).trim() : ""; };
  const lerRodada = (inicio, n) => {
    const cats = []; let alguma = false;
    for (let ci = 0; ci < 6; ci++) {
      const l0 = inicio + ci * 5; let nome = cel("A", l0); const pistas = [];
      for (let k = 0; k < 5; k++) {
        const l = l0 + k, pista = cel("C", l), resposta = cel("D", l);
        if (pista || resposta) alguma = true;
        if (!pista) avisos.push(`Rodada ${n}, linha ${l}: pista vazia.`);
        if (!resposta) avisos.push(`Rodada ${n}, linha ${l}: resposta vazia.`);
        pistas.push({ pista, resposta, explicacao: cel("E", l), imagem: cel("F", l) || null, imagemResposta: cel("G", l) || null,
          dificuldade: ["facil", "facil", "media", "dificil", "dificil"][k] });
      }
      if (!nome) { nome = `Categoria ${ci + 1}`; if (alguma) avisos.push(`Rodada ${n}, linha ${l0}: categoria sem nome.`); }
      cats.push({ nome, pistas });
    }
    return alguma ? cats : null;
  };
  const r1 = lerRodada(4, 1), n1 = avisos.length, r2 = lerRodada(35, 2);
  if (!r2) avisos.splice(n1);
  if (!r1) throw new Error("a rodada 1 (linhas 4 a 33) está vazia.");
  let final = null; const wf = wb.Sheets["PERGUNTA_FINAL"];
  if (wf) {
    const g = c => (wf[c] ? String(wf[c].v).trim() : "");
    final = { categoria: g("B1"), pista: g("B3"), resposta: g("B4"), explicacao: g("B5") };
    if (!final.pista) { avisos.push("Aba PERGUNTA_FINAL sem pista em B3."); final = null; }
  } else avisos.push("Aba PERGUNTA_FINAL não encontrada; o jogo ficará sem pergunta final.");
  const titulo = (wb.Sheets["PAINEL"] && cel("B", 1)) || nomeArquivo.replace(/\.[^.]+$/, "").replace(/^(Banco_Perguntas_Jeopardy_|Modelo_)/i, "").replace(/_/g, " ");
  return { painel: { titulo, rodadas: { 1: r1, 2: r2 }, final, origem: "excel" }, avisos };
}
function previa({ painel, avisos }) {
  const tab = n => painel.rodadas[n] ? `<h3>Rodada ${n}</h3><table><tr><th>Categoria</th><th>Valor</th><th>Pista</th><th>Resposta</th><th>Explicação</th></tr>${
    painel.rodadas[n].flatMap(c => c.pistas.map((p, i) => `<tr><td>${i ? "" : esc(c.nome)}</td><td>${VALORES[n][i]}</td><td>${esc(p.pista)}${p.imagem ? " 🖼" : ""}</td><td>${esc(p.resposta)}${p.imagemResposta ? " 🖼" : ""}</td><td>${esc(p.explicacao)}</td></tr>`)).join("")}</table>` : `<p>Rodada ${n}: vazia.</p>`;
  abrirModal(`<h2>Prévia: ${esc(painel.titulo)}</h2>
    ${avisos.length ? `<div class="aviso"><b>Avisos (${avisos.length}):</b><ul>${avisos.slice(0, 30).map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>` : "<p>Nenhum problema encontrado.</p>"}
    ${tab(1)}${tab(2)}
    ${painel.final ? `<h3>Pergunta final</h3><p><b>${esc(painel.final.categoria)}</b>: ${esc(painel.final.pista)}<br><i>${esc(painel.final.resposta)}</i></p>` : ""}
    <div class="botoes"><button onclick="fecharModal()">Cancelar</button><button class="primario" id="usarPainel">Usar este painel</button></div>`);
  $("#usarPainel").onclick = () => {
    painelExcel = painel; fecharModal(); escolherModo("excel");
    $("#excelStatus").innerHTML = `<b>${esc(painel.titulo)}</b> pronto para jogar${painel.rodadas[2] ? " (tem 2 rodadas)" : " (1 rodada)"}.`;
  };
}

// =====================================================================
// MODAL, ATALHOS E INÍCIO
// =====================================================================
function abrirModal(html) { $("#modalCaixa").innerHTML = html; $("#modal").className = "aberto"; publicarHost(); }
function fecharModal() { $("#modal").className = ""; publicarHost(); }
function aviso(t) { abrirModal(`<p>${esc(t)}</p><div class="botoes"><button class="primario" onclick="fecharModal()">OK</button></div>`); }

document.querySelectorAll("#topo [data-rodada]").forEach(b => b.onclick = () => { estado.rodada = +b.dataset.rodada; salvar(); desenharPainel(); });
$("#btnFinal").onclick = abrirFinal;
// Reabre a última pergunta fechada (sem Daily Double, para não pedir nova aposta).
function reexibirUltima() {
  if (!estado || atual) return;
  const k = estado.ultima;
  if (!k) { aviso("Nenhuma pergunta foi fechada ainda neste painel."); return; }
  const [r, ci, l] = k.split("-").map(Number), cat = estado.painel.rodadas[r]?.[ci];
  if (!cat) return;
  if (estado.rodada !== r) { estado.rodada = r; desenharPainel(); }
  atual = { k, valor: VALORES[r][l], cat: cat.nome, ...normPista(cat.pistas[l]), dd: false, reexibida: true };
  mostrarPista();
}
// Devolve todas as perguntas ao painel e zera o placar, mantendo o mesmo painel e as mesmas equipes.
function reiniciarPainel() {
  if (!estado) return;
  abrirModal(`<h2>Reiniciar painel?</h2><p>Todas as perguntas voltam ao painel, inclusive as já abertas, e o placar de todas as equipes volta a zero. Não dá para desfazer.</p>
    <div class="botoes"><button onclick="fecharModal()">Cancelar</button><button class="primario" id="confReiniciar">Reiniciar painel</button></div>`);
  $("#confReiniciar").onclick = () => {
    fecharModal(); if (atual) { atual = null; pararCrono(); $("#pista").className = "sobre"; $("#dd").className = "sobre"; window.salaEventos?.pistaFechada(); }
    const novo = novoJogo(estado.painel, estado.equipes.map(q => q.nome), !estado.semDD);
    estado.usadas = {}; estado.dailyDoubles = novo.dailyDoubles; estado.controle = null; estado.rodada = 1; estado.ultima = null;
    estado.equipes.forEach(q => { q.pontos = 0; });
    salvar(); desenharTudo(); window.salaEventos?.equipesMudaram?.(); publicarHost();
  };
}
$("#btnUltima").onclick = reexibirUltima;
$("#btnReiniciar").onclick = reiniciarPainel;
$("#btnTela").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.addEventListener("keydown", ev => {
  if (["INPUT", "SELECT", "TEXTAREA"].includes(ev.target.tagName)) return;
  if ($("#modal").classList.contains("aberto")) { if (ev.key === "Escape") fecharModal(); return; }
  if (fotoAberta()) {
    if (ev.key === "Escape" || ev.key === " ") { ev.preventDefault(); fecharFoto(); }
    else if (ev.key === "ArrowRight") proximaFoto(1);
    else if (ev.key === "ArrowLeft") proximaFoto(-1);
    return;
  }
  if (!atual || atual.final) return;
  if ($("#dd").classList.contains("aberta")) return;
  if (ev.key === "r" || ev.key === "R") revelar();
  else if (ev.key === "Escape") fecharPista();
  else if (ev.key === " ") { ev.preventDefault(); liberar(); }
});

function desenharTudo() { desenharPainel(); desenharPlacar(); }

// =====================================================================
// APRESENTADOR (celular)
// =====================================================================
// O telão publica a pista aberta, com resposta e explicação, para o celular do apresentador.
let hostAgendado = false;
function publicarHost() {
  if (hostAgendado || !window.salaEventos?.ativa()) return;
  hostAgendado = true;
  queueMicrotask(() => {
    hostAgendado = false;
    const modal = !$("#modal").classList.contains("aberto") ? "" : $("#qr") ? "O QR code da sala está aberto no telão." : $("#modalCaixa").innerText.replace(/\s+/g, " ").trim().slice(0, 240);
    const naMenu = $("#menu").classList.contains("ativa");
    const h = { tipo: "nenhuma", modal, equipes: !naMenu && estado ? estado.equipes.map(q => ({ nome: q.nome, pontos: q.pontos })) : [] };
    if (naMenu) {
      const salvo = carregar();
      Object.assign(h, { tipo: "menu", continuar: !!salvo?.painel, modo: menu.modo, formato: menu.formato, final: menu.final, dd: menu.dd,
        temas: menu.temas ? [...menu.temas] : [], pronto: menu.pronto != null ? prontos[menu.pronto]?.titulo || "" : "", excel: painelExcel?.titulo || "",
        equipesMenu: nomesEquipes() });
    } else if (atual && fin) {
      Object.assign(h, { tipo: "final", cat: atual.cat || "", pista: atual.pista || "", resposta: atual.resposta || "", explicacao: atual.explicacao || "",
        etapa: fin.etapa, apostas: fin.apostas, respostas: fin.respostas, julgadas: fin.julgadas });
    } else if (atual) {
      const ddAberto = $("#dd").classList.contains("aberta");
      Object.assign(h, { tipo: "pista", cat: atual.cat || "", pista: atual.pista || "", resposta: atual.resposta || "", explicacao: atual.explicacao || "", imagem: !!atual.imagem, imagemResposta: !!atual.imagemResposta,
        fotos: { pista: listaImagens(atual.imagem).length, resposta: listaImagens(atual.imagemResposta).length },
        foto: fotoAberta() ? { i: foto.i, n: foto.lista.length } : null,
        valor: atual.valor, dd: !!atual.dd, ddEquipe: atual.ddEquipe ?? null,
        liberada: !!atual.liberada, vencedor: atual.vencedor ?? null, julgadas: atual.julgadas || {}, revelada: $("#pista").classList.contains("revelada"),
        antecipados: window.salaEventos?.antecipados?.() || [] });
      if (atual.dd && atual.ddEquipe == null) Object.assign(h, {
        ddFase: ddAberto && $("#dd").classList.contains("instrucoes") ? "aposta" : "animacao",
        ddSel: $("#ddEquipe") ? +$("#ddEquipe").value : (estado.controle ?? 0), ddValor: $("#ddValor")?.value || "",
        ddMax: estado.equipes.map((_, i) => maxDD(i)), ddMin: minDD(), ddNota: $("#ddNota")?.textContent || "" });
    } else if (estado?.painel) {
      const r = estado.rodada, cats = estado.painel.rodadas[r] || [];
      Object.assign(h, { tipo: "painel", rodada: r, temR2: !!estado.painel.rodadas[2], temFinal: !!estado.painel.final, controle: estado.controle ?? null,
        valores: VALORES[r], cats: cats.map((c, ci) => ({ nome: c.nome, usadas: [0, 1, 2, 3, 4].map(l => !!estado.usadas[`${r}-${ci}-${l}`]) })) });
    }
    window.salaEventos.host(JSON.parse(JSON.stringify(h)));
  });
}
// Comandos que o apresentador manda pelo celular: tudo o que o mouse e o teclado fazem no telão.
window.aoComandoApresentador = c => {
  const a = c.acao, i = +c.equipe, s = c.sinal > 0 ? 1 : -1;
  if (a === "fecharAviso") { fecharModal(); publicarHost(); return; }
  if (a === "fotoFechar") { fecharFoto(); publicarHost(); return; }
  if (a === "fotoProx") { proximaFoto(1); publicarHost(); return; }
  if ((a === "fotoPista" || a === "fotoResposta") && atual) {
    if (a === "fotoResposta" && !fin) revelar();
    abrirFoto(listaImagens(a === "fotoPista" ? atual.imagem : atual.imagemResposta), +c.n || 0); publicarHost(); return;
  }
  if ($("#menu").classList.contains("ativa")) {
    fecharModal();
    if (a === "menuOpcao" && ["segFormato", "segFinal", "segDD"].includes(c.seg))
      document.querySelector(`#${c.seg} button[data-v="${c.v}"]`)?.click();
    else if (a === "comecar") comecar(menu.modo);
    else if (a === "continuar") $("#menuContinuar").click();
    publicarHost(); return;
  }
  if (!estado) return;
  if ($("#modal").classList.contains("aberto") && !["julgar", "julgarFinal", "pontos"].includes(a)) fecharModal(); // ex.: QR code ainda aberto
  if (a === "abrirCasa" && !atual) {
    const r = estado.rodada, ncat = (estado.painel.rodadas[r] || []).length, ci = +c.ci, l = +c.l;
    if (ci >= 0 && ci < ncat && l >= 0 && l < 5 && !estado.usadas[`${r}-${ci}-${l}`]) abrirCasa(ci, l, document.querySelectorAll("#painel .casa")[l * ncat + ci]);
  }
  else if (a === "rodada" && !atual && estado.painel.rodadas[+c.n]) { estado.rodada = +c.n; salvar(); desenharPainel(); }
  else if (a === "abrirFinal" && !atual) abrirFinal();
  else if (a === "pontos" && estado.equipes[i]) { estado.equipes[i].pontos = Math.round(+c.valor || 0); salvar(); desenharPlacar(); }
  else if (a === "julgar" && atual && !fin) julgar(i, s);
  else if (a === "liberar") liberar();
  else if (a === "revelar" && atual && !fin) revelar();
  else if (a === "fechar" && atual && !fin && !$("#dd").classList.contains("aberta")) fecharPista();
  else if (a === "ddEquipe" && $("#ddEquipe") && estado.equipes[i]) { $("#ddEquipe").value = String(i); $("#ddEquipe").onchange(); }
  else if (a === "ddConfirmar" && atual?.dd && $("#ddEquipe")) {
    if (estado.equipes[i]) { $("#ddEquipe").value = String(i); $("#ddEquipe").onchange(); }
    $("#ddValor").value = c.valor; confirmarDD();
  }
  else if (a === "julgarFinal") julgarFinal(i, s);
  else if (a === "finalPista") finalMostrarPista();
  else if (a === "finalRevelar") finalRevelar();
  else if (a === "finalCorreta") finalCorreta();
  else if (a === "finalPlacar") finalPlacar();
  else if (a === "finalSair" && fin) sairFinal();
  else if (a === "finalNovoJogo" && fin) finalNovoJogo();
  publicarHost();
};
window.jeopardy = { estado: () => estado, pistaAtual: () => atual, desenharPlacar: () => estado && desenharPlacar(), nomesEquipes, equipeDoCelular, publicarHost };
Object.assign(window, { abrirModal, fecharModal, esc, bip, aviso });

estado = carregar();
if (estado?.tela === "jogo" && estado.painel) entrarNoJogo(); else abrirMenu();
carregarBancoPadrao();
