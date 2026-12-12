import json, io, pathlib, urllib.request, concurrent.futures
from PIL import Image, ImageOps
root=pathlib.Path(__file__).resolve().parents[1]
src=(root/'assets/js/tool-photos.js').read_text(encoding='utf-8')
catalog=json.loads(src.split('const photos = ',1)[1].split(';\n  const norm',1)[0])
out=root/'assets/images/tools'
out.mkdir(parents=True,exist_ok=True)
Image.MAX_IMAGE_PIXELS=25000000
def download(item):
    code,p=item
    target=out/(code.zfill(2)+'.webp')
    if target.exists(): return code,True,'cached'
    try:
        req=urllib.request.Request(p['url'],headers={'User-Agent':'Mozilla/5.0','Accept':'image/*'})
        with urllib.request.urlopen(req,timeout=18) as response:
            data=response.read(12*1024*1024+1)
        if len(data)>12*1024*1024: raise ValueError('image too large')
        with Image.open(io.BytesIO(data)) as im:
            im=ImageOps.exif_transpose(im).convert('RGBA')
            im.thumbnail((480,480),Image.Resampling.LANCZOS)
            canvas=Image.new('RGB',(480,480),'white')
            canvas.paste(im,((480-im.width)//2,(480-im.height)//2),im)
            canvas.save(target,'WEBP',quality=84)
        return code,True,'downloaded'
    except Exception as e: return code,False,str(e)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    results=list(pool.map(download,catalog.items()))
for code,ok,detail in results: print(code,ok,detail)
print('Cached',sum(ok for _,ok,_ in results),'of',len(results))
