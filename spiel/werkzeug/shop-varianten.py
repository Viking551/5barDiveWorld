# Schreibt js/daten/shop-varianten.js. Eingabe: JSON aus der Shopify-Admin-Abfrage {handle: Produkt} und der Katalog
import json,sys,glob,re,datetime
A=json.load(open(sys.argv[1]));out={};fehlt=[]
HEX={'schwarz':'1c1c20','black':'1c1c20','navy':'22304c','oxford navy':'22324c','navy blazer':'1b2638','marineblau':'14233c','french navy':'1d2f4e','team royal':'2148c0','true royal':'27408f','royal':'2148c0','weiß':'f7f7f5','weiss':'f7f7f5','white':'f7f7f5','aqua':'0a7a9e','asphalt':'4a4d52','militärgrün':'5a5f3c','carbon grey':'c4c4c4','waldgrün':'24402f','wald':'24402f','forest':'24402f','heather wald':'33453a','charcoal heather':'3b3b40','schwarz heather':'2e2e32','heather mitternachtsmarine':'2a3346','heather minze':'7fd8b4','heather prisma flieder':'e0b0d6','heather tiefes blaugrün':'2c7680','athletisch heather':'b9babd','baby pink':'f0a3b4','pink':'f3bccb','moss green':'5f5f2c','burgundy':'5b1f2c','heather grau':'8b8b90','light avio blue':'8fb0cf','hellgrau':'c9c9c9','light grey':'c9c9c9','pacific':'34506b','holzkohle':'44464a','braun':'6b4a35','soft cream':'ece0c6','kastanienbraun':'5b2230','beere':'b0306a','heather kelly':'2e8b57','ozeanblau':'2b6ea8','heather true royal':'3d5fc0','heather prisma staubblau':'9fb8c8','hellblau':'a9cbe6','heather prisma eisblau':'bfe3e6','mouse grey':'8d8d90'}
rgb=lambda h:[int(h.lstrip('#')[i:i+2],16) for i in(0,2,4)]
GR=['XXS','XS','S','M','L','XL','2XL','3XL','4XL']
for f in sorted(glob.glob('js/katalog/*.js')):
    for l in open(f):
        l=l.strip().rstrip(',')
        if not l.startswith('{"id"'):continue
        c=json.loads(l)
        if not c.get('u'):continue
        n=A.get(c['u'])
        if not n:fehlt.append(c['id']+' '+c['u']);continue
        farbe=lambda s:s.lower() in('farbe','color')
        fa=[o for o in n['options'] if farbe(o['name'])];gr=[o for o in n['options'] if o['name'].lower() in('größe','grösse','size')]
        so=lambda v:(GR.index(v) if v in GR else 99)
        F=fa[0]['values'] if fa else [];G=sorted(gr[0]['values'],key=so) if gr else []
        rest=[o['name'] for o in n['options'] if o not in fa+gr and o['name']!='Title'];assert not rest,(c['id'],rest)
        V=[]
        for v in n['variants']['nodes']:
            q={o['name']:o['value'] for o in v['selectedOptions']}
            V.append([int(v['legacyResourceId']),F.index(q[fa[0]['name']]) if fa else 0,G.index(q[gr[0]['name']]) if gr else 0,float(v['price']),1 if v['availableForSale'] else 0])
        e={'v':V}
        if F:
            e['f']=[x.replace('ß','ss') for x in F]
            if c['s'].get('c') and len(F)>1:
                z=rgb(c['s']['c']);d=[sum((a-b)**2 for a,b in zip(rgb(HEX[x.lower()]),z)) if x.lower() in HEX else 9e9 for x in F];e['d']=d.index(min(d))
                for x in F:
                    if x.lower() not in HEX:print('Farbe ohne Wert',c['id'],x)
        if G:e['g']=[re.sub(r'(\d)\s*Jahre\s*\((\d+)T\)',r'\1 Jahre',x).replace('Jahre',' Jahre').replace('  ',' ') if 'Jahre' in x else x for x in G]
        out[c['id']]=e
        if F and len(F)>1:print(c['id'],c['s'].get('c'),'->',F[e.get('d',0)])
print('FEHLT',fehlt)
open('js/daten/shop-varianten.js','w').write('/* Echte Artikel aus dem Shop 5bar.ch für die Kasse (Daten), Stand '+datetime.date.today().isoformat()+'. v = [Variante, Farbe, Grösse, Preis, lieferbar], d = Farbe wie im Spiel */\nconst VARIANTEN='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
