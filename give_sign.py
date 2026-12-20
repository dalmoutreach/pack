"""Printable US Letter "Scan to give" sign for A Pack to Recovery.

Called by build_site.py, which passes the giving details from its CONFIG block,
so the sign and the website always show the same codes.
"""
from pathlib import Path
import io
import qrcode
from qrcode.constants import ERROR_CORRECT_Q
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

NAVY, BLUE, BAR, INK, MUTED, PALE = (HexColor(c) for c in
                                     ('#0f3a51', '#2eaef3', '#1f74a2', '#242323', '#545454', '#e8f5fc'))
W, H = letter


def _qr_image(data, color='#0f3a51'):
    q = qrcode.QRCode(error_correction=ERROR_CORRECT_Q, box_size=14, border=2)
    q.add_data(data)
    q.make(fit=True)
    buf = io.BytesIO()
    q.make_image(fill_color=color, back_color='white').save(buf, 'PNG')
    buf.seek(0)
    return ImageReader(buf)


def make(out, root, give_url, site_give_url, goal, memo, church, addr, phone, email, extras=()):
    """extras: (label, qr_target_or_'', text) for PayPal / Cash App / Zelle once configured."""
    root = Path(root)
    for name, file in [('Anton', 'Anton-Regular.ttf'), ('Pop', 'Poppins-Regular.ttf'),
                       ('PopSB', 'Poppins-SemiBold.ttf'), ('Play', 'PlayfairDisplay-Italic.ttf')]:
        pdfmetrics.registerFont(TTFont(name, str(root / 'fonts' / file)))
    c = Canvas(str(out), pagesize=letter)
    c.setTitle('Scan to give | A Pack to Recovery')
    c.setAuthor(church)

    def text(x, y, s, font='Pop', size=11, color=INK, align='center'):
        c.setFont(font, size)
        c.setFillColor(color)
        {'left': c.drawString, 'center': c.drawCentredString, 'right': c.drawRightString}[align](x, y, s)

    def wrap(x, y, s, width, font='Pop', size=11, color=MUTED, lead=None):
        lead = lead or size * 1.35
        for line in simpleSplit(s, font, size, width):
            text(x, y, line, font, size, color)
            y -= lead
        return y

    # Header band (DALM blue bar) with the oval logo
    c.setFillColor(BAR)
    c.rect(0, H - 150, W, 150, stroke=0, fill=1)
    c.setFillColor(NAVY)
    c.rect(0, H - 156, W, 6, stroke=0, fill=1)
    lw = 150
    c.setFillColor(white)
    c.ellipse(W / 2 - lw / 2, H - 75 - lw * .31, W / 2 + lw / 2, H - 75 + lw * .31, stroke=0, fill=1)
    c.drawImage(str(root / 'assets/dalm-logo.png'), W / 2 - 58, H - 75 - 40, width=116, height=80,
                preserveAspectRatio=True, mask='auto')

    y = H - 215
    text(W / 2, y, 'A PACK TO RECOVERY', 'Anton', 40, NAVY)
    y -= 34
    text(W / 2, y, 'Scan to give', 'Play', 28, BAR)
    y -= 26
    y = wrap(W / 2, y, f'Every gift helps fill {goal} backpacks for neighbors experiencing homelessness '
                       'in Hartford County, Connecticut.', 430, size=12)

    # Main QR
    size = 250
    qy = y - size - 18
    c.setFillColor(PALE)
    c.roundRect(W / 2 - size / 2 - 18, qy - 18, size + 36, size + 36, 18, stroke=0, fill=1)
    c.drawImage(_qr_image(give_url), W / 2 - size / 2, qy, width=size, height=size)
    y = qy - 40
    text(W / 2, y, 'Point your phone camera at the code, then tap the link.', 'PopSB', 12, NAVY)
    y -= 18
    text(W / 2, y, give_url, 'Pop', 9.5, MUTED)
    y -= 16
    text(W / 2, y, f'More ways to give: {site_give_url}', 'Pop', 9.5, MUTED)

    # Optional extra methods (only those the church has confirmed)
    if extras:
        y -= 30
        n = len(extras)
        colw = (W - 120) / n
        for i, (label, target, note) in enumerate(extras):
            cx = 60 + colw * i + colw / 2
            text(cx, y, label.upper(), 'Anton', 16, NAVY)
            yy = y - 12
            if target:
                c.drawImage(_qr_image(target), cx - 45, yy - 90, width=90, height=90)
                yy -= 104
            wrap(cx, yy, note, colw - 16, size=9)
        y -= 150

    # Footer: other ways + contact
    c.setFillColor(NAVY)
    c.rect(0, 0, W, 112, stroke=0, fill=1)
    text(W / 2, 84, f'By check: payable to {church}, memo "{memo}"', 'PopSB', 11, white)
    text(W / 2, 66, f'Mail or bring it to {addr}', 'Pop', 10.5, white)
    text(W / 2, 40, f'Questions? {phone}  ·  {email}', 'Pop', 10.5, HexColor('#93d4f7'))
    text(W / 2, 22, f'Use only codes printed by the church. Check that the payment screen shows {church}.',
         'Pop', 8.5, HexColor('#b7e3fb'))
    c.showPage()
    c.save()
