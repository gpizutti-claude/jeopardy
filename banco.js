// Banco de questões: leitura, filtros e geração de painéis equilibrados.
// Formato: banco/questoes.json -> { versao, atualizadoEm, questoes: [ { id, tema, categoria, dificuldade, pista,
//   resposta, explicacao, imagem, creditoImagem, imagemResposta, creditoImagemResposta, fonte, tipo, status, final } ] }
(function (global) {
  const LINHAS = ["facil", "facil", "media", "dificil", "dificil"]; // dificuldade desejada por linha do painel
  const ORDEM = { facil: 0, media: 1, dificil: 2 };

  function normDif(d) {
    const s = String(d ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (s.startsWith("f") || s === "1") return "facil";
    if (s.startsWith("m") || s === "2") return "media";
    if (s.startsWith("d") || s === "3") return "dificil";
    return "media";
  }
  const normTexto = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

  // Chaves de "família": mesma resposta ou mesma questão de origem (variações e invertidas) não se repetem no jogo.
  const chaves = q => ["r:" + normTexto(q.resposta), "o:" + (q.origemId || q.id)];
  const usada = (set, q) => chaves(q).some(k => set.has(k));
  const marcar = (set, q) => chaves(q).forEach(k => set.add(k));

  function embaralhar(a, rnd = Math.random) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  function prepararBanco(json) {
    const lista = (Array.isArray(json) ? json : json?.questoes || [])
      .filter(q => q && q.pista && q.resposta && String(q.status || "").toLowerCase() !== "descartada")
      .map((q, i) => ({ ...q, id: q.id || `Q${i + 1}`, dificuldade: normDif(q.dificuldade),
        tema: q.tema || "Geral", categoria: q.categoria || q.tema || "Geral" }));
    return lista;
  }

  function resumo(lista) {
    const temas = {};
    for (const q of lista) {
      const t = temas[q.tema] ||= { total: 0, facil: 0, media: 0, dificil: 0, imagens: 0 };
      t.total++; t[q.dificuldade]++; if (q.imagem) t.imagens++;
    }
    return temas;
  }

  // Escolhe 5 pistas de uma categoria, da mais fácil para a mais difícil, evitando respostas repetidas no jogo.
  function escolherCinco(qs, respostasUsadas, rnd) {
    const pools = { facil: [], media: [], dificil: [] };
    for (const q of embaralhar(qs, rnd)) if (!usada(respostasUsadas, q)) pools[q.dificuldade].push(q);
    const escolhidas = [], vistos = new Set();
    const pegar = dif => {
      const vizinhos = { facil: ["facil", "media", "dificil"], media: ["media", "facil", "dificil"], dificil: ["dificil", "media", "facil"] }[dif];
      for (const d of vizinhos) {
        const i = pools[d].findIndex(q => !usada(vistos, q));
        if (i >= 0) { const q = pools[d].splice(i, 1)[0]; marcar(vistos, q); return { q, exato: d === dif }; }
      }
      return null;
    };
    let exatas = 0;
    for (const dif of LINHAS) { const r = pegar(dif); if (!r) return null; escolhidas.push(r.q); if (r.exato) exatas++; }
    escolhidas.sort((a, b) => ORDEM[a.dificuldade] - ORDEM[b.dificuldade]);
    return { pistas: escolhidas, qualidade: exatas };
  }

  // Gera um jogo: rodada 1 (e 2) com 6 categorias distintas e pergunta final de categoria não usada.
  function gerarJogo(banco, op = {}) {
    const rnd = op.aleatorio || Math.random;
    const temas = op.temas && op.temas.length ? new Set(op.temas) : null;
    const subcats = op.categorias && op.categorias.length ? new Set(op.categorias) : null;
    const usados = new Set(op.evitarIds || []);
    let base = banco.filter(q => (!temas || temas.has(q.tema)) && (!subcats || subcats.has(q.categoria)) && (op.imagens !== false || !q.imagem) && (!op.somenteRevisadas || q.status === "revisada"));
    const semUsados = base.filter(q => !usados.has(q.id));
    const avisos = [];
    const nRodadas = op.rodadas === 1 || op.duplo === false ? 1 : 2;
    // Só evita repetidas se ainda sobrar material suficiente.
    if (contarCategoriasViaveis(semUsados) >= 6 * nRodadas + (op.final === false ? 0 : 1)) base = semUsados;
    else if (usados.size) avisos.push("Poucas pistas inéditas: algumas já usadas em jogos anteriores voltaram ao sorteio.");

    const porCategoria = new Map();
    for (const q of base) { const k = q.categoria; if (!porCategoria.has(k)) porCategoria.set(k, []); porCategoria.get(k).push(q); }

    const respostasUsadas = new Set(), categoriasUsadas = new Set(), rodadas = { 1: null, 2: null };
    for (let r = 1; r <= nRodadas; r++) {
      const candidatas = [];
      for (const [cat, qs] of porCategoria) {
        if (categoriasUsadas.has(cat) || qs.length < 5) continue;
        const e = escolherCinco(qs, respostasUsadas, rnd);
        if (e) candidatas.push({ cat, tema: qs[0].tema, ...e });
      }
      // Prioriza categorias com dificuldade completa e alterna temas para variar o painel.
      const ordenadas = embaralhar(candidatas, rnd).sort((a, b) => b.qualidade - a.qualidade);
      const escolhidas = [], temasNoPainel = {};
      for (const passo of [1, 2, 99]) {
        for (const c of ordenadas) {
          if (escolhidas.length === 6) break;
          if (escolhidas.includes(c) || (temasNoPainel[c.tema] || 0) >= passo) continue;
          if (c.pistas.some(q => usada(respostasUsadas, q))) continue;
          escolhidas.push(c); temasNoPainel[c.tema] = (temasNoPainel[c.tema] || 0) + 1;
          c.pistas.forEach(q => marcar(respostasUsadas, q));
        }
      }
      if (escolhidas.length < 6) {
        if (r === 1) throw new Error(`O banco filtrado tem só ${escolhidas.length} categorias com 5 pistas; são necessárias 6. Marque mais grupos ou subcategorias.`);
        avisos.push("Não há categorias suficientes para a rodada 2; o jogo terá só uma rodada.");
        break;
      }
      escolhidas.forEach(c => categoriasUsadas.add(c.cat));
      if (escolhidas.some(c => c.qualidade < 5)) avisos.push(`Rodada ${r}: algumas colunas não têm a escada completa fácil/média/difícil.`);
      rodadas[r] = embaralhar(escolhidas, rnd).map(c => ({ nome: c.cat, tema: c.tema, pistas: c.pistas.map(paraPista) }));
    }

    const painel = { titulo: op.titulo || "Painel sorteado", rodadas, final: null, avisos, origem: "banco" };
    if (op.final !== false) {
      painel.final = sortearFinal(banco, painel, { ...op, aleatorio: rnd });
      if (!painel.final) avisos.push("Não sobrou pista para a pergunta final.");
    }
    return painel;
  }

  // Sorteia a pergunta final dentro dos grandes grupos (temas) e subcategorias escolhidos para o painel.
  // Preferência: marcada como final e de dificuldade média; depois média; depois difícil; fácil só em último caso.
  // A resposta deve ser direta (curta). Categorias que já estão no painel são evitadas, mas aceitas se faltar opção.
  // Só sai do escopo escolhido se não houver nenhuma pista nele.
  function sortearFinal(banco, painel, op = {}) {
    const rnd = op.aleatorio || Math.random;
    const temas = op.temas && op.temas.length ? new Set(op.temas) : null;
    const subcats = op.categorias && op.categorias.length ? new Set(op.categorias) : null;
    const evitar = new Set(op.evitarIds || []);
    const cats = new Set(), resp = new Set();
    for (const r of [1, 2]) for (const c of painel?.rodadas?.[r] || []) {
      cats.add(c.nome);
      for (const p of c.pistas) marcar(resp, { resposta: p.resposta ?? p[1], id: p.id, origemId: p.origemId });
    }
    const valida = banco.filter(q => !usada(resp, q) && !q.imagem && q.pista && q.resposta && (!op.somenteRevisadas || q.status === "revisada"));
    const curta = q => String(q.resposta).length <= 45 && !/[;\n]/.test(q.resposta);
    const livre = q => !cats.has(q.categoria) && !evitar.has(q.id);
    const nivel = q => normDif(q.dificuldade);
    const camadas = escopo => [
      escopo.filter(q => q.final && nivel(q) === "media" && curta(q) && livre(q)),
      escopo.filter(q => nivel(q) === "media" && curta(q) && livre(q)),
      escopo.filter(q => (q.final || nivel(q) === "media") && curta(q) && !evitar.has(q.id)),
      escopo.filter(q => nivel(q) === "media" && curta(q)),
      escopo.filter(q => nivel(q) === "dificil" && curta(q) && !evitar.has(q.id)),
      escopo.filter(q => nivel(q) !== "facil"),
      escopo,
    ];
    const noEscopo = valida.filter(q => (!temas || temas.has(q.tema)) && (!subcats || subcats.has(q.categoria)));
    const soTemas = valida.filter(q => !temas || temas.has(q.tema));
    const pool = [...camadas(noEscopo), ...camadas(soTemas), ...camadas(valida)].find(c => c.length);
    if (!pool) return null;
    const q = embaralhar(pool, rnd)[0];
    return { categoria: q.categoria, ...paraPista(q) };
  }

  // Monta um painel pronto (banco/paineis.json) a partir dos ids do banco.
  function montarPronto(banco, def, op = {}) {
    const porId = new Map(banco.map(q => [q.id, q]));
    const lista = Array.isArray(def.rodadas) ? def.rodadas : [def.rodadas?.["1"] || def.rodadas?.[1], def.rodadas?.["2"] || def.rodadas?.[2]];
    const faltando = [], rodadas = { 1: null, 2: null };
    lista.slice(0, op.duplo ? 2 : 1).forEach((cols, i) => {
      if (!cols) return;
      rodadas[i + 1] = cols.map(c => ({ nome: c.nome, pistas: (c.pistas || c.ids || []).map(id => {
        const q = porId.get(id); if (!q) { faltando.push(id); return { pista: "(pista não encontrada: " + id + ")", resposta: "", explicacao: "" }; }
        return paraPista(q);
      }) }));
    });
    const avisos = faltando.length ? [`${faltando.length} pistas do painel pronto não estão no banco.`] : [];
    if (op.duplo && !rodadas[2]) avisos.push("Este painel pronto tem só uma rodada.");
    const painel = { titulo: def.titulo || "Painel pronto", rodadas, final: null, avisos, origem: "pronto" };
    if (op.final !== false) {
      const qf = def.final && porId.get(def.final);
      // escopo da final = grupos e subcategorias das pistas que estão neste painel
      const doPainel = idsDoJogo(painel).map(id => porId.get(id)).filter(Boolean);
      const escopo = { temas: [...new Set(doPainel.map(q => q.tema))], categorias: [...new Set(doPainel.map(q => q.categoria))] };
      painel.final = op.finalDoPainel && qf ? { categoria: qf.categoria, ...paraPista(qf) } : sortearFinal(banco, painel, { ...op, ...escopo });
    }
    return painel;
  }

  function contarCategoriasViaveis(qs) {
    const c = {}; for (const q of qs) c[q.categoria] = (c[q.categoria] || 0) + 1;
    return Object.values(c).filter(n => n >= 5).length;
  }

  function paraPista(q) {
    return { id: q.id, pista: q.pista, resposta: q.resposta, explicacao: q.explicacao || "",
      imagem: q.imagem || null, credito: q.creditoImagem || "",
      imagemResposta: q.imagemResposta || null, creditoResposta: q.creditoImagemResposta || "", fonte: q.fonte || "", dificuldade: q.dificuldade };
  }

  function idsDoJogo(painel) {
    const ids = [];
    for (const r of [1, 2]) for (const c of painel.rodadas[r] || []) for (const p of c.pistas) if (p.id) ids.push(p.id);
    if (painel.final?.id) ids.push(painel.final.id);
    return ids;
  }

  const api = { prepararBanco, resumo, gerarJogo, sortearFinal, montarPronto, idsDoJogo, normDif, embaralhar };
  if (typeof module !== "undefined") module.exports = api; else global.Banco = api;
})(typeof window !== "undefined" ? window : globalThis);
