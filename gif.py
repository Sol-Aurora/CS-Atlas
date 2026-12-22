from PIL import Image, ImageDraw, ImageFont
import json, subprocess

data = json.loads(subprocess.check_output(['node','-e', """
const {search,terrain}=require('./search')
const a=terrain(45,216)
a[145]=a[70]=1
console.log(JSON.stringify([a,...[false,true].map(m=>search(a,18,145,70,m))]))
"""]))
grid, *runs = data
frames = []
font = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 19)
small = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 14)
for step in range(0,151,3):
    img = Image.new('RGB',(960,456),'#f5f6fa')
    d = ImageDraw.Draw(img)
    d.text((24,12),'CS Atlas    /    Shortest paths                                      Seed 045     ·     Step %03d' % min(step,149),'#19233b',font)
    for k,r in enumerate(runs):
        x = 14+k*474
        ink,light,mid = ('#007b70','#c0eee5','#53cdbb') if k else ('#5149d3','#dcdcff','#a69efc')
        d.rounded_rectangle((x,54,x+458,440),14,'white')
        d.text((x+14,64), 'A*    g + h' if k else 'Dijkstra    g',ink,font)
        f = r['frames']
        n = min(step,len(f)-1)
        done = n==len(f)-1
        seen = {a['node'] for a in f[1:n+1]}
        for j,v in enumerate(grid):
            u,y = x+14+j%18*24,104+j//18*24
            pin = {145:'S',70:'G'}.get(j)
            color = ink if pin else '#ffcf73' if done and j in r['path'] else light if j in seen else mid if j in f[n]['open'] else {1:'#edf0f6',0:'#35405a',5:'#ffdfaa'}[v]
            d.rounded_rectangle((u,y,u+21,y+21),4,color)
            d.text((u+11,y+10),pin or ('5' if v==5 else ''),'white' if pin else '#573b17',small,anchor='mm')
        d.text((x+14,402),f"Expanded   {n}                  Path cost   {r['cost'] if done else '—'}",'#19233b',font)
    frames.append(img.convert('P',palette=Image.Palette.ADAPTIVE,colors=128))
frames[0].save('comparison.gif',save_all=True,append_images=frames[1:],duration=[800]+[100]*(len(frames)-2)+[2600],loop=0)
