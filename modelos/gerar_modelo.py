# Gera o modelo de importação do Quiz Show (Modelo_Quiz_Show.xlsx).
# Uso: python3 modelos/gerar_modelo.py
# O importador do site lê a aba PAINEL (ou JeopardyQuestionTemplate) e a aba PERGUNTA_FINAL;
# as posições das células abaixo precisam continuar iguais às de lerModelo() em jogo.js.
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

SAIDA = Path(__file__).with_name("Modelo_Quiz_Show.xlsx")
AZUL, AZUL2, OURO, CINZA = "0B1F8F", "DCE3FF", "F4C542", "F2F2F2"
fino = Side(style="thin", color="B7C0E0")
borda = Border(left=fino, right=fino, top=fino, bottom=fino)
quebra = Alignment(wrap_text=True, vertical="top")
VALORES = {1: [100, 200, 300, 400, 500], 2: [200, 400, 600, 800, 1000]}

wb = Workbook()

# ---------------------------------------------------------------- INSTRUÇÕES
ins = wb.active
ins.title = "INSTRUÇÕES"
ins.sheet_view.showGridLines = False
ins.column_dimensions["A"].width = 110
linhas = [
    ("QUIZ SHOW · MODELO DE IMPORTAÇÃO", "titulo"),
    ("Preencha este arquivo à mão ou com a ajuda de uma IA e importe no site em Menu > Meu Excel > Escolher arquivo .xlsx.", ""),
    ("", ""),
    ("COMO O ARQUIVO É LIDO", "secao"),
    ("• Aba PAINEL: rodada 1 nas linhas 4 a 33 e rodada 2 nas linhas 35 a 64. Cada categoria ocupa 5 linhas seguidas (valores 100 a 500 na rodada 1 e 200 a 1000 na rodada 2).", ""),
    ("• Coluna A: nome da categoria. Basta escrevê-lo na primeira das 5 linhas; repetir nas outras não atrapalha.", ""),
    ("• Coluna B: valor (já preenchido; não altere). Coluna C: pista. Coluna D: resposta. Coluna E: explicação curta, mostrada depois da resposta (opcional). Coluna F: imagem mostrada com a pista; coluna G: imagem mostrada quando a resposta é revelada (ambas opcionais). Use links https ou links de compartilhamento do Google Drive; para várias fotos na mesma casa, separe os links com ponto e vírgula (;). No Drive, a foto ou a pasta precisa estar como “Qualquer pessoa com o link”.", ""),
    ("• A rodada 2 é opcional. Se ela ficar vazia, o painel é jogado como painel único; preenchida, permite o painel duplo, com valores em dobro.", ""),
    ("• Aba PERGUNTA_FINAL: categoria em B1, pista em B3, resposta em B4 e explicação em B5. Se ficar vazia e o banco de questões do site estiver disponível, o site sorteia uma pergunta final.", ""),
    ("• Título do painel: célula B1 da aba PAINEL. Se ficar vazia, o site usa o nome do arquivo.", ""),
    ("• Não mude o nome das abas nem a posição das linhas. As abas INSTRUÇÕES, EXEMPLO e PROMPT_IA são ignoradas na importação.", ""),
    ("", ""),
    ("COMO ESCREVER BOAS PISTAS", "secao"),
    ("• A pista é uma afirmação e a resposta é o termo que ela descreve. Use ESTE, ESTA ou ESTES no lugar da resposta: \"ESTE autoanticorpo é o mais específico para artrite reumatoide.\" → \"Anti-CCP.\"", ""),
    ("• Ordene por dificuldade dentro de cada categoria: 100 e 200 fáceis, 300 média, 400 e 500 difíceis.", ""),
    ("• Respostas curtas e sem ambiguidade (uma palavra ou expressão). A explicação tem no máximo duas frases.", ""),
    ("• Pistas com até cerca de 200 caracteres ficam legíveis no telão.", ""),
    ("• Evite repetir a mesma resposta em duas casas do painel e não deixe a resposta aparecer escrita na pista.", ""),
    ("• Categorias variadas e com nomes curtos (até cerca de 30 caracteres) cabem melhor no painel.", ""),
    ("", ""),
    ("USANDO UMA IA (ChatGPT, Claude, Gemini…)", "secao"),
    ("1. Abra a aba PROMPT_IA, troque os campos entre colchetes e copie o texto inteiro para a IA.", ""),
    ("2. A IA devolve tabelas de texto separadas por tabulação. Copie a tabela da rodada 1 e cole na célula A4 da aba PAINEL; a da rodada 2, na célula A35.", ""),
    ("3. Copie a pergunta final para a aba PERGUNTA_FINAL (B1, B3, B4 e B5).", ""),
    ("4. Se a sua IA aceita anexos, você também pode anexar este arquivo e pedir que ela o devolva preenchido, sem mudar a estrutura.", ""),
    ("5. Revise o conteúdo: a IA pode errar fatos. Confira cada resposta antes de jogar.", ""),
]
for i, (texto, tipo) in enumerate(linhas, start=1):
    c = ins.cell(row=i, column=1, value=texto)
    c.alignment = Alignment(wrap_text=True, vertical="center")
    if tipo == "titulo":
        c.font = Font(bold=True, size=18, color="FFFFFF"); c.fill = PatternFill("solid", fgColor=AZUL); ins.row_dimensions[i].height = 34
    elif tipo == "secao":
        c.font = Font(bold=True, size=13, color=AZUL); ins.row_dimensions[i].height = 24
    elif texto:
        c.font = Font(size=11); ins.row_dimensions[i].height = 17 * (len(texto) // 100 + 1) + 4

# ---------------------------------------------------------------- PAINEL
def montar_painel(ws, exemplo=None):
    ws.sheet_view.showGridLines = False
    larguras = {"A": 26, "B": 8, "C": 60, "D": 28, "E": 48, "F": 34, "G": 34}
    for col, w in larguras.items():
        ws.column_dimensions[col].width = w
    ws["A1"] = "Título do painel:"; ws["A1"].font = Font(bold=True)
    ws["B1"].fill = PatternFill("solid", fgColor="FFF6D5"); ws.merge_cells("B1:D1")
    ws["E1"] = "(opcional; se vazio, usa o nome do arquivo)"; ws["E1"].font = Font(italic=True, color="777777")
    ws["A2"] = "RODADA 1 · painel único (100 a 500)"
    ws["A2"].font = Font(bold=True, color="FFFFFF"); ws["A2"].fill = PatternFill("solid", fgColor=AZUL); ws.merge_cells("A2:G2")
    cab = ["Categoria", "Valor", "Pista", "Resposta", "Explicação (opcional)", "Imagem da pista: link (opcional)", "Imagem da resposta: link (opcional)"]
    for j, t in enumerate(cab, start=1):
        c = ws.cell(row=3, column=j, value=t); c.font = Font(bold=True, color="000000"); c.fill = PatternFill("solid", fgColor=OURO); c.border = borda
    ws.cell(row=34, column=1, value="RODADA 2 · painel duplo (valores em dobro, 200 a 1000) · opcional").font = Font(bold=True, color="FFFFFF")
    ws.cell(row=34, column=1).fill = PatternFill("solid", fgColor=AZUL); ws.merge_cells("A34:G34")
    for rodada, inicio in ((1, 4), (2, 35)):
        for ci in range(6):
            cor = AZUL2 if ci % 2 == 0 else "FFFFFF"
            for k in range(5):
                l = inicio + ci * 5 + k
                ws.cell(row=l, column=2, value=VALORES[rodada][k])
                for j in range(1, 8):
                    c = ws.cell(row=l, column=j); c.border = borda; c.alignment = quebra
                    c.fill = PatternFill("solid", fgColor=cor)
                ws.cell(row=l, column=1).font = Font(bold=(k == 0))
                ws.cell(row=l, column=2).font = Font(bold=True, color="8A6D00")
                ws.row_dimensions[l].height = 30
    if exemplo:
        for k, (cat, pista, resp, expl) in enumerate(exemplo):
            l = 4 + k
            for j, v in ((1, cat), (3, pista), (4, resp), (5, expl)):
                ws.cell(row=l, column=j, value=v)
    ws.freeze_panes = "C4"

painel = wb.create_sheet("PAINEL")
montar_painel(painel)

# ---------------------------------------------------------------- PERGUNTA_FINAL
fin = wb.create_sheet("PERGUNTA_FINAL")
fin.sheet_view.showGridLines = False
fin.column_dimensions["A"].width = 16; fin.column_dimensions["B"].width = 90
for l, rot, nota in ((1, "Categoria", ""), (3, "Pista", ""), (4, "Resposta", ""), (5, "Explicação", "(opcional)")):
    a = fin.cell(row=l, column=1, value=rot); a.font = Font(bold=True, color="FFFFFF"); a.fill = PatternFill("solid", fgColor=AZUL)
    b = fin.cell(row=l, column=2); b.border = borda; b.alignment = quebra; b.fill = PatternFill("solid", fgColor="FFF6D5")
    fin.row_dimensions[l].height = 22 if l == 1 else 44
fin["A2"] = "A pergunta final vale a aposta de cada equipe. Prefira um tema amplo e uma pista de dificuldade média ou alta."
fin["A2"].font = Font(italic=True, color="555555"); fin.merge_cells("A2:B2")
fin["A7"] = "Se esta aba ficar vazia, o site pode sortear a pergunta final do banco de questões."; fin["A7"].font = Font(italic=True, color="777777")

# ---------------------------------------------------------------- EXEMPLO
ex = wb.create_sheet("EXEMPLO")
montar_painel(ex, [
    ("Artrites", "ESTE autoanticorpo, dirigido contra a porção Fc da IgG, é o clássico da artrite reumatoide.", "Fator reumatoide.", "Positivo em 70 a 80% dos casos, mas pouco específico."),
    ("Artrites", "ESTE anticorpo é mais específico que o fator reumatoide para artrite reumatoide.", "Anti-CCP.", "Especificidade em torno de 95%; indica pior prognóstico erosivo."),
    ("Artrites", "ESTE sinal ultrassonográfico da gota é uma linha hiperecoica sobre a cartilagem.", "Sinal do duplo contorno.", "Depósito de urato na superfície da cartilagem hialina."),
    ("Artrites", "ESTA articulação costuma ser poupada na artrite reumatoide e acometida na osteoartrite das mãos.", "Interfalângica distal.", "Nódulos de Heberden ocorrem nas IFD na osteoartrite."),
    ("Artrites", "ESTE cristal tem birrefringência positiva fraca à luz polarizada.", "Pirofosfato de cálcio.", "O urato tem birrefringência negativa forte."),
])
ex["B1"] = "Exemplo (esta aba não é importada)"

# ---------------------------------------------------------------- PROMPT_IA
pr = wb.create_sheet("PROMPT_IA")
pr.sheet_view.showGridLines = False
pr.column_dimensions["A"].width = 120
pr["A1"] = "Troque os campos entre [colchetes], copie todo o texto da célula A3 e cole na IA."
pr["A1"].font = Font(bold=True, color=AZUL, size=12)
prompt = """Você vai montar um painel de perguntas para um jogo de quiz no estilo de programa de TV, em português do Brasil.

Tema geral: [TEMA, por exemplo: reumatologia para residentes]
Público: [PÚBLICO, por exemplo: residentes e preceptores]
Rodadas: [1 ou 2]  (2 = painel duplo; a segunda rodada vale o dobro)
Categorias desejadas (opcional): [LISTA DE CATEGORIAS ou "escolha você"]
Fontes que você deve seguir (opcional): [DIRETRIZES, LIVRO, TEXTO COLADO ABAIXO]

Regras:
1. Cada rodada tem 6 categorias diferentes, com 5 pistas cada (30 pistas por rodada). Não repita categorias entre as rodadas.
2. Dentro de cada categoria, ordene por dificuldade: 1ª e 2ª fáceis, 3ª média, 4ª e 5ª difíceis.
3. A pista é uma afirmação que descreve a resposta usando ESTE, ESTA, ESTES ou ESTAS no lugar dela. Exemplo: "ESTE anticorpo é o mais específico para artrite reumatoide." Resposta: "Anti-CCP."
4. Respostas curtas e inequívocas (uma palavra ou expressão), terminadas com ponto. Não escreva a resposta dentro da pista.
5. Explicação de no máximo duas frases, com o dado que justifica a resposta.
6. Pistas com até 200 caracteres. Nomes de categoria com até 30 caracteres.
7. Não repita a mesma resposta em duas casas do painel. Use apenas fatos bem estabelecidos; se não tiver certeza, troque a pergunta.
8. Crie também uma pergunta final, de tema amplo e dificuldade média ou alta, que não repita respostas do painel.

Formato da resposta (obrigatório, para colar no Excel):
- Tabela da RODADA 1: exatamente 30 linhas, sem cabeçalho, com 5 colunas separadas por TABULAÇÃO, nesta ordem: Categoria, Valor, Pista, Resposta, Explicação. Repita o nome da categoria nas 5 linhas dela. Valores: 100, 200, 300, 400, 500 em cada categoria.
- Tabela da RODADA 2 (só se forem 2 rodadas): mesmo formato, com valores 200, 400, 600, 800, 1000.
- Coloque cada tabela dentro de um bloco de código, para que as tabulações sejam preservadas.
- PERGUNTA FINAL: quatro linhas, "Categoria:", "Pista:", "Resposta:" e "Explicação:".
- Não escreva nada além das tabelas e da pergunta final.

Se você conseguir gerar arquivos .xlsx e eu anexar o modelo, preencha o próprio arquivo: aba PAINEL (rodada 1 em A4:E33, rodada 2 em A35:E64, título em B1) e aba PERGUNTA_FINAL (B1 categoria, B3 pista, B4 resposta, B5 explicação), sem mudar nomes de abas nem posições."""
pr["A3"] = prompt
pr["A3"].alignment = Alignment(wrap_text=True, vertical="top")
pr["A3"].font = Font(name="Consolas", size=10)
pr["A3"].fill = PatternFill("solid", fgColor=CINZA)
pr.row_dimensions[3].height = 620

wb.active = 0
wb.save(SAIDA)
print("gerado:", SAIDA)
