import sys; from PIL import Image
fs=sys.argv[2:]; n=len(fs); c=min(n,6); w=330; h=int(w*16/9)
o=Image.new('RGB',(c*(w+6),((n+c-1)//c)*(h+6)))
for i,f in enumerate(fs): o.paste(Image.open(f).resize((w,h),Image.LANCZOS),((i%c)*(w+6),(i//c)*(h+6)))
o.save(sys.argv[1],quality=88)
