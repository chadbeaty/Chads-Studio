# Labels and screens used as textures, drawn with PIL. Every brand here is made up.
# Run from this folder: python prep.py <folder holding @fontsource-variable>
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageDraw, ImageFont
import os, random, math, sys
F=sys.argv[1].rstrip('/')+'/'; os.makedirs('tex',exist_ok=True)
def inst(src,out,**ax):
    f=TTFont(src); f.flavor=None; instancer.instantiateVariableFont(f,ax,inplace=True); f.save(out)
inst(F+'bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2','tex/b.ttf',wght=800,wdth=75,opsz=96)
inst(F+'commissioner/files/commissioner-latin-wght-normal.woff2','tex/c.ttf',wght=500)
inst(F+'commissioner/files/commissioner-latin-wght-normal.woff2','tex/cb.ttf',wght=700)
B=lambda s:ImageFont.truetype('tex/b.ttf',s); C=lambda s:ImageFont.truetype('tex/c.ttf',s); CB=lambda s:ImageFont.truetype('tex/cb.ttf',s)
ink='#17191D'; coral='#FF6848'; lime='#B8E986'; sky='#DDE4ED'; paper='#F6F4EF'
# face oil label
im=Image.new('RGB',(1200,900),paper); d=ImageDraw.Draw(im)
d.text((90,60),'face',font=B(330),fill=ink); d.text((90,330),'oil',font=B(330),fill=ink)
d.ellipse((800,120,1080,400),fill=coral); d.text((95,735),'six plants, nothing else   30 ml',font=C(58),fill=ink); im.save('tex/oil.png')
# soda can wrap (full turn), big type twice
im=Image.new('RGB',(3000,1700),lime); d=ImageDraw.Draw(im)
for k in (0,1500):
    d.text((k+150,120),'lemon',font=B(560),fill=ink); d.text((k+150,560),'soda',font=B(560),fill=ink)
    for i in range(7): d.rectangle((k+165+i*150,1230,k+165+i*150+74,1420),fill=coral if i<2 else ink)
    d.text((k+160,1480),'three ingredients   12 fl oz',font=CB(84),fill=ink)
im.save('tex/can.png')
# thermostat face
im=Image.new('RGB',(1000,1000),'#0c0e12'); d=ImageDraw.Draw(im)
for i in range(60):
    a=math.radians(135+270*i/59); r0,r1=400,452
    c=coral if i>34 else '#3a4250'
    d.line((500+r0*math.cos(a),500+r0*math.sin(a),500+r1*math.cos(a),500+r1*math.sin(a)),fill=c,width=9)
d.text((500,480),'91',font=B(430),fill='#FFF3EE',anchor='mm'); d.text((500,735),'inside',font=CB(70),fill='#c8d0da',anchor='mm'); im.save('tex/thermo.png')
# phone screen
im=Image.new('RGB',(900,1900),paper); d=ImageDraw.Draw(im)
d.rectangle((0,0,900,800),fill=coral); d.text((70,150),'Receipts',font=CB(62),fill=ink); d.text((65,230),'0 left',font=B(330),fill=ink); d.text((70,640),'to sort this month',font=C(62),fill=ink)
y=880
for n,a in (('Lumber','$412.80'),('Gas','$58.14'),('Lunch, crew of 4','$61.20'),('Blade set','$39.99'),('Parking','$12.00')):
    d.rounded_rectangle((70,y+18,150,y+98),18,fill=lime); d.line((90,y+58,106,y+76,132,y+40),fill=ink,width=11,joint='curve')
    d.text((185,y+18),n,font=CB(60),fill=ink); d.text((830,y+18),a,font=C(60),fill=ink,anchor='ra'); y+=160
d.rounded_rectangle((70,1700,830,1830),30,fill=ink); d.text((450,1765),'Send to my bookkeeper',font=CB(56),fill=paper,anchor='mm'); im.save('tex/phone.png')
# receipts
random.seed(4)
for k in range(3):
    im=Image.new('RGB',(500,1300),'#fbfaf7'); d=ImageDraw.Draw(im); d.text((250,80),['Hardware','Fuel stop','Diner'][k],font=CB(58),fill='#333',anchor='mm')
    for i in range(14):
        y=180+i*62; d.text((40,y),random.choice(['2x4 stud','Screws','Unleaded','Coffee','Tape','Eggs','Caulk','Gloves']),font=C(36),fill='#555'); d.text((460,y),'%.2f'%random.uniform(2,60),font=C(36),fill='#555',anchor='ra')
    d.text((40,1120),'Total',font=CB(60),fill='#222'); d.text((460,1120),'%.2f'%random.uniform(40,300),font=CB(60),fill='#222',anchor='ra'); im.save(f'tex/rec{k}.png')
# takeout bag print, key tag
im=Image.new('RGB',(1000,1300),'#c79a67'); d=ImageDraw.Draw(im); d.text((90,360),'hot',font=B(420),fill=ink); d.text((90,690),'food',font=B(420),fill=ink); im.save('tex/bag.png')
im=Image.new('RGB',(700,1000),coral); d=ImageDraw.Draw(im); d.text((70,330),'No.',font=B(190),fill=ink); d.text((60,500),'14',font=B(440),fill=ink); im.save('tex/tag.png')

im=Image.new('RGB',(1000,1040),'#FBFAF6'); d=ImageDraw.Draw(im); d.rectangle((0,0,1000,150),fill=coral); d.text((70,42),'Your next visit',font=CB(66),fill=ink)
d.text((64,250),'Tue',font=B(390),fill=ink); d.text((64,590),'10:40',font=B(390),fill=ink); im.save('tex/card.png')
