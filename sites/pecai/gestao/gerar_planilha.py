"""Gera Planilhas-de-Gestao.xlsx (fluxo de caixa, ficha técnica, preço por canal,
ponto de equilíbrio e contas a receber do atacado). Números de exemplo, inventados.
Uso: python3 gerar_planilha.py <saida.xlsx>
"""
import sys
from datetime import date
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROXO = "3B1559"
CLARO = "F6F1FA"
AMARELO = "FFF6D6"
BRL = '"R$" #,##0.00'
PCT = "0.0%"
fino = Side(style="thin", color="E2DCE8")
borda = Border(bottom=fino)


def cab(ws, linha, textos, larguras=None):
    for i, t in enumerate(textos, 1):
        c = ws.cell(row=linha, column=i, value=t)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor=ROXO)
        c.alignment = Alignment(vertical="center", wrap_text=True)
    if larguras:
        for i, w in enumerate(larguras, 1):
            ws.column_dimensions[chr(64 + i)].width = w


def titulo(ws, texto, ajuda):
    ws["A1"] = texto
    ws["A1"].font = Font(bold=True, size=15, color=ROXO)
    ws["A2"] = ajuda
    ws["A2"].font = Font(italic=True, color="6B6474")


def editavel(c):
    c.fill = PatternFill("solid", fgColor=AMARELO)


wb = Workbook()

# ---------- Leia primeiro
ws = wb.active
ws.title = "Leia primeiro"
ws.column_dimensions["A"].width = 100
linhas = [
    ("Planilhas de gestão", True),
    ("", False),
    ("Células AMARELAS: você preenche. As outras calculam sozinhas, não apague.", False),
    ("Todos os números que já vêm preenchidos são EXEMPLOS INVENTADOS: troque pelos seus.", False),
    ("", False),
    ("1. Fluxo de Caixa: anote tudo o que entra e sai, com data. A planilha mostra o saldo e o resumo por categoria.", False),
    ("2. Ficha Técnica: o custo de cada produto, ingrediente por ingrediente (gramas/ml), e o CMV %.", False),
    ("3. Preço por Canal: quanto sobra do mesmo produto na loja, no iFood e no atacado.", False),
    ("4. Ponto de Equilíbrio: quanto precisa vender no mês pra pagar todos os custos fixos.", False),
    ("5. Atacado a Receber: quem deve, quanto e quando vence.", False),
    ("", False),
    ("Taxas do iFood mudam por contrato: confira no Portal do Parceiro e troque na aba Preço por Canal.", False),
    ("Imposto: pergunte ao contador a % certa da empresa (MEI paga valor fixo por mês; Simples paga % da venda).", False),
]
for i, (t, b) in enumerate(linhas, 1):
    c = ws.cell(row=i, column=1, value=t)
    c.font = Font(bold=b, size=15 if b else 11, color=ROXO if b else "1D1A22")

# ---------- Fluxo de caixa
ws = wb.create_sheet("Fluxo de Caixa")
titulo(ws, "Fluxo de caixa", "Uma linha por movimento. Entrada = valor positivo na coluna Entrada; saída na coluna Saída.")
cab(ws, 4, ["Data", "Descrição", "Categoria", "Entrada", "Saída", "Saldo"], [12, 36, 22, 14, 14, 14])
categorias = ["Venda loja", "Venda delivery próprio", "Venda iFood", "Venda atacado",
              "Fornecedor açaí", "Complementos", "Embalagens", "Aluguel", "Luz/água/gás",
              "Salários", "Impostos", "Taxas (cartão/app)", "Pró-labore", "Manutenção", "Outros"]
exemplos = [
    (date(2026,12,1), "Saldo inicial (exemplo)", "Outros", 3000, None),
    (date(2026,12,1), "Vendas do dia na loja", "Venda loja", 850, None),
    (date(2026,12,2), "Boleto do açaí", "Fornecedor açaí", None, 1200),
    (date(2026,12,3), "Repasse iFood", "Venda iFood", 1430, None),
    (date(2026,12,5), "Aluguel", "Aluguel", None, 2500),
]
inicio = 5
for i in range(200):
    r = inicio + i
    if i < len(exemplos):
        d, desc, cat, ent, sai = exemplos[i]
        ws.cell(row=r, column=1, value=d)
        ws.cell(row=r, column=2, value=desc)
        ws.cell(row=r, column=3, value=cat)
        ws.cell(row=r, column=4, value=ent)
        ws.cell(row=r, column=5, value=sai)
    for col in range(1, 6):
        editavel(ws.cell(row=r, column=col))
    ws.cell(row=r, column=1).number_format = "DD/MM/YYYY"
    ws.cell(row=r, column=4).number_format = BRL
    ws.cell(row=r, column=5).number_format = BRL
    ws.cell(row=r, column=6, value=f'=IF(AND(D{r}="",E{r}=""),"",SUM(D${inicio}:D{r})-SUM(E${inicio}:E{r}))').number_format = BRL
fim = inicio + 199
dv = DataValidation(type="list", formula1='"' + ",".join(categorias) + '"', allow_blank=True)
ws.add_data_validation(dv)
dv.add(f"C{inicio}:C{fim}")
ws.freeze_panes = "A5"
# resumo
ws["H4"], ws["I4"], ws["J4"] = "Categoria", "Entradas", "Saídas"
for c in ("H4", "I4", "J4"):
    ws[c].font = Font(bold=True, color="FFFFFF")
    ws[c].fill = PatternFill("solid", fgColor=ROXO)
ws.column_dimensions["H"].width = 24
ws.column_dimensions["I"].width = 14
ws.column_dimensions["J"].width = 14
for i, cat in enumerate(categorias):
    r = 5 + i
    ws.cell(row=r, column=8, value=cat)
    ws.cell(row=r, column=9, value=f'=SUMIF($C${inicio}:$C${fim},H{r},$D${inicio}:$D${fim})').number_format = BRL
    ws.cell(row=r, column=10, value=f'=SUMIF($C${inicio}:$C${fim},H{r},$E${inicio}:$E${fim})').number_format = BRL
rt = 5 + len(categorias)
ws.cell(row=rt, column=8, value="TOTAL").font = Font(bold=True)
ws.cell(row=rt, column=9, value=f"=SUM(I5:I{rt-1})").number_format = BRL
ws.cell(row=rt, column=10, value=f"=SUM(J5:J{rt-1})").number_format = BRL
ws.cell(row=rt + 1, column=8, value="Resultado (entradas − saídas)").font = Font(bold=True)
ws.cell(row=rt + 1, column=9, value=f"=I{rt}-J{rt}").number_format = BRL

# ---------- Ficha técnica
ws = wb.create_sheet("Ficha Técnica")
titulo(ws, "Ficha técnica · Copo 500 ml (exemplo)", "Copie esta aba pra cada produto (botão direito na aba > Mover ou copiar > Criar cópia).")
ws["A3"] = "Preço de venda"
ws["B3"] = 20
editavel(ws["B3"])
ws["B3"].number_format = BRL
ws["A3"].font = Font(bold=True)
cab(ws, 5, ["Ingrediente / embalagem", "Quantidade usada", "Unidade", "Preço pago na embalagem", "Tamanho da embalagem", "Custo no produto"], [30, 16, 10, 20, 20, 16])
itens = [
    ("Polpa de açaí", 350, "ml", 50.00, 3500),
    ("Banana", 60, "g", 6.00, 1000),
    ("Granola", 30, "g", 25.00, 1000),
    ("Leite condensado", 30, "g", 7.50, 395),
    ("Leite em pó", 15, "g", 32.00, 800),
    ("Copo 500 ml + tampa", 1, "un", 45.00, 100),
    ("Colher", 1, "un", 8.00, 100),
]
for i in range(15):
    r = 6 + i
    if i < len(itens):
        for j, v in enumerate(itens[i], 1):
            ws.cell(row=r, column=j, value=v)
    for col in range(1, 6):
        editavel(ws.cell(row=r, column=col))
    ws.cell(row=r, column=4).number_format = BRL
    ws.cell(row=r, column=6, value=f'=IF(OR(B{r}="",E{r}="",E{r}=0),"",D{r}/E{r}*B{r})').number_format = BRL
ws["E22"] = "Custo total (CMV)"
ws["E22"].font = Font(bold=True)
ws["F22"] = "=SUM(F6:F20)"
ws["F22"].number_format = BRL
ws["E23"] = "CMV % do preço"
ws["E23"].font = Font(bold=True)
ws["F23"] = "=IF(B3>0,F22/B3,0)"
ws["F23"].number_format = PCT
ws["E24"] = "Situação"
ws["E24"].font = Font(bold=True)
ws["F24"] = '=IF(F23<=0.35,"Bom (até 35%)",IF(F23<=0.4,"Atenção (35% a 40%)","Alto: rever preço ou porção"))'
ws["A26"] = "Exemplo: 350 ml de uma caixa de 3.500 ml que custou R$ 50 → R$ 50 ÷ 3.500 × 350 = R$ 5,00."
ws["A26"].font = Font(italic=True, color="6B6474")

# ---------- Preço por canal
ws = wb.create_sheet("Preço por Canal")
titulo(ws, "Quanto sobra do mesmo produto em cada canal", "Preencha o amarelo. Taxas e imposto: confira as suas.")
cab(ws, 4, ["", "Loja (cartão/Pix)", "iFood Básico", "iFood Entrega", "Atacado"], [40, 18, 18, 18, 18])
linhas = [
    ("Preço de venda", [20, 20, 22, 14]),
    ("Custo do produto (CMV, vem da ficha)", [8.5, 8.5, 8.5, 6.5]),
    ("Comissão do app (%)", [0, 0.12, 0.23, 0]),
    ("Taxa de pagamento (cartão ou online) (%)", [0.03, 0.032, 0.032, 0]),
    ("Imposto sobre a venda (%)", [0.04, 0.04, 0.04, 0.04]),
    ("Entrega/outros custos por pedido (R$)", [0, 0, 0, 1]),
]
for i, (nome, vals) in enumerate(linhas):
    r = 5 + i
    ws.cell(row=r, column=1, value=nome)
    for j, v in enumerate(vals):
        c = ws.cell(row=r, column=2 + j, value=v)
        editavel(c)
        c.number_format = PCT if "(%)" in nome else BRL
r = 12
ws.cell(row=r, column=1, value="Sobra (margem de contribuição) R$").font = Font(bold=True)
ws.cell(row=r + 1, column=1, value="Sobra em % do preço").font = Font(bold=True)
ws.cell(row=r + 2, column=1, value="CMV % do preço").font = Font(bold=True)
for col in "BCDE":
    ws[f"{col}{r}"] = f"={col}5-{col}6-{col}5*({col}7+{col}8+{col}9)-{col}10"
    ws[f"{col}{r}"].number_format = BRL
    ws[f"{col}{r}"].font = Font(bold=True)
    ws[f"{col}{r+1}"] = f"=IF({col}5>0,{col}{r}/{col}5,0)"
    ws[f"{col}{r+1}"].number_format = PCT
    ws[f"{col}{r+2}"] = f"=IF({col}5>0,{col}6/{col}5,0)"
    ws[f"{col}{r+2}"].number_format = PCT
ws["A16"] = "Preço no iFood pra sobrar o MESMO R$ da loja:"
ws["A16"].font = Font(bold=True)
ws["C16"] = "=(B12+C6+C10)/(1-C7-C8-C9)"
ws["C16"].number_format = BRL
ws["D16"] = "=(B12+D6+D10)/(1-D7-D8-D9)"
ws["D16"].number_format = BRL
ws["A18"] = "Taxas do iFood de exemplo (12% / 23% + 3,2%) vêm de blogs de 2026, não de tabela oficial."
ws["A18"].font = Font(italic=True, color="6B6474")

# ---------- Ponto de equilíbrio
ws = wb.create_sheet("Ponto de Equilíbrio")
titulo(ws, "Ponto de equilíbrio do mês", "Custos fixos: o que você paga vendendo ou não.")
cab(ws, 4, ["Custo fixo do mês", "Valor"], [40, 16])
fixos = [("Aluguel", 2500), ("Luz", 900), ("Água", 150), ("Gás", 0), ("Salários + encargos", 3000),
         ("Pró-labore", 0), ("Contador", 300), ("Internet/telefone", 150), ("Sistema/maquininha (mensal)", 100),
         ("Mensalidade iFood", 150), ("Manutenção/outros", 250), ("", None), ("", None)]
for i, (n, v) in enumerate(fixos):
    r = 5 + i
    ws.cell(row=r, column=1, value=n)
    ws.cell(row=r, column=2, value=v).number_format = BRL
    editavel(ws.cell(row=r, column=1))
    editavel(ws.cell(row=r, column=2))
ws["A19"] = "Total de custos fixos"
ws["A19"].font = Font(bold=True)
ws["B19"] = "=SUM(B5:B17)"
ws["B19"].number_format = BRL
ws["A20"] = "Margem de contribuição média (% que sobra de cada venda)"
ws["B20"] = 0.5
ws["B20"].number_format = PCT
editavel(ws["B20"])
ws["A21"] = "PRECISA VENDER NO MÊS (ponto de equilíbrio)"
ws["A21"].font = Font(bold=True, color=ROXO, size=12)
ws["B21"] = "=IF(B20>0,B19/B20,0)"
ws["B21"].number_format = BRL
ws["B21"].font = Font(bold=True, color=ROXO, size=12)
ws["A22"] = "Por dia (dias abertos no mês ao lado)"
ws["C22"] = 30
editavel(ws["C22"])
ws["B22"] = "=IF(C22>0,B21/C22,0)"
ws["B22"].number_format = BRL
ws["A24"] = "Faturamento real do mês"
ws["B24"] = 18000
ws["B24"].number_format = BRL
editavel(ws["B24"])
ws["A25"] = "Lucro estimado (acima do ponto de equilíbrio)"
ws["A25"].font = Font(bold=True)
ws["B25"] = "=(B24-B21)*B20"
ws["B25"].number_format = BRL
ws["A27"] = "Dica: a margem média sai da aba Preço por Canal (média ponderada pelos canais que mais vendem)."
ws["A27"].font = Font(italic=True, color="6B6474")

# ---------- Atacado a receber
ws = wb.create_sheet("Atacado a Receber")
titulo(ws, "Atacado: quem deve", "Status atualiza sozinho pela data de hoje.")
cab(ws, 4, ["Cliente", "Data da entrega", "O que levou", "Valor", "Vencimento", "Pago em", "Status"], [26, 16, 28, 14, 14, 14, 16])
ex = [("Lanchonete Exemplo", date(2026,12,1), "2 baldes 10 L", 480, date(2026,12,8), None)]
for i in range(100):
    r = 5 + i
    if i < len(ex):
        for j, v in enumerate(ex[i], 1):
            ws.cell(row=r, column=j, value=v)
    for col in range(1, 7):
        editavel(ws.cell(row=r, column=col))
    ws.cell(row=r, column=4).number_format = BRL
    for col in (2, 5, 6):
        ws.cell(row=r, column=col).number_format = "DD/MM/YYYY"
    ws.cell(row=r, column=7, value=f'=IF(A{r}="","",IF(F{r}<>"","Pago",IF(E{r}<TODAY(),"ATRASADO","A vencer")))')
ws["I4"] = "Total em aberto"
ws["I4"].font = Font(bold=True)
ws["I5"] = '=SUMIF(G5:G104,"<>Pago",D5:D104)'
ws["I5"].number_format = BRL
ws.column_dimensions["I"].width = 18
ws.freeze_panes = "A5"

wb.save(sys.argv[1] if len(sys.argv) > 1 else "Planilhas-de-Gestao.xlsx")
print("ok")
