#!/usr/bin/env python3
"""Regenerate static fixtures QR assets. Requires qrcode and reportlab (no runtime dependency)."""
from pathlib import Path
import qrcode
from qrcode.image.svg import SvgPathImage
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, black, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://best5football.co.za/tournament?tab=fixtures'
images = ROOT / 'public/assets/images/qr'
documents = ROOT / 'public/assets/documents'
images.mkdir(parents=True, exist_ok=True)
documents.mkdir(parents=True, exist_ok=True)
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=24, border=4)
qr.add_data(URL)
qr.make(fit=True)
qr.make_image(fill_color='black', back_color='white').save(images / 'best5-fixtures-qr.png')
qr.make_image(image_factory=SvgPathImage).save(images / 'best5-fixtures-qr.svg')

pdf = canvas.Canvas(str(documents / 'best5-fixtures-qr.pdf'), pagesize=A4)
pdf.setTitle('BEST5 — Scan for fixtures')
pdf.setAuthor('BEST5 Football Exhibition')
w, h = A4
green, lime = HexColor('#0d1d14'), HexColor('#c8ff4b')
pdf.setFillColor(white); pdf.rect(0, 0, w, h, fill=1, stroke=0)
pdf.setFillColor(lime); pdf.rect(20*mm, h-20*mm, w-40*mm, 3*mm, fill=1, stroke=0)
logo = ROOT / 'public/assets/images/logo/smt_logo.png'
pdf.drawImage(ImageReader(logo), (w-29*mm)/2, h-62*mm, width=29*mm, height=29*mm, preserveAspectRatio=True, anchor='c', mask='auto')
pdf.setFillColor(green); pdf.setFont('Helvetica-Bold', 29)
pdf.drawCentredString(w/2, h-80*mm, 'MATCHDAY FIXTURES')
pdf.setFont('Helvetica', 13)
pdf.drawCentredString(w/2, h-91*mm, 'Scan for fixtures, kick-off times and results.')
# Draw the QR as vector squares, including the mandatory white quiet zone.
matrix = qr.get_matrix()
size = 120*mm
cell = size/len(matrix)
x, y = (w-size)/2, h-225*mm
pdf.setFillColor(black)
for row, cells in enumerate(matrix):
    for col, value in enumerate(cells):
        if value: pdf.rect(x+col*cell, y+(len(matrix)-row-1)*cell, cell, cell, fill=1, stroke=0)
pdf.linkURL(URL, (x,y,x+size,y+size), relative=0)
pdf.setFillColor(green); pdf.setFont('Helvetica-Bold', 17)
pdf.drawCentredString(w/2, h-236*mm, 'SCAN TO VIEW FIXTURES')
pdf.setFont('Helvetica', 10)
pdf.drawCentredString(w/2, h-247*mm, 'Open your phone camera and point it at the QR code.')
pdf.setFont('Helvetica-Bold', 14)
pdf.drawCentredString(w/2, h-265*mm, 'best5football.co.za')
pdf.setFont('Helvetica', 8)
pdf.drawCentredString(w/2, h-273*mm, URL)
pdf.linkURL(URL, (20*mm,h-277*mm,w-20*mm,h-257*mm), relative=0)
pdf.showPage(); pdf.save()
print(f'Created PNG, SVG and A4 PDF for {URL}')
