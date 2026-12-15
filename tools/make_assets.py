#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): laboratório de
bancada com tubos etiquetados por tipo de caso; o GIF enche os tubos."""
from PIL import Image, ImageDraw, ImageFont
import os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 820, 460


def fonte(tam, negrito=False):
    nomes = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if negrito
             else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for n in nomes:
        if os.path.exists(n):
            return ImageFont.truetype(n, tam)
    return ImageFont.load_default()


TUBOS = [("feliz", 3, (46, 125, 91)), ("limite", 15, (37, 99, 235)),
         ("vazio", 1, (217, 119, 6)), ("erro", 2, (179, 38, 30))]


def cena(quadro=11):
    img = Image.new("RGB", (W, H), (16, 24, 31))
    d = ImageDraw.Draw(img)
    d.text((410, 44), "ARA 704 · Gerador de Testes", font=fonte(30, True),
           fill=(232, 240, 242), anchor="mm")
    d.text((410, 78), "3 funções do comportamento real → 21 casos etiquetados",
           font=fonte(16), fill=(159, 182, 195), anchor="mm")
    # prateleira
    d.rectangle([60, 356, 760, 372], fill=(58, 44, 30))
    for i, (tipo, n, cor) in enumerate(TUBOS):
        cx = 165 + i * 165
        altura_max = 30 + round(n / 15 * 170)
        altura = round(altura_max * min(quadro + 1, 11) / 11)
        # vidro do tubo
        d.rounded_rectangle([cx - 42, 130, cx + 42, 356], radius=40,
                            outline=(185, 210, 222), width=4)
        if altura > 0:
            d.rounded_rectangle([cx - 36, 350 - altura, cx + 36, 350], radius=34, fill=cor)
            # bolhas sobem com o quadro
            for b in range(4):
                by = 350 - ((quadro * 17 + b * 41 + i * 23) % max(altura, 1))
                d.ellipse([cx - 14 + b * 9, by, cx - 8 + b * 9, by + 6], fill=(232, 240, 242))
        d.rectangle([cx - 46, 196, cx + 46, 224], fill=(243, 233, 200))
        d.text((cx, 210), tipo, font=fonte(16, True), fill=(51, 51, 51), anchor="mm")
        d.text((cx, 108), str(n), font=fonte(26, True), fill=(232, 240, 242), anchor="mm")
    d.text((410, 412), "feliz · limite · vazio · erro — bancada local em 127.0.0.1:7040",
           font=fonte(15), fill=(159, 182, 195), anchor="mm")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena().save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(q) for q in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=200, loop=0)
    print("print.png e demo.gif gerados")


if __name__ == "__main__":
    main()
