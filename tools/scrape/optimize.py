import glob, os, json, sys
from PIL import Image
from multiprocessing import Pool
S='./.scrape'
D='/home/user/kohani/docs/img'
def proc(args):
    src, dstbase, widths, q = args
    try:
        im=Image.open(src); im=im.convert('RGB')
        out={'w':im.size[0],'h':im.size[1]}
        for w in widths:
            o=f'{dstbase}-{w}.webp'
            if os.path.exists(o): continue
            r=im if im.size[0]<=w else im.resize((w, round(im.size[1]*w/im.size[0])), Image.LANCZOS)
            r.save(o,'WEBP',quality=q,method=5)
        return (os.path.basename(dstbase), out)
    except Exception as e:
        return (os.path.basename(dstbase), {'err':str(e)})
jobs=[]
for f in glob.glob(S+'/raw/p/*.webp'):
    n=os.path.basename(f)[:-5]; jobs.append((f, f'{D}/p/{n}', [480,960], 72))
for f in glob.glob(S+'/raw/c/*.webp'):
    n=os.path.basename(f)[:-5]; jobs.append((f, f'{D}/c/{n}', [480,800], 74))
for f in glob.glob(S+'/raw/b/*.webp'):
    n=os.path.basename(f)[:-5]; jobs.append((f, f'{D}/b/{n}', [600,1200], 74))
jobs.append((S+'/orig/img/banner.webp', f'{D}/ui/hero', [800,1440,2400], 74))
with Pool(8) as p: res=dict(p.map(proc, jobs))
json.dump(res, open(S+'/data/imgmeta.json','w'))
print(len(res), [k for k,v in res.items() if 'err' in v])
