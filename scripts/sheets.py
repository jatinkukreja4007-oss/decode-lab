"""Regenerate the four A4 revision sheets with ReportLab. Run from the repo root."""
from pathlib import Path
from json import loads
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.lib.pagesizes import A4

green, ink, paper, violet = '#1F3D2B', '#16291F', '#FBF7EE', '#6731C4'
W,H=A4
def rect(x,y,w,h,c,r=0):
    pdf.setFillColor(HexColor(c))
    pdf.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def text(s,x,y,size=11,font='Helvetica',color=ink):
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font,size)
    pdf.drawString(x,H-y,s)
def para(s,x,y,w,size=10.75,lead=14):
    for line in simpleSplit(s,'Helvetica',size,w):
        text(line,x,y,size)
        y+=lead
    return y
def label(s,x,y):
    text(s,x,y,9.2,'Helvetica-Bold',violet)

for path in Path('src/content').glob('*.json'):
    l=loads(path.read_text())
    if 'pdf' not in l: continue
    pdf=Canvas(str(Path('public/sheets')/l['pdf']),pagesize=A4,invariant=True)
    pdf.setAuthor('Jatin Kukreja')
    pdf.setTitle('Decode Lab | '+l['title'])
    rect(0,0,W,H,paper)
    rect(0,0,W,114,green)
    text('DECODE  /  LAB',35,29,11,'Helvetica-Bold','#E8DCC4')
    text('JAVA    /    REVISION SHEET',420,29,10,'Helvetica-Bold','#E8DCC4')
    text(l['title'],34,72,31,'Helvetica-Bold','#FFF9EC')
    text(l['outcome'],36,96,11,'Helvetica','#E8DCC4')
    label('THE IDEA',35,139)
    y=para(l['intuition'],35,156,525)
    rect(35,y,525,35,'#E8DCC4',6)
    text('INPUT',46,y+21,9,'Helvetica-Bold')
    text(l['example'],86,y+21,11,'Courier-Bold')
    text('RESULT',342,y+21,9,'Helvetica-Bold')
    text(l['expected'],394,y+21,11,'Courier-Bold',violet)
    y+=60
    label('DRY RUN',35,y)
    for i,item in enumerate(l['steps']):
        text(str(i+1),36,y+18,11,'Helvetica-Bold',violet)
        y=para(item,56,y+18,499)-9
    y+=23
    code=l['code'].splitlines()
    rect(35,y,525,33+len(code)*12.3,green,8)
    text('JAVA   /   import java.util.*;   /   place inside a class',48,y+16,9,'Courier-Bold','#E8DCC4')
    for i,line in enumerate(code):
        text(str(i+1).rjust(2),46,y+33+i*12.3,9,'Courier','#C8B2FF')
        text(line,66,y+33+i*12.3,9.6,'Courier','#FFFFFF')
    y+=55+len(code)*12.3
    label('COST',35,y)
    label('WATCH FOR',308,y)
    y=max(para(l['complexity'].replace('Θ','Theta'),35,y+16,248,10.2,13),
          para(l['pitfalls'],308,y+16,250,10.2,13))+13
    label('CHECK YOURSELF',35,y)
    q=l['questions'][0]
    y=para(q['prompt'],35,y+17,520)
    y=para('Answer   '+q['answer']+'     /     '+q['rationale'],35,y+3,520,10)
    assert y<802, (l['slug'],y)
    rect(35,804,525,1,'#D2C8B6')
    text('Jatin Kukreja    /    @decodewith.jatin',35,822,9,'Helvetica-Bold')
    text('#/notes/'+l['slug'],404,822,9,'Courier',violet)
    pdf.save()
