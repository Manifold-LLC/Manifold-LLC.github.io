# Manifold lockup

The official horizontal lockup (wave symbol and MANIFOLD), with the word turned into outlines so it draws the same everywhere without the Audiowide font installed.

| File | What it is |
|---|---|
| `manifold-lockup-navy.svg` | The lockup in letter navy `#142133`, for light backgrounds. |
| `manifold-lockup-white.svg` | The same in white, for dark backgrounds. |
| `header-snippet.html` | The two inline SVGs (symbol, then word) used in the site header on `index.html` and `404.html`. |

Each SVG is 100 units tall. The symbol is the path with `id="symbol"`; each letter is its own path (`letter-1` to `letter-8`, with `data-letter`), so a letter can be recoloured or animated on its own. Change the `fill` on the `<g>` for another colour.

## Rebuilding

`scripts/lockup.py` draws all three files from the master lockup in the brand folder (`Manifold_Symbol_Horizontal_Lockup_Master.svg`) and the Audiowide font, which is not kept in this repository:

```bash
pip install fonttools uharfbuzz
npm pack @fontsource/audiowide && tar xzf fontsource-audiowide-*.tgz
python3 scripts/lockup.py path/to/Manifold_Symbol_Horizontal_Lockup_Master.svg package/files/audiowide-latin-400-normal.woff
```

If the snippet changes, paste it into the `.brand.lockup` link in `index.html` and `404.html`. The script prints the gap between symbol and word; it is the `margin-left` on `.lk-word` in `assets/css/site.css`.

## Header animation

The animation in the header is CSS only (`assets/css/site.css`, under "Header lockup"). It plays once on page load: the symbol sweeps in from the left, the letters fade in one at a time from light grey to navy, then a steel-blue light (`#466081`) passes along the word. It ends on the still lockup. Visitors who ask for reduced motion see the still lockup straight away.
