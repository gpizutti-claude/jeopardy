"""Busca e baixa imagens de licença livre na Wikimedia Commons.
Uso: python commons.py buscar pedido.json saida/   |   python commons.py baixar escolhas.json ../../imagens/"""
import json, os, re, sys, time, html, urllib.error, urllib.parse, urllib.request
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "QuizShowEducacional/1.0 (projeto educacional sem fins lucrativos)"}
LIVRES = re.compile(r"^(CC0|CC BY(-SA)? ?\d|CC BY(-SA)?$|Public domain|PD|Domínio público|No restrictions|Attribution)", re.I)

def get(url, binario=False):
    for t in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                b = r.read(); return b if binario else json.loads(b)
        except urllib.error.HTTPError as e:
            espera = int(e.headers.get("Retry-After") or 0) if e.code == 429 else 0
            print("erro", e.code, url[:120], flush=True); time.sleep(min(max(espera, 5 * (t + 1)), 30))
        except Exception as e:
            print("erro", e, url[:120], flush=True); time.sleep(3 * (t + 1))
    return None

def limpa(s): return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def info(params, largura="960"):
    q = dict(action="query", format="json", prop="imageinfo", iiprop="url|extmetadata|mime|size", iiurlwidth=largura, **params)
    d = get(API + "?" + urllib.parse.urlencode(q)) or {}
    out = []
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = (p.get("imageinfo") or [{}])[0]; m = ii.get("extmetadata", {})
        lic = limpa(m.get("LicenseShortName", {}).get("value"))
        out.append(dict(titulo=p.get("title"), indice=p.get("index", 0), mime=ii.get("mime"), largura=ii.get("width"),
                        thumb=ii.get("thumburl"), pagina=ii.get("descriptionurl"), licenca=lic,
                        licencaUrl=limpa(m.get("LicenseUrl", {}).get("value")),
                        autor=limpa(m.get("Artist", {}).get("value"))[:120],
                        descricao=limpa(m.get("ImageDescription", {}).get("value"))[:200]))
    return sorted(out, key=lambda x: x["indice"])

def buscar(pedido, saida):
    os.makedirs(saida, exist_ok=True)
    arq = f"{saida}/candidatas.json"
    res = json.load(open(arq)) if os.path.exists(arq) else {}
    from PIL import Image, ImageDraw
    inicio = time.time()
    for pid, campo, termo in json.load(open(pedido)):
        if pid in res and res[pid].get("termo") == termo: continue
        if time.time() - inicio > 15 * 60: print("tempo esgotado; o resto fica para a próxima execução"); break
        print("buscando", pid, termo, flush=True)
        cands = [c for c in info(dict(generator="search", gsrsearch="filetype:bitmap " + termo, gsrnamespace="6", gsrlimit="12"), "250")
                 if c["mime"] in ("image/jpeg", "image/png") and LIVRES.search(c["licenca"] or "")][:6]
        res[pid] = dict(campo=campo, termo=termo, candidatas=cands)
        tiles = []
        for i, c in enumerate(cands):
            b = get(c["thumb"], True) if c["thumb"] else None
            time.sleep(1)
            if not b: continue
            fn = f"{saida}/{pid}_{i}.jpg"; open(fn, "wb").write(b)
            try: tiles.append((i, Image.open(fn).convert("RGB")))
            except Exception: pass
        if tiles:
            W = 340; sheet = Image.new("RGB", (W * 3, (W + 20) * 2), "white"); dr = ImageDraw.Draw(sheet)
            for k, (i, im) in enumerate(tiles):
                im.thumbnail((W - 10, W - 10)); x, y = (k % 3) * W, (k // 3) * (W + 20)
                sheet.paste(im, (x + 5, y + 20)); dr.text((x + 5, y + 4), f"{pid} #{i}", fill="red")
            sheet.save(f"{saida}/folha_{pid}.jpg", quality=80)
        for i in range(6):
            p = f"{saida}/{pid}_{i}.jpg"
            if os.path.exists(p): os.remove(p)
        json.dump(res, open(arq, "w"), ensure_ascii=False, indent=1)

def baixar(escolhas, destino):
    os.makedirs(destino, exist_ok=True)
    arq = f"{destino}/creditos_commons.json"
    cred = json.load(open(arq)) if os.path.exists(arq) else {}
    for nome, titulo in json.load(open(escolhas)).items():
        if nome in cred and cred[nome].get("titulo") == titulo: continue
        c = (info(dict(titles=titulo)) or [None])[0]
        if not c or not c["thumb"]: print("falhou", titulo); continue
        b = get(c["thumb"], True)
        ext = ".png" if c["mime"] == "image/png" else ".jpg"
        if b: open(f"{destino}/{nome}{ext}", "wb").write(b); cred[nome] = dict(c, arquivo=f"imagens/{nome}{ext}")
        time.sleep(1)
    json.dump(cred, open(arq, "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    {"buscar": buscar, "baixar": baixar}[sys.argv[1]](sys.argv[2], sys.argv[3])
