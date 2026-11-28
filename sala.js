// Sala online do telão: QR code, jogadores conectados e arbitragem da buzina.
import { db, ref, set, update, onValue, serverTimestamp, agora, medirRelogio, novoCodigo, classificar, CFG_PADRAO } from "./rede.js";

const CHAVE_SALA = "jeopardy-sala-v1";
const cfg = { ...CFG_PADRAO };
let codigo = null, offset = 0, rtt = null, jogadores = {}, rodada = 0;
let ultimosToques = null, pararToques = null, timerJanela = null, timerVerde = null, janelaFechada = false, ultimoRanking = [];

const $ = s => document.querySelector(s);
const base = () => location.href.replace(/[^/]*([?#].*)?$/, "");
const urlJogador = () => `${base()}jogador.html?sala=${codigo}`;

// ---------- Abrir ou retomar sala ----------
async function abrirSala(reaproveitar) {
  codigo = reaproveitar || novoCodigo();
  try { localStorage.setItem(CHAVE_SALA, codigo); } catch (_) {}
  if (!reaproveitar) {
    await set(ref(db, `salas/${codigo}`), {
      criadaEm: serverTimestamp(), cfg, equipes: nomesEquipes(),
      estado: { fase: "aguardando", rodada: 0 },
    });
  } else {
    await update(ref(db, `salas/${codigo}`), { equipes: nomesEquipes(), estado: { fase: "aguardando", rodada: 0 } });
  }
  const m = await medirRelogio(`salas/${codigo}/relogio/telao`); offset = m.offset; rtt = m.rtt;
  onValue(ref(db, `salas/${codigo}/jogadores`), s => { jogadores = s.val() || {}; desenharSelo(); desenharLobby(); });
  desenharSelo();
  if (!reaproveitar) mostrarQR();
}

function nomesEquipes() { return (window.jeopardy?.estado().equipes || []).map(q => q.nome); }

// ---------- Interface ----------
function desenharSelo() {
  const b = $("#btnSala");
  if (!codigo) { b.textContent = "Abrir sala (celulares)"; return; }
  const on = Object.values(jogadores).filter(j => j.online).length;
  b.textContent = `Sala ${codigo} · ${on} jogador${on === 1 ? "" : "es"}`;
  b.classList.add("ativo");
}

function mostrarQR() {
  window.abrirModal(`<h2>Entre na sala <span style="font-size:1.6em;letter-spacing:4px;color:#0b1f8f">${codigo}</span></h2>
    <div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">
      <div id="qr" style="background:#fff;padding:12px"></div>
      <div style="flex:1;min-width:240px">
        <p>Aponte a câmera do celular para o QR code, ou abra<br><b style="word-break:break-all">${urlJogador()}</b></p>
        <p style="font-size:13px;color:#555">Relógio do telão sincronizado (ida e volta de ${Math.round(rtt)} ms).</p>
        <h3>Jogadores</h3><div id="lobby"></div>
      </div>
    </div>
    <div class="botoes"><button id="novaSala">Criar outra sala</button><button class="primario" onclick="fecharModal()">Começar</button></div>`);
  if (window.QRCode) new QRCode($("#qr"), { text: urlJogador(), width: 260, height: 260 });
  else $("#qr").textContent = "(gerador de QR indisponível)";
  $("#novaSala").onclick = () => abrirSala(null);
  desenharLobby();
}

function desenharLobby() {
  const l = $("#lobby"); if (!l) return;
  const eq = nomesEquipes();
  const lista = Object.values(jogadores).sort((a, b) => (a.equipe ?? 99) - (b.equipe ?? 99));
  l.innerHTML = lista.length ? `<ul>${lista.map(j => `<li style="opacity:${j.online ? 1 : .4}">${window.esc(j.nome)} · ${window.esc(eq[j.equipe] || "sem equipe")}${j.online ? "" : " (desconectado)"}</li>`).join("")}</ul>`
    : "<p>Ninguém entrou ainda.</p>";
}

// ---------- Buzina ----------
function pistaAberta() {
  if (!codigo) return;
  rodada++;
  limparRodada();
  update(ref(db, `salas/${codigo}/estado`), { fase: "leitura", rodada, liberarEm: null, resultado: null });
  desenharRanking();
}

async function liberar() {
  if (!codigo || !window.jeopardy?.pistaAtual()) return;
  if (timerVerde || pararToques) return; // já liberada nesta pista
  const liberarEm = Math.round(agora() + offset + cfg.antecedencia);
  await update(ref(db, `salas/${codigo}/estado`), { fase: "liberado", liberarEm, rodada });
  const r = rodada;
  timerVerde = setTimeout(() => { if (r === rodada) $("#pista").classList.add("buzina-liberada"); }, Math.max(0, liberarEm - offset - agora()));
  janelaFechada = false;
  pararToques = onValue(ref(db, `salas/${codigo}/toques/${r}`), s => {
    if (r !== rodada) return;
    const toques = s.val(); if (!toques) return;
    ultimosToques = toques;
    if (!timerJanela && !janelaFechada) timerJanela = setTimeout(() => { janelaFechada = true; publicar(ultimosToques); }, cfg.janela);
    ultimoRanking = classificar(toques, jogadores, cfg);
    if (janelaFechada) publicar(toques); // toque atrasado: reordena
  });
  desenharRanking("liberando");
}

function publicar(toques) {
  ultimoRanking = classificar(toques, jogadores, cfg);
  update(ref(db, `salas/${codigo}/estado`), { fase: "resultado", resultado: ultimoRanking });
  desenharRanking();
  window.bip?.(880, .15);
}

function pistaFechada() {
  if (!codigo) return;
  limparRodada();
  update(ref(db, `salas/${codigo}/estado`), { fase: "aguardando", liberarEm: null });
}

function limparRodada() {
  if (pararToques) { pararToques(); pararToques = null; }
  clearTimeout(timerJanela); timerJanela = null;
  clearTimeout(timerVerde); timerVerde = null;
  janelaFechada = false; ultimoRanking = [];
  $("#pista").classList.remove("buzina-liberada");
}

function desenharRanking(situacao) {
  const d = $("#ranking"); if (!d) return;
  if (!codigo) { d.innerHTML = ""; return; }
  const eq = nomesEquipes();
  if (!janelaFechada) {
    d.innerHTML = situacao === "liberando" ? "<div class='rk-aviso'>Buzinas liberadas!</div>"
      : "<div class='rk-aviso'>Espaço libera as buzinas</div>";
    return;
  }
  d.innerHTML = ultimoRanking.slice(0, 5).map(t => `<div class="rk ${t.pos === 1 ? "primeiro" : ""}">
      <b>${t.pos}º</b> ${window.esc(t.nome)} <span>${window.esc(eq[t.equipe] || "")}</span>
      <i>${t.pos === 1 ? Math.round(t.reacao) + " ms" : "+" + Math.round(t.reacao - ultimoRanking[0].reacao) + " ms"}${t.empate ? " · empate técnico" : ""}</i></div>`).join("")
    || "<div class='rk-aviso'>Ninguém buzinou.</div>";
}

// ---------- Ligação com o telão ----------
window.salaEventos = {
  ativa: () => !!codigo,
  pistaAberta, pistaFechada, liberar,
  equipesMudaram: () => { if (codigo) set(ref(db, `salas/${codigo}/equipes`), nomesEquipes()); },
};
$("#btnSala").onclick = () => (codigo ? mostrarQR() : abrirSala(null));
let anterior = null; try { anterior = localStorage.getItem(CHAVE_SALA); } catch (_) {}
if (anterior) abrirSala(anterior).catch(() => {});
desenharSelo();
