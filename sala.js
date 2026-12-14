// Sala online do telão: QR code, jogadores, arbitragem da buzina, Daily Double e pergunta final pelo celular.
import { db, ref, set, update, remove, onValue, serverTimestamp, agora, medirRelogio, novoCodigo, classificar, CFG_PADRAO } from "./rede.js";

const CHAVE_SALA = "jeopardy-sala-v1";
const cfg = { ...CFG_PADRAO };
let codigo = null, offset = 0, rtt = null, jogadores = {}, rodada = 0, apresentador = null, ultimoComando = undefined, pararSala = [];
let pararToques = null, pararExtra = null, pararCedo = null, antecipados = [], timerJanela = null, timerVerde = null, janelaFechada = false, ultimosToques = null, ranking = [];

const $ = s => document.querySelector(s);
const base = () => location.href.replace(/[^/]*([?#].*)?$/, "");
const urlJogador = () => `${base()}jogador.html?sala=${codigo}`;
const nomesEquipes = () => window.jeopardy?.nomesEquipes?.() || ["Equipe 1", "Equipe 2"];
const est = dados => update(ref(db, `salas/${codigo}/estado`), dados);

// ---------- Abrir ou retomar sala ----------
async function abrirSala(reaproveitar) {
  codigo = reaproveitar || novoCodigo();
  try { localStorage.setItem(CHAVE_SALA, codigo); } catch (_) {}
  if (!reaproveitar) await set(ref(db, `salas/${codigo}`), { criadaEm: serverTimestamp(), cfg, equipes: nomesEquipes(), estado: { fase: "aguardando", rodada: 0 } });
  // Ao retomar a sala, apaga toques, apostas e avisos de jogos anteriores: o número da rodada recomeçava
  // ao recarregar o telão, e um toque antigo aparecia como buzina nova ("buzina sozinha").
  else await update(ref(db, `salas/${codigo}`), { cfg, equipes: nomesEquipes(), estado: { fase: "aguardando", rodada: 0 },
    toques: null, antecipados: null, ddAposta: null, final: null });
  const m = await medirRelogio(`salas/${codigo}/relogio/telao`); offset = m.offset; rtt = m.rtt;
  pararSala.forEach(f => f()); ultimoComando = undefined;
  pararSala = [
    onValue(ref(db, `salas/${codigo}/jogadores`), s => { jogadores = s.val() || {}; criarEquipesPedidas(); desenharSelo(); desenharLobby(); window.jeopardy?.desenharPlacar(); }),
    onValue(ref(db, `salas/${codigo}/apresentador`), s => { apresentador = s.val(); desenharLobby(); window.jeopardy?.publicarHost?.(); }),
    onValue(ref(db, `salas/${codigo}/comando`), s => {
      const c = s.val();
      if (ultimoComando === undefined) { ultimoComando = c?.id ?? null; return; } // ignora o comando antigo ao (re)abrir a sala
      if (!c || c.id === ultimoComando) return;
      ultimoComando = c.id; window.aoComandoApresentador?.(c);
    }),
  ];
  desenharSelo();
  if (!reaproveitar) mostrarQR();
}

function desenharSelo() {
  for (const b of [$("#btnSala"), $("#menuSala")]) {
    if (!b) continue;
    if (!codigo) { b.textContent = b.id === "menuSala" ? "Abrir sala" : "Abrir sala (celulares)"; continue; }
    const on = Object.values(jogadores).filter(j => j.online).length;
    b.textContent = `Sala ${codigo} · ${on} jogador${on === 1 ? "" : "es"}`;
    b.classList.add("ativo");
  }
}
function mostrarQR() {
  window.abrirModal(`<h2>Entre na sala <span style="font-size:1.6em;letter-spacing:4px;color:#060ce9">${codigo}</span></h2>
    <div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
      <div id="qr" style="background:#fff;padding:12px"></div>
      <div style="flex:1;min-width:240px">
        <p>Aponte a câmera do celular para o QR code, ou abra<br><b style="word-break:break-all">${urlJogador()}</b></p>
        <p style="font-size:13px;color:#555">Relógio do telão sincronizado (ida e volta de ${Math.round(rtt)} ms).</p>
        <h3>Jogadores</h3><div id="lobby"></div>
      </div>
    </div>
    <div class="botoes"><button id="novaSala">Criar outra sala</button><button class="primario" onclick="fecharModal()">Fechar</button></div>`);
  if (window.QRCode) new QRCode($("#qr"), { text: urlJogador(), width: 260, height: 260 });
  else $("#qr").textContent = "(gerador de QR indisponível)";
  $("#novaSala").onclick = () => abrirSala(null);
  desenharLobby();
}
// Celular que pediu uma equipe nova: o telão cria (ou reaproveita, se o nome já existir) e vincula pelo número.
function criarEquipesPedidas() {
  for (const [id, j] of Object.entries(jogadores)) {
    if (!j.novaEquipe || typeof j.equipe === "number") continue;
    const i = window.jeopardy?.equipeDoCelular?.(String(j.novaEquipe).slice(0, 24)) ?? -1;
    update(ref(db, `salas/${codigo}/jogadores/${id}`), i >= 0 ? { equipe: i, novaEquipe: null, erro: null }
      : { novaEquipe: null, erro: "O jogo já tem o número máximo de equipes. Escolha uma da lista." });
  }
}
// Equipe removida no telão: quem estava nela fica sem equipe e os números seguintes descem um.
function equipeRemovida(i) {
  if (!codigo) return;
  const mud = {};
  for (const [id, j] of Object.entries(jogadores)) {
    if (j.equipe === i) mud[`${id}/equipe`] = null;
    else if (typeof j.equipe === "number" && j.equipe > i) mud[`${id}/equipe`] = j.equipe - 1;
  }
  if (Object.keys(mud).length) update(ref(db, `salas/${codigo}/jogadores`), mud);
}
function desenharLobby() {
  const l = $("#lobby"); if (!l) return;
  const eq = nomesEquipes();
  const ap = apresentador?.online ? `<p><b>Apresentador:</b> ${window.esc(apresentador.nome)}</p>` : `<p style="font-size:13px;color:#555">Nenhum apresentador. No celular, escolha "Apresentador" para ver as respostas e marcar acertos.</p>`;
  const lista = Object.values(jogadores).sort((a, b) => (a.equipe ?? 99) - (b.equipe ?? 99));
  l.innerHTML = lista.length ? `<ul>${lista.map(j => `<li style="opacity:${j.online ? 1 : .4}">${window.esc(j.nome)} · ${window.esc(eq[j.equipe] || "sem equipe")}${j.online ? "" : " (desconectado)"}</li>`).join("")}</ul>`
    : "<p>Ninguém entrou ainda.</p>";
  l.insertAdjacentHTML("afterbegin", ap);
}
function jogadoresPorEquipe() {
  const r = {};
  for (const j of Object.values(jogadores)) if (j.online && typeof j.equipe === "number") (r[j.equipe] ||= []).push(j.nome);
  return r;
}

// ---------- Rodadas ----------
function novaRodada() {
  if (pararToques) { pararToques(); pararToques = null; }
  if (pararExtra) { pararExtra(); pararExtra = null; }
  if (pararCedo) { pararCedo(); pararCedo = null; }
  antecipados = [];
  clearTimeout(timerJanela); timerJanela = null; clearTimeout(timerVerde); timerVerde = null;
  janelaFechada = false; ultimosToques = null; ranking = [];
  $("#pista")?.classList.remove("buzina-liberada");
  rodada = Math.max(rodada + 1, Date.now()); // número único: não repete ao recarregar o telão
  return rodada;
}

// ---------- Buzina ----------
function pistaAberta() {
  if (!codigo) return;
  novaRodada();
  est({ fase: "leitura", rodada, liberarEm: null, resultado: null, dd: null, final: null });
  const r = rodada, abertaEm = agora() + offset;
  pararCedo = onValue(ref(db, `salas/${codigo}/antecipados/${r}`), s => {
    if (r !== rodada) return;
    antecipados = Object.values(s.val() || {}).filter(a => (a.em || 0) >= abertaEm - 5000).sort((a, b) => (a.em || 0) - (b.em || 0));
    desenharRanking(); window.jeopardy?.publicarHost?.();
  });
  desenharRanking();
}
function liberar(aoVerde) {
  if (!codigo || pararToques) return false;
  const liberarEm = Math.round(agora() + offset + cfg.antecedencia), r = rodada;
  est({ fase: "liberado", liberarEm, rodada });
  timerVerde = setTimeout(() => { if (r === rodada) { $("#pista").classList.add("buzina-liberada"); aoVerde?.(); } }, Math.max(0, liberarEm - offset - agora()));
  pararToques = onValue(ref(db, `salas/${codigo}/toques/${r}`), s => {
    if (r !== rodada) return;
    const toques = validos(s.val(), liberarEm); if (!toques) return;
    ultimosToques = toques;
    if (!timerJanela && !janelaFechada) timerJanela = setTimeout(() => { janelaFechada = true; publicar(ultimosToques); }, cfg.janela);
    else if (janelaFechada) publicar(toques); // toque atrasado: reordena
  });
  desenharRanking("liberando");
  return true;
}
// Só vale toque de jogador da sala, gravado no servidor depois da liberação (com folga para o relógio).
function validos(toques, liberarEm) {
  const ok = Object.entries(toques || {}).filter(([id, t]) => jogadores[id] && typeof t?.reacao === "number" && t.reacao >= 0 && t.reacao < 60000
    && typeof t.em === "number" && t.em >= liberarEm - 1500);
  return ok.length ? Object.fromEntries(ok) : null;
}
function publicar(toques) {
  ranking = classificar(toques, jogadores, cfg);
  est({ fase: "resultado", resultado: ranking });
  desenharRanking();
  window.aoResultadoBuzina?.(ranking);
  window.bip?.(880, .15);
}
function pistaFechada() {
  if (!codigo) return;
  novaRodada();
  est({ fase: "aguardando", liberarEm: null, dd: null, final: null });
}
function desenharRanking(situacao) {
  const d = $("#ranking"); if (!d) return;
  if (!codigo) { d.innerHTML = ""; return; }
  const eq = nomesEquipes();
  const cedo = antecipados.length ? `<div class="rk-cedo"><b>Antes da hora (12 s):</b> ${antecipados.map(a => `${window.esc(a.nome)}${typeof a.equipe === "number" && eq[a.equipe] ? ` <span>${window.esc(eq[a.equipe])}</span>` : ""}`).join(", ")}</div>` : "";
  if (!janelaFechada) { d.innerHTML = `<div class='rk-aviso'>${situacao === "liberando" || $("#pista")?.classList.contains("buzina-liberada") ? "Buzinas liberadas!" : "Espaço libera as buzinas"}</div>` + cedo; return; }
  d.innerHTML = ranking.slice(0, 5).map(t => `<div class="rk ${t.pos === 1 ? "primeiro" : ""}">
      <b>${t.pos}º</b> ${window.esc(t.nome)} <span>${window.esc(eq[t.equipe] || "")}</span>
      <i>${t.pos === 1 ? Math.round(t.reacao) + " ms" : "+" + Math.round(t.reacao - ranking[0].reacao) + " ms"}${t.empate ? " · empate técnico" : ""}</i></div>`).join("")
    || "<div class='rk-aviso'>Ninguém buzinou.</div>";
  d.insertAdjacentHTML("beforeend", cedo);
}

// ---------- Daily Double ----------
function dailyDouble(equipe, max, min = 5) {
  if (!codigo) return;
  if (!pararExtra || window.__ddRodada !== rodada) {
    novaRodada(); window.__ddRodada = rodada;
    const r = rodada;
    pararExtra = onValue(ref(db, `salas/${codigo}/ddAposta/${r}`), s => { const v = s.val(); if (v != null && r === rodada) window.aoApostaDD?.(v.valor); });
  }
  est({ fase: "dd", rodada, dd: { equipe, max, min }, liberarEm: null, resultado: null });
}
function dailyDoubleFim() { if (codigo) est({ fase: "dd-pista" }); }

// ---------- Pergunta final ----------
function finalApostas(maximos) {
  if (!codigo) return;
  novaRodada();
  const r = rodada;
  pararExtra = onValue(ref(db, `salas/${codigo}/final/${r}`), s => { if (r === rodada) window.aoDadosFinal?.(s.val() || {}); });
  est({ fase: "final-apostas", rodada, final: { max: maximos }, dd: null, liberarEm: null, resultado: null });
}
function finalPista(seg) { if (codigo) est({ fase: "final-pista", fimEm: Math.round(agora() + offset + seg * 1000) }); }
function finalFechar() { if (codigo) est({ fase: "final-fechado" }); }
function finalLimpar() { if (codigo) { novaRodada(); est({ fase: "aguardando", final: null }); } }

// ---------- Ligação com o telão ----------
window.salaEventos = {
  ativa: () => !!codigo,
  pistaAberta, pistaFechada, liberar, jogadoresPorEquipe,
  dailyDouble, dailyDoubleFim, finalApostas, finalPista, finalFechar, finalLimpar,
  equipesMudaram: () => { if (codigo) set(ref(db, `salas/${codigo}/equipes`), nomesEquipes()); },
  equipeRemovida,
  temApresentador: () => !!apresentador?.online,
  antecipados: () => antecipados.map(a => a.nome),
  host: dados => { if (codigo) set(ref(db, `salas/${codigo}/host`), dados); },
};
for (const id of ["btnSala", "menuSala"]) $("#" + id).onclick = () => (codigo ? mostrarQR() : abrirSala(null));
let anterior = null; try { anterior = localStorage.getItem(CHAVE_SALA); } catch (_) {}
if (anterior) abrirSala(anterior).catch(() => {});
desenharSelo();
