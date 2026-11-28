"""Regenera banco/questoes.json a partir da planilha de revisão (aba BANCO).

Uso: python3 banco/planilha_para_json.py Banco_Completo_Jeopardy_REVISAO.xlsx

Regras da coluna REVISÃO: OK -> status "revisada"; DESCARTAR -> "descartada";
CORRIGIR -> mantém "rascunho" (aplique a correção nas próprias células antes).
"""
import json, sys, datetime
from openpyxl import load_workbook

wb = load_workbook(sys.argv[1], data_only=True)
ws = wb["BANCO"]
# as abas PROVAS_SBR e GERAIS_NOVAS também têm REVISÃO; nelas, a pista, a resposta
# e a explicação podem ser corrigidas direto, e valem sobre a aba BANCO
EXTRA = {}
for nome in ("PROVAS_SBR", "GERAIS_NOVAS", "MEDICINA_NOVAS"):
    if nome not in wb.sheetnames:
        continue
    linhas = list(wb[nome].iter_rows(values_only=True))
    c = {n: i for i, n in enumerate(linhas[0])}
    for l in linhas[1:]:
        if l[c["ID"]]:
            EXTRA[l[c["ID"]]] = {k: l[c[k]] for k in ("REVISÃO", "PISTA", "RESPOSTA", "EXPLICAÇÃO") if k in c}
# a planilha não tem coluna de tags: preserva as tags do JSON atual, pelo ID
try:
    TAGS = {q["id"]: q.get("tags") or [] for q in json.load(open("banco/questoes.json", encoding="utf-8"))["questoes"]}
except (OSError, ValueError, KeyError):
    TAGS = {}
cab = [c.value for c in ws[1]]
col = {n: i for i, n in enumerate(cab)}
qs = []
for linha in ws.iter_rows(min_row=2, values_only=True):
    ex = EXTRA.get(linha[col["ID"]], {})
    g = lambda n: ex[n] if n in ex and n != "REVISÃO" and ex[n] else linha[col[n]]
    if not g("ID") or not g("PISTA"):
        continue
    status = (g("STATUS") or "rascunho").strip()
    rev = (linha[col["REVISÃO"]] or ex.get("REVISÃO") or "").strip().upper()
    if rev == "OK": status = "revisada"
    elif rev == "DESCARTAR": status = "descartada"
    qs.append({
        "id": g("ID"), "tema": g("TEMA"), "categoria": g("CATEGORIA"), "dificuldade": g("DIFICULDADE"),
        "valor": g("VALOR ORIGINAL"), "pista": g("PISTA"), "resposta": g("RESPOSTA"),
        "explicacao": g("EXPLICAÇÃO") or "", "imagem": g("IMAGEM") or None,
        "creditoImagem": g("CRÉDITO DA IMAGEM") or None, "fonte": g("FONTE"), "tipo": g("TIPO"),
        "status": status, "final": (g("FINAL") or "") == "sim", "tags": TAGS.get(g("ID"), []),
        "origemId": g("ID DE ORIGEM") or None})
qs.sort(key=lambda q: q["id"])
json.dump({"versao": 1, "atualizadoEm": datetime.date.today().isoformat(), "questoes": qs},
          open("banco/questoes.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(qs), "questões gravadas em banco/questoes.json")
