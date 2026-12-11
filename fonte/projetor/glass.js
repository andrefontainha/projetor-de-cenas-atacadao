// ---------- Visual "liquid glass" in the line of the recent Babel-Azza decks ----------
// Bricolage Grotesque titles + Manrope text (Babel), Space Mono for the small technical labels (AND ID),
// dark ink gradient 030303 → 101012 → accent, corner marks and a meta footer like the deck frame.
// Only looks: same layout, same buttons, same behaviour. Own palette ("Aurora"): iris violet + aqua over a deep
// ink (dark) or a cool mist (light), frosted panels with a light edge. Remove this file from montar.sh to go back.
{
  const fl = document.createElement('link'); fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Instrument+Serif:ital@1&display=swap';
  document.head.appendChild(fl);
  document.documentElement.dataset.glass = '1';
  const st = document.createElement('style');
  st.textContent = `
:root[data-glass] {
  --iris: #7C6CFF; --aqua: #2EC5CC; --coral: #FF7A6B;
  --bg: #E9ECF3; --stage: #DDE2EC; --fg: #12141C; --muted: #5B6072; --line: rgba(18,20,28,0.12); --chip: rgba(255,255,255,0.55);
  --glass: rgba(255,255,255,0.68); --glass-2: rgba(255,255,255,0.82); --edge: rgba(255,255,255,0.85); --edge-2: rgba(18,20,28,0.08);
  --shadow: 0 10px 30px -12px rgba(30,34,60,0.25), 0 1px 0 rgba(255,255,255,0.7) inset;
  --display: 'Bricolage Grotesque', system-ui, sans-serif; --body: 'Manrope', system-ui, sans-serif; --mono: 'Space Mono', ui-monospace, monospace;
  --accent: var(--iris);
}
:root[data-glass][data-theme="dark"] {
  --bg: #090B12; --stage: #10131C; --fg: #EEF0F7; --muted: #9AA0B4; --line: rgba(255,255,255,0.10); --chip: rgba(255,255,255,0.06);
  --glass: rgba(22,25,36,0.72); --glass-2: rgba(255,255,255,0.10); --edge: rgba(255,255,255,0.16); --edge-2: rgba(0,0,0,0.4);
  --shadow: 0 18px 40px -18px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.08) inset;
}
/* aurora behind the glass */
:root[data-glass] body {
  font-family: var(--body); letter-spacing: -0.005em;
  background:
    radial-gradient(60vmax 50vmax at 8% -10%, color-mix(in srgb, var(--iris) 30%, transparent), transparent 60%),
    radial-gradient(50vmax 40vmax at 100% 20%, color-mix(in srgb, var(--aqua) 24%, transparent), transparent 60%),
    radial-gradient(40vmax 40vmax at 60% 110%, color-mix(in srgb, var(--coral) 14%, transparent), transparent 60%),
    var(--bg);
  background-attachment: fixed;
}
:root[data-glass][data-theme="dark"] body {
  background:
    radial-gradient(55vmax 45vmax at 0% 0%, color-mix(in srgb, var(--iris) 22%, transparent), transparent 62%),
    radial-gradient(45vmax 40vmax at 100% 100%, color-mix(in srgb, var(--aqua) 14%, transparent), transparent 60%),
    linear-gradient(160deg, #030303 0%, #101012 55%, color-mix(in srgb, var(--iris) 18%, #101012) 100%);
  background-attachment: fixed;
}
/* deck frame on the stage: corner marks + meta footer (Space Mono, "·" separators) */
:root[data-glass] .stage .canto { position: absolute; width: 16px; height: 16px; border: 0 solid color-mix(in srgb, var(--fg) 55%, transparent); pointer-events: none; z-index: 5; }
:root[data-glass] .stage .canto.tl { top: 10px; left: 10px; border-top-width: 1.5px; border-left-width: 1.5px; }
:root[data-glass] .stage .canto.tr { top: 10px; right: 10px; border-top-width: 1.5px; border-right-width: 1.5px; }
:root[data-glass] .stage .canto.bl { bottom: 10px; left: 10px; border-bottom-width: 1.5px; border-left-width: 1.5px; }
:root[data-glass] .stage .canto.br { bottom: 10px; right: 10px; border-bottom-width: 1.5px; border-right-width: 1.5px; }
:root[data-glass] .stage .meta { position: absolute; left: 34px; right: 34px; bottom: 9px; display: flex; gap: 18px; pointer-events: none; z-index: 5;
  font: 400 0.6rem/1.2 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: color-mix(in srgb, var(--fg) 60%, transparent); white-space: nowrap; overflow: hidden; }
:root[data-glass] .stage .meta b { font-weight: 700; color: var(--fg); margin-right: 6px; }
:root[data-glass] .controls > .secao .num { font-family: var(--mono); color: var(--iris); margin-right: 8px; }
:root[data-glass] h1 { font-family: var(--display); font-weight: 700; letter-spacing: -0.04em; font-size: 1.5rem; }
:root[data-glass] h1.marca { display: flex; flex-direction: column; gap: 2px; font-size: 1.6rem; line-height: 1; }
:root[data-glass] h1.marca > i { display: contents; }
:root[data-glass] h1.marca i { font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400; letter-spacing: 0; color: var(--iris); }
:root[data-glass] h1.marca .cena-desc { font: 400 0.66rem/1.3 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin-top: 4px; }
:root[data-glass] h1.marca .cena-desc .tag { color: var(--fg) !important; font-weight: 700; }
/* glass surfaces */
:root[data-glass] .stage, :root[data-glass] .controls .bar, :root[data-glass] .thumb {
  background: var(--glass) !important; border: 1px solid var(--edge) !important; box-shadow: var(--shadow) !important;
}
:root[data-glass] .stage { border-radius: 22px; background: color-mix(in srgb, var(--stage) 70%, transparent) !important; }
:root[data-glass] .controls .bar { border-radius: 18px; --accent: var(--iris); border-left: 4px solid var(--accent) !important;
  background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 12%, transparent), transparent 55%), var(--glass) !important; }
:root[data-glass] .controls .bar[aria-label="Cenas prontas"] { --accent: #7C6CFF; }
:root[data-glass] .controls .bar[aria-label="Modelo"] { --accent: #4F8BFF; }
:root[data-glass] .controls .bar[aria-label="Carrinho Prancha - B2B"] { --accent: #FF4D6D; }
:root[data-glass] .controls .bar[aria-label="Carrinho Atacadista - B2C"] { --accent: #14B8A6; }
:root[data-glass] .controls .bar[aria-label="Base 3D"] { --accent: #F59E0B; }
:root[data-glass] .controls .bar[aria-label="Barco de papel"] { --accent: #38BDF8; }
:root[data-glass] .controls .bar.cartctl[aria-label="Loja Atacadão"] { --accent: #22C55E; }
:root[data-glass] .controls .bar.cartctl.perctl { --accent: #D946EF; }
:root[data-glass] .controls .bar.cartctl.perctl.sacctl { --accent: #FB7185; }
:root[data-glass] .controls .bar[aria-label="Mola da prancha"] { --accent: #94A3B8; }
:root[data-glass] .controls .bar[aria-label="Carga"] { --accent: #EAB308; }
:root[data-glass] .controls .bar[aria-label="Personagem"] { --accent: #C026D3; }
:root[data-glass] .controls .bar[aria-label="Composição"] { --accent: #6366F1; }
:root[data-glass] .controls .bar[aria-label="Ângulo"] { --accent: #06B6D4; }
:root[data-glass] .controls .bar[aria-label="Lente"] { --accent: #8B5CF6; }
:root[data-glass] .controls .bar[aria-label="Grid"] { --accent: #F97316; }
:root[data-glass] .controls .bar[aria-label="Ajuste do grid"] { --accent: #FDBA74; }
:root[data-glass] .controls .bar[aria-label="Imagem"] { --accent: #3B82F6; }
:root[data-glass] .controls .bar[aria-label="KV de referência"] { --accent: #E879F9; }
:root[data-glass] .controls .bar[aria-label="HDRI · luz e fundo"] { --accent: #A78BFA; }
:root[data-glass] .controls .bar.especial { --accent: #FFC233; border-style: dashed !important; border-left-style: solid !important; }
:root[data-glass] .controls .bar.cartctl.sel { box-shadow: var(--shadow), 0 0 0 2px var(--accent) inset !important; }
:root[data-glass] .controls .bar .label, :root[data-glass] .controls > .secao, :root[data-glass] .controls .bar .sub {
  font-family: var(--mono) !important; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.7rem !important;
}
:root[data-glass] .controls .bar .label { color: color-mix(in srgb, var(--accent) 80%, #000) !important; font-weight: 700; }
:root[data-glass][data-theme="dark"] .controls .bar .label { color: color-mix(in srgb, var(--accent) 70%, #fff) !important; }
:root[data-glass] .controls > .secao { color: var(--muted); }
/* buttons: glass pills, pressed = iris liquid */
:root[data-glass] button, :root[data-glass] select {
  font-family: var(--body); font-weight: 500; border-radius: 999px !important;
  background: var(--glass-2) !important; color: var(--fg) !important; border: 1px solid var(--edge) !important;
  box-shadow: 0 1px 0 rgba(255,255,255,0.5) inset, 0 4px 12px -8px rgba(0,0,0,0.35);
  transition: background .18s ease, transform .12s ease, box-shadow .18s ease;
}
:root[data-glass][data-theme="dark"] button, :root[data-glass][data-theme="dark"] select { box-shadow: 0 1px 0 rgba(255,255,255,0.08) inset, 0 4px 14px -8px rgba(0,0,0,0.8); }
:root[data-glass] button:hover { background: color-mix(in srgb, var(--accent) 16%, var(--glass-2)) !important; }
:root[data-glass] button:active { transform: scale(0.97); }
:root[data-glass] button[aria-pressed="true"] {
  background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 60%, #fff)) !important;
  color: #fff !important; border-color: rgba(255,255,255,0.35) !important; text-shadow: 0 1px 2px rgba(0,0,0,0.25);
  box-shadow: 0 1px 0 rgba(255,255,255,0.45) inset, 0 8px 20px -8px color-mix(in srgb, var(--accent) 70%, transparent);
}
:root[data-glass] button:disabled { opacity: 0.45; }
:root[data-glass] button:focus-visible, :root[data-glass] select:focus-visible { outline: 2px solid var(--aqua); outline-offset: 2px; }
:root[data-glass] .stage .png-rapido { background: linear-gradient(135deg, var(--iris), var(--aqua)) !important; color: #fff !important; border: 1px solid rgba(255,255,255,0.4) !important; }
/* sliders */
:root[data-glass] input[type="range"] { accent-color: var(--accent); }
:root[data-glass] output { font-family: var(--mono); font-size: 0.72rem; color: var(--muted); }
:root[data-glass] .note { font-family: var(--body); font-size: 0.78rem; color: var(--muted); }
:root[data-glass] .stage .hint { left: 34px !important; top: 12px !important; font-family: var(--body); }
:root[data-glass] .thumb { border-radius: 14px; overflow: hidden; --accent: #D946EF; border: 2px solid color-mix(in srgb, var(--accent) 70%, transparent) !important; }
:root[data-glass] .thumb[data-k="b2b"] { --accent: #FF4D6D; } :root[data-glass] .thumb[data-k="cesta"] { --accent: #14B8A6; }
:root[data-glass] .thumb[data-k="base"] { --accent: #F59E0B; } :root[data-glass] .thumb[data-k="barco"] { --accent: #38BDF8; }
:root[data-glass] .thumb[data-k="loja"] { --accent: #22C55E; }
:root[data-glass] .thumb .name { background: color-mix(in srgb, var(--accent) 75%, #000) !important; color: #fff !important; padding: 2px 6px; border-radius: 6px; }
:root[data-glass] .thumb .name { font-family: var(--mono); font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.04em; }
:root[data-glass] .achou { animation-name: achouGlass !important; }
@keyframes achouGlass { 0%, 100% { box-shadow: var(--shadow); } 40% { box-shadow: var(--shadow), 0 0 0 3px var(--aqua) inset; } }
`;
  document.head.appendChild(st);
  // corner marks + meta footer on the stage
  const stg = document.querySelector('.stage');
  if (stg) {
    for (const c of ['tl', 'tr', 'bl', 'br']) { const e = document.createElement('span'); e.className = 'canto ' + c; e.setAttribute('aria-hidden', 'true'); stg.appendChild(e); }
    const meta = document.createElement('div'); meta.className = 'meta'; meta.setAttribute('aria-hidden', 'true'); stg.appendChild(meta);
    const upd = () => {
      const lente = (typeof LENSES !== 'undefined' && LENSES[state.lente]) ? (LENSES[state.lente].f ? LENSES[state.lente].f + ' mm' : 'Fisheye') : '';
      const nObj = typeof shownKeys === 'function' ? shownKeys().length : 0;
      const tpl = document.getElementById('g-tpl'); const gTxt = grid.on && tpl ? tpl.options[tpl.selectedIndex]?.text.split('·')[0].trim() : 'Livre';
      const h = `<span><b>Câmera</b>${gTxt}</span><span><b>Lente</b>${lente}</span><span><b>Objetos</b>${String(nObj).padStart(2, '0')}</span><span><b>Saída</b>PNG · 3000 px</span>`;
      if (meta.innerHTML !== h) meta.innerHTML = h;
    };
    upd(); setInterval(upd, 1000);
  }
  // panel sections numbered like the deck counters: 01 / Cena …
  document.querySelectorAll('.controls > .secao').forEach((s, i, all) => { if (!s.querySelector('.num')) s.insertAdjacentHTML('afterbegin', `<span class="num">${String(i + 1).padStart(2, '0')} / ${String(all.length).padStart(2, '0')}</span>`); });
}

// the floor colour follows the glass stage colour
if (typeof chaoCor === "function") { setTimeout(chaoCor, 60); }

// performance: at most 1.5 device pixels per CSS pixel on screen (PNG export still renders at 3000 px)
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
if (typeof resize === 'function') resize();
