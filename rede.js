// Camada comum de rede: Firebase, relógio sincronizado e parâmetros da buzina.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase, ref, set, update, get, onValue, remove, serverTimestamp, onDisconnect,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

export const db = getDatabase(initializeApp(firebaseConfig));
export { ref, set, update, get, onValue, remove, serverTimestamp, onDisconnect };

// Parâmetros da buzina (ver documento de planejamento, seção "Ping e latência").
export const CFG_PADRAO = { antecedencia: 600, janela: 500, empate: 20, bloqueio: 12000 }; // bloqueio: penalidade por apertar antes da hora

// Relógio local de alta resolução, na mesma escala de evento.timeStamp.
export const agora = () => performance.timeOrigin + performance.now();

// Mede a diferença entre o relógio do servidor e o local (servidor = local + offset).
// Faz várias idas e voltas e fica com a de menor tempo, como o NTP.
export async function medirRelogio(caminho, amostras = 6) {
  let melhor = null;
  for (let i = 0; i < amostras; i++) {
    const r = ref(db, `${caminho}/${i}`); // um caminho por amostra: medições paralelas não se misturam
    const t0 = agora();
    await set(r, serverTimestamp());
    const t1 = agora();
    const servidor = (await get(r)).val();
    const rtt = t1 - t0, offset = servidor - (t0 + t1) / 2;
    if (!melhor || rtt < melhor.rtt) melhor = { rtt, offset };
  }
  return melhor;
}

const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // sem I e O, para não confundir com 1 e 0
export function novoCodigo() {
  let c = "";
  for (let i = 0; i < 4; i++) c += LETRAS[Math.floor(Math.random() * LETRAS.length)];
  return c;
}

// Ordena os toques válidos pelo tempo de reação e marca empates técnicos.
export function classificar(toques, jogadores, cfg) {
  const lista = Object.entries(toques || {})
    .map(([id, t]) => ({ id, reacao: t.reacao, nome: jogadores?.[id]?.nome || "?", equipe: jogadores?.[id]?.equipe ?? null }))
    .sort((a, b) => a.reacao - b.reacao);
  lista.forEach((t, i) => {
    t.pos = i + 1;
    t.empate = i > 0 && t.reacao - lista[i - 1].reacao < cfg.empate;
    if (t.empate) lista[i - 1].empate = true;
  });
  return lista;
}
