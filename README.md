# A Pack to Recovery

Outreach website for **Dimension Abundant Life Ministries**: 50 backpacks for neighbors experiencing homelessness in Hartford County, plus a free, searchable directory of local resources.

**Live site:** https://py-piorg.github.io/a-pack-to-recovery/

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home: hero, welcome, quick-link tiles, key numbers, packing list, pathway, progress meter |
| `get-help-now.html` | Crisis lines and "what to do if…" guidance |
| `resources.html` | Directory (~130 listings): search, category and town filters, Open 24/7 / Walk-in toggles, ★ save-to-my-list, print a custom list, tap-to-call, directions |
| `get-involved.html` | Ways to help, full packing list (printable), drive timeline, volunteer guidance |
| `about.html` | Mission, DALM's four purposes, commitments, FAQ |
| `give.html` | Giving: scan-to-give QR codes in DALM's Donate / PayPal / CashApp / Zelle layout, check and in-person giving, share and print |
| `A_Pack_to_Recovery_Handout.pdf` | Two-sided letter handout. Front: flyer with key numbers and a QR code. Back: resource guide |
| `A_Pack_to_Recovery_Give_Sign.pdf` | One-page "Scan to give" sign for bulletin boards and welcome tables |

The look follows dimensionministries.org: navy `#0f3a51`, sky blue `#2eaef3`, a translucent blue header bar with the oval logo, Poppins, condensed Anton headings, italic serif accents, dark-overlay photo tiles, and a dark footer. Logo and photos come from the church's public site.

## Giving and QR codes

Gifts go to Dimension Abundant Life Ministries through the church's own online giving page,
`https://giving.ncsservices.org/App/Giving/ncs-3424`. That is the link behind the **Donate** button on
dimensionministries.org/online-giving. No GoFundMe or other middleman is involved.

QR codes are generated when you build: inline on the pages, `assets/qr-give.png` and the give sign PDF.
No outside QR service is used, so the codes always work.

**PayPal, Cash App and Zelle.** The church site shows these buttons but does not publish the account
details, so they are switched off. To turn one on, get the exact details from the church office, set
`PAYPAL_URL`, `CASHTAG` or `ZELLE` near the top of `build_site.py`, and rebuild. The build refuses
malformed values. Scan each new code with a phone before printing anything.

## Motion

Scroll reveals use [AOS](https://github.com/michalsnik/aos) 2.3.4 (MIT), stored in `vendor/`. `site.js` adds
the reveal attributes at runtime, so if JavaScript is off or fails, every section is still visible.
Other motion: hero photo zoom, staggered hero text, count-up numbers, progress bar fill, header shrink,
scroll progress line, hover lifts, button shine, QR pulse and back-to-top. All of it switches off for
visitors whose device is set to reduce motion.

## Updating

1. **Resources:** edit `resources.tsv`. Each line is `category|name|town|address|phone|website|description|tags`, where tags are `24/7`, `walk-in`, `free` or `call-first`.
2. **Progress meter:** set `PACKED` near the top of `build_site.py`.
3. Rebuild the pages, QR codes and give sign: `pip install qrcode reportlab pillow`, then `python build_site.py`
4. Rebuild the handout: `pip install reportlab qrcode pillow`, then `python make_handout.py https://py-piorg.github.io/a-pack-to-recovery/`. Edit the `NUMS` list in `make_handout.py` to change the front-page numbers.
5. Commit and push. GitHub Pages republishes in about a minute.

**Before printing:** call the numbers on the handout to confirm they still work. Listings were gathered in November 2026 from provider sites and public directories, and programs change often.

Print the handout double-sided, flipped on the long edge, at Actual Size.

Fonts in `fonts/` are from Google Fonts and licensed under the SIL Open Font License.
