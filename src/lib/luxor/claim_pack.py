import json, sys
from datetime import datetime, timezone
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from xml.sax.saxutils import escape

card = json.load(open(sys.argv[1]))
meta = json.load(open(sys.argv[2]))
out = sys.argv[3]

INK = colors.HexColor("#0b0b0c")
MUTED = colors.HexColor("#6b6b70")
RULE = colors.HexColor("#e6e6e3")
GREEN = colors.HexColor("#0f8a5f")

def st(name, **kw):
    base = dict(fontName="Helvetica", fontSize=9.5, leading=14, textColor=INK)
    base.update(kw)
    return ParagraphStyle(name, **base)

S = {
    "brand": st("brand", fontName="Helvetica-Bold", fontSize=13, leading=16),
    "small": st("small", fontSize=8, leading=11, textColor=MUTED),
    "label": st("label", fontSize=8, leading=11, textColor=MUTED),
    "title": st("title", fontName="Helvetica-Bold", fontSize=20, leading=25),
    "sub": st("sub", fontSize=10, leading=15, textColor=MUTED),
    "h": st("h", fontName="Helvetica-Bold", fontSize=10, leading=14, spaceBefore=4),
    "body": st("body"),
    "letter": st("letter", fontSize=9.5, leading=14.5),
}
P = lambda t, s="body": Paragraph(escape(str(t)).replace("\n", "<br/>"), S[s])

def rule():
    return HRFlowable(width="100%", thickness=0.6, color=RULE, spaceBefore=10, spaceAfter=10)

def kv(rows):
    t = Table([[P(k, "label"), P(v)] for k, v in rows], colWidths=[42 * mm, None])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LINEBELOW", (0, 0), (-1, -2), 0.4, RULE),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
    ]))
    return t

created = datetime.now(timezone.utc).strftime("%d %b %Y, %H:%M UTC")
flow = []
head = Table([[P("Recoup", "brand"), Paragraph(f"Claim {escape(card['claimId'])}<br/>{created}", S["small"])]], colWidths=[None, 60 * mm])
head.setStyle(TableStyle([("ALIGN", (1, 0), (1, 0), "RIGHT"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)]))
flow += [head, rule(), P(card["title"], "title"), Spacer(1, 4), P(card.get("subtitle") or "", "sub"), Spacer(1, 12)]

summary = []
if card.get("amountLocal"): summary.append(("Amount", card["amountLocal"]))
elif card.get("amountUsd"): summary.append(("Amount", f"${card['amountUsd']:,.0f}"))
if card.get("legalBasis"): summary.append(("Legal basis", card["legalBasis"]))
if card.get("deadline"): summary.append(("Deadline", card["deadline"]))
if card.get("recipient"): summary.append(("Send to", card["recipient"]))
if summary: flow += [kv(summary)]

if card.get("evidence"):
    flow += [rule(), P("Details", "h"), Spacer(1, 4), kv([(e["label"], e["value"]) for e in card["evidence"]])]

links = [l for l in (card.get("links") or []) if not l["href"].startswith("mailto:")]
flow += [rule(), P("How to send it", "h"), Spacer(1, 4)]
for i, l in enumerate(links, 1):
    flow.append(P(f"{i}. {l['label']}: {l['href']}"))
flow.append(P(f"{len(links) + 1}. Or email the letter below from your own address and keep the sent email as proof."))
flow.append(P(f"{len(links) + 2}. No reply in 14 days? Open the claim in Recoup and tap \u201cThey refused or didn\u2019t reply\u201d."))

if card.get("letter"):
    flow += [rule(), P("Letter", "h"), Spacer(1, 6), P(card["letter"], "letter")]

def footer(c, doc):
    c.saveState()
    c.setFont("Helvetica", 7.5)
    c.setFillColor(MUTED)
    c.drawString(18 * mm, 12 * mm, "Recoup isn\u2019t a law firm. Check the letter before sending.")
    c.setFillColor(GREEN)
    c.drawRightString(A4[0] - 18 * mm, 12 * mm, f"Built in Luxor sandbox {meta['session'][:12]} \u00b7 page {doc.page}")
    c.restoreState()

SimpleDocTemplate(out, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=20 * mm,
                  title=f"Recoup claim {card['claimId']}", author="Recoup").build(flow, onFirstPage=footer, onLaterPages=footer)
print(json.dumps({"ok": True, "pages": None}))
