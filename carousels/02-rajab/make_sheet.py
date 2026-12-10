"""contact_sheet.png (RTL order) + carousel.pdf from slide_XX.png"""
from PIL import Image, ImageDraw
import glob
ims = [Image.open(f).convert('RGB') for f in sorted(glob.glob('slide_*.png'))]
w, h, cols, pad = 360, 450, 3, 30
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols + 1) * pad, rows * h + (rows + 1) * pad + 20), '#E9E4D8')
d = ImageDraw.Draw(sheet)
for i, im in enumerate(ims):
    r, c = divmod(i, cols)
    x, y = pad + (cols - 1 - c) * (w + pad), pad + r * (h + pad)
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    d.rectangle([x - 1, y - 1, x + w, y + h], outline='#C9BFA8')
sheet.save('contact_sheet.png')
ims[0].save('carousel.pdf', save_all=True, append_images=ims[1:], resolution=144)
print('sheet', sheet.size, 'pdf pages', len(ims))
