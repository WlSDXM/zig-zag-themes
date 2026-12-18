// ==UserScript==
// @name         zig~zag themes
// @namespace    earth.gfx
// @version      1.0.0
// @description  Re-colour zig~zag: preset themes (Terminal, Y2K chrome, Vaporwave, Frost…), your own colours and fonts, see-through and frosted glass panels, scanlines and glow. Save themes and share them as a file or code.
// @match        https://www.zig-zag.fm/*
// @match        https://zig-zag.fm/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

/*
  Open the theme editor: the palette button at the top right (next to notifications), or Ctrl+Alt+T (Mac: Ctrl+Option+T).
  Themes change zig~zag's own colour settings, so everything on the page follows along.
*/

(() => {
  'use strict';
  if (window.__zzThemes) return; window.__zzThemes = true;
  const GM_VER = '1.0.0';

  // ---------------------------------------------------------------- themes
  const BASE = { bg: '#0a0909', bg2: '#0f0e0e', raised: '#1c1b1b', input: '#1f1f1e', text: '#d5d3d3', text2: '#bcbfc4',
    accent: '#ffc864', found: '#4dff91', hue: 0, tint: 0, font: 'default', display: 'default', radius: 1, glass: false, scan: false, glow: false, glowAmt: 5, glowColor: '', alpha: 1, frost: 14, gtint: .45 };
  const PRESETS = {
    'zig~zag (off)': null,
    'Terminal': { bg: '#020502', bg2: '#050a05', raised: '#0b140b', input: '#0e1a0e', text: '#7dffa0', text2: '#4fbf6c', accent: '#39ff88', found: '#b6ff3a', hue: 145, tint: .5, font: 'terminal', display: 'terminal', radius: 0, glass: false, scan: true, glow: true },
    'Y2K chrome': { bg: '#0b0e14', bg2: '#111621', raised: '#1b2230', input: '#222b3b', text: '#e6edf7', text2: '#9fb0c8', accent: '#59b8ff', found: '#9dfcff', hue: 245, tint: .45, font: 'trebuchet', display: 'tahoma', radius: 10, glass: true, scan: false, glow: false },
    'Vaporwave': { bg: '#0d0618', bg2: '#140a24', raised: '#22113a', input: '#2a1646', text: '#ffd6f6', text2: '#c9a2ff', accent: '#ff71ce', found: '#01cdfe', hue: 305, tint: .9, font: 'default', display: 'georgia', radius: 4, glass: true, scan: true, glow: true },
    'Midnight': { bg: '#05080f', bg2: '#080c16', raised: '#101828', input: '#142036', text: '#d6e4ff', text2: '#8ea6cc', accent: '#8cc8ff', found: '#7dffd4', hue: 255, tint: .6, font: 'default', display: 'default', radius: 6, glass: false, scan: false, glow: false },
    'Coffee': { bg: '#0e0a07', bg2: '#140e0a', raised: '#22180f', input: '#2a1e14', text: '#f0e2cf', text2: '#c4a98a', accent: '#e0a060', found: '#b8d86a', hue: 60, tint: .5, font: 'georgia', display: 'georgia', radius: 3, glass: false, scan: false, glow: false },
    'Rose': { bg: '#0f0709', bg2: '#160a0e', raised: '#261219', input: '#2e1720', text: '#ffe3ea', text2: '#d9a5b4', accent: '#ff8fab', found: '#ffd27a', hue: 10, tint: .6, font: 'default', display: 'default', radius: 8, glass: false, scan: false, glow: false },
    'EARTH★': { bg: '#06080a', bg2: '#0a0d10', raised: '#12171c', input: '#161d23', text: '#dfe8e4', text2: '#93a6a0', accent: '#9dffa0', found: '#7dd3ff', hue: 165, tint: .35, font: 'mono', display: 'mono', radius: 10, glass: true, scan: false, glow: false },
    'Frost': { bg: '#0b1118', bg2: '#101820', raised: '#1a2430', input: '#223040', text: '#eef6ff', text2: '#a9bccc', accent: '#bfe6ff', found: '#9ff7e0', hue: 210, tint: 0, font: 'default', display: 'default', radius: 12, glass: true, scan: false, glow: false, alpha: .5 },
    'Win95 night': { bg: '#000000', bg2: '#0a0a14', raised: '#1d1d2b', input: '#262636', text: '#e8e8e8', text2: '#a8a8b8', accent: '#00c0c0', found: '#c0c000', hue: 275, tint: .2, font: 'tahoma', display: 'tahoma', radius: 0, glass: false, scan: false, glow: false },
  };
  const FONTS = {
    default: { label: 'zig~zag default', css: '' },
    mono: { label: 'Mono', css: 'ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace' },
    terminal: { label: 'Terminal (VT323)', css: '"VT323", ui-monospace, Consolas, monospace', g: 'VT323' },
    pixel: { label: 'Pixel (Silkscreen)', css: '"Silkscreen", ui-monospace, monospace', g: 'Silkscreen' },
    arcade: { label: 'Arcade (Press Start 2P)', css: '"Press Start 2P", ui-monospace, monospace', g: 'Press+Start+2P' },
    tahoma: { label: 'Tahoma', css: 'Tahoma, Verdana, sans-serif' },
    trebuchet: { label: 'Trebuchet', css: '"Trebuchet MS", "Lucida Grande", sans-serif' },
    verdana: { label: 'Verdana', css: 'Verdana, Geneva, sans-serif' },
    georgia: { label: 'Georgia (serif)', css: 'Georgia, "Times New Roman", serif' },
    courier: { label: 'Courier', css: '"Courier New", Courier, monospace' },
  };

  const KEY = 'zzThemesV1';
  const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } })();
  store.active = store.active || 'zig~zag (off)';
  store.custom = Object.assign({}, BASE, store.custom || {});
  store.saved = store.saved || {};
  store.button = store.button !== false;
  store.fonts = store.fonts || {};             // your own fonts: { key: { label, css, g? (Google name), file? (data: URL) } }
  const allFonts = () => Object.assign({}, FONTS, store.fonts);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) {} };
  const current = () => store.active === 'custom' ? store.custom : store.saved[store.active] || PRESETS[store.active] || null;

  // ---------------------------------------------------------------- colour helpers
  const hex = h => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  // zig~zag's grey scale (its own lightness steps), tinted towards the theme's hue
  const GREY = { 50: 98.5, 100: 97, 200: 92.2, 300: 87, 400: 70.8, 500: 55.6, 600: 43.9, 700: 37.1, 800: 26.9, 900: 20.5, 950: 14.5 };

  // ---------------------------------------------------------------- applying a theme
  const styleEl = document.createElement('style'); styleEl.id = 'zz-theme';
  const fontLink = document.createElement('link'); fontLink.rel = 'stylesheet';
  const attach = () => {
    const h = document.head || document.documentElement;
    if (h && !styleEl.isConnected) h.append(styleEl);
  };

  const apply = () => {
    const t = current();
    attach(); setTimeout(() => { try { tagGlass(); } catch (_) {} }, 0);
    if (!t) { styleEl.textContent = ''; fontLink.remove(); return; }
    const F = allFonts();
    const f = F[t.font] || FONTS.default, d = F[t.display] || FONTS.default;
    const gfonts = [...new Set([f.g, d.g].filter(Boolean))];
    const faces = [f, d].filter(x => x.file).map(x => `@font-face { font-family: "${x.family}"; src: url(${x.file}); font-display: swap; }`).join('\n');
    if (gfonts.length) {
      fontLink.href = 'https://fonts.googleapis.com/css2?' + gfonts.map(n => 'family=' + n).join('&') + '&display=swap';
      if (!fontLink.isConnected && document.head) document.head.append(fontLink);
    } else fontLink.remove();
    const greys = Object.entries(GREY).map(([k, L]) => {
      const c = (t.tint || 0) * (k <= 300 ? .025 : .06);
      return `--color-neutral-${k}: oklch(${L}% ${c.toFixed(3)} ${t.hue || 0}) !important; --color-zinc-${k}: oklch(${L}% ${c.toFixed(3)} ${t.hue || 0}) !important;`;
    }).join('\n    ');
    const r = Math.max(0, +t.radius || 0);
    const A = Math.max(.2, Math.min(1, t.alpha == null ? 1 : +t.alpha));                // panel opacity: 1 = solid
    const sol = h => A < 1 ? rgba(h, A) : h;
    const FR = Math.max(0, Math.min(40, t.frost == null ? 14 : +t.frost));           // glass: how blurry
    const GT = Math.max(0, Math.min(1, t.gtint == null ? .45 : +t.gtint));          // glass: how much colour it carries
    styleEl.textContent = faces + `
  :root, html, body {
    --color-primary: ${t.text} !important;
    --color-secondary-text: ${t.text2} !important;
    --color-dark-background: ${sol(t.bg)} !important;
    --color-light-background: ${sol(t.bg2)} !important;
    --color-raised-background: ${sol(t.raised)} !important;
    --color-surface-titlebar: ${sol(t.bg)} !important;
    --color-surface-input: ${sol(t.input)} !important;
    --color-hover: ${t.input} !important;
    --color-context-menu: ${sol(t.bg)} !important;
    --color-widget-popover-dark: ${sol(t.bg2)} !important;
    --color-widget-surface-dark: ${sol(t.raised)} !important;
    --color-section-card: ${rgba(t.input, .5)} !important;
    --color-section-card-solid: ${sol(t.bg2)} !important;
    --color-section-card-over-canvas: ${rgba(t.bg2, .85 * A)} !important;
    --color-surface-chrome-from: ${rgba(t.raised, .97 * A)} !important;
    --color-surface-chrome-to: ${rgba(t.bg2, .92 * A)} !important;
    --color-tile-hover: ${rgba(t.accent, .07)} !important;
    --color-row-selected: ${rgba(t.accent, .16)} !important;
    --color-focus-ring: ${rgba(t.accent, .5)} !important;
    --color-tile-avatar: ${rgba(t.text, .08)} !important;
    --color-confirm: ${t.accent} !important;
    --color-comment: ${t.accent} !important;
    --color-bubble: ${t.accent} !important;
    --color-found: ${t.found} !important;
    --color-live: ${t.found} !important;
    --color-black: ${sol(t.bg)} !important;
    ${greys}
    ${f.css ? `--font-sans: ${f.css} !important; --default-font-family: ${f.css} !important;` : ''}
    ${d.css ? `--font-display: ${d.css} !important;` : ''}
    --border-radius: ${r}px !important;
    --radius-xs: ${r * .25}px !important; --radius-sm: ${r * .5}px !important; --radius-md: ${r * .75}px !important;
    --radius-lg: ${r}px !important; --radius-xl: ${r * 1.5}px !important;
  }
  html, body { background: ${t.bg} !important; color: ${t.text}; }
  /* menus that pop open (add to island, dropdowns): the theme's glass, but much more solid so they stay readable */
  [data-zztpop] { background-color: ${rgba(t.bg2, Math.max(.9, A))} !important; background-image: none !important;
    border: 1px solid ${rgba(t.text, .14)} !important; box-shadow: 0 10px 34px rgba(0,0,0,.5) !important;
    --color-black: ${rgba(t.bg, .9)} !important; --color-light-background: ${rgba(t.bg2, .6)} !important;
    --color-dark-background: ${rgba(t.bg, .6)} !important; --color-section-card: ${rgba(t.input, .6)} !important;
    ${t.glass ? `backdrop-filter: blur(${Math.max(FR, 10)}px) saturate(1.3); -webkit-backdrop-filter: blur(${Math.max(FR, 10)}px) saturate(1.3);` : ''} }
  /* a button while its menu is open ("close"): the theme's look, a little darker */
  [data-testid="release-actions"] button[aria-expanded="true"], [data-zztopen] {
    background-color: ${rgba(t.bg, Math.min(.92, (t.glass ? GT : .8) * A + .25))} !important; background-image: none !important;
    ${t.glass ? `backdrop-filter: blur(${FR}px) saturate(1.3); -webkit-backdrop-filter: blur(${FR}px) saturate(1.3);` : ''} }
  /* the map filters (key, bpm, format, year, places, genres…): their chips follow the theme */
  [data-zztchip="fill"] { background-color: ${rgba(t.input, .92 * A)} !important; background-image: none !important;
    border-color: ${rgba(t.text, .16)} !important; color: ${t.text} !important; }
  [data-zztchip="line"] { background-color: ${rgba(t.bg2, .55 * A)} !important; background-image: none !important;
    border-color: ${rgba(t.text, .14)} !important; color: ${t.text2} !important; }
  ${t.glass ? `[data-zztchip] { backdrop-filter: blur(${Math.max(4, FR / 2)}px); -webkit-backdrop-filter: blur(${Math.max(4, FR / 2)}px); }` : ''}
  ::selection { background: ${rgba(t.accent, .35)}; }
  * { scrollbar-color: ${rgba(t.accent, .35)} transparent; }
  ${f.css ? `body, button, input, textarea, select { font-family: ${f.css} !important; }` : ''}
  ${t.glass ? `
  [data-zzglass] {
    background: ${rgba(t.raised, GT)} !important; backdrop-filter: blur(${FR}px) saturate(1.4); -webkit-backdrop-filter: blur(${FR}px) saturate(1.4);
    border: 1px solid ${rgba(t.text, .14)} !important; box-shadow: inset 0 1px 0 ${rgba(t.text, .12)}, 0 8px 30px rgba(0,0,0,.35) !important;
    --color-black: transparent !important;
    --color-light-background: ${rgba(t.bg2, GT * .55)} !important;
    --color-dark-background: ${rgba(t.bg, GT * .55)} !important;
    --color-section-card: ${rgba(t.input, GT * .5)} !important;
    --color-section-card-over-canvas: ${rgba(t.bg2, GT * .5)} !important;
  }` : ''}
  ${A < 1 || t.glass ? `
  /* the player bar floats over the bottom of the map, so see-through and glass have the map behind them */
  html.zzt-float [data-testid="bottom-bar"] { position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; z-index: 15 !important;
    background: transparent !important; --color-black: transparent !important; }
  /* things zig~zag pins to the bottom of the map (filters, sofa mode) move up above the floating bar */
  html.zzt-float [data-testid="map-filters-dock"], html.zzt-float [data-testid="couch-button"] {
    translate: 0 calc(-1 * var(--zzt-barh, 0px)) !important; }
  html.zzt-float [data-testid="bottom-bar"] button, html.zzt-float [data-testid="player-progress-section"] {
    --btn-bg: none !important; background-image: none !important; background-color: ${rgba(t.raised, (t.glass ? GT : .8) * A)} !important; }
  ${t.glass ? `html.zzt-float [data-testid="bottom-bar"] { backdrop-filter: blur(${FR}px) saturate(1.4); -webkit-backdrop-filter: blur(${FR}px) saturate(1.4); }` : ''}
  html.zzt-float #zzp-btn { background-color: ${rgba(t.raised, (t.glass ? GT : .8) * A)} !important;
    ${t.glass ? `backdrop-filter: blur(${FR}px) saturate(1.4); -webkit-backdrop-filter: blur(${FR}px) saturate(1.4);` : ''} }` : ''}
  ${t.glass ? `#zzp-pop { background: ${rgba(t.raised, Math.max(GT, .35))} !important; backdrop-filter: blur(${Math.max(FR, 8)}px) saturate(1.4); -webkit-backdrop-filter: blur(${Math.max(FR, 8)}px) saturate(1.4);
    border-color: ${rgba(t.text, .14)} !important; }
  #zzp-pop button { background: ${rgba(t.input, Math.max(GT, .4))} !important; }` : ''}
  ${A < 1 ? `
  /* see-through: no frosted blur on the long bars (it shows up as a smeared band) */
  [data-testid="bottom-bar"] *, [data-testid="top-bar"], [data-testid="top-bar"] *,
  [data-testid="map-filters-dock"], [data-testid="map-filters-dock"] * {
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
  }` : ''}
  ${t.glow ? (() => {
    const gc = /^#[0-9a-f]{3,8}$/i.test(t.glowColor || '') ? t.glowColor : t.accent;   // its own colour, or the accent
    const k = Math.max(0, Math.min(10, t.glowAmt == null ? 5 : +t.glowAmt)) / 5;          // 0 = none, 1 = normal, 2 = strong
    return `body { text-shadow: 0 0 ${(1.5 + k * 1.5).toFixed(1)}px ${rgba(gc, Math.min(1, .9 * k))}, 0 0 ${(4 + k * 8).toFixed(1)}px ${rgba(gc, Math.min(1, .55 * k))}${k > 1.2 ? `, 0 0 ${(k * 14).toFixed(1)}px ${rgba(gc, .35 * (k - 1))}` : ''}; }
  button:hover, a:hover { box-shadow: 0 0 ${(4 + k * 6).toFixed(1)}px ${rgba(gc, Math.min(1, .25 * k + .1))} !important; }`;
  })() : ''}
  ${t.scan ? `body::after { content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 2147482000;
    background: repeating-linear-gradient(to bottom, rgba(0,0,0,.22) 0 1px, transparent 1px 3px); mix-blend-mode: multiply; }` : ''}
  `;
  };

  // ---------------------------------------------------------------- the editor
  const UI_CSS = `
  #zzt-btn { position: fixed; z-index: 2147483000; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px;
    background: transparent; color: var(--zzt-icon, #9a9a9a); cursor: pointer; display: flex; align-items: center; justify-content: center; opacity: var(--zzt-op, .6); }
  #zzt-btn:hover { opacity: 1; }
  #zzt-btn svg { width: 18px; height: 18px; display: block; }
  #zzt { position: fixed; z-index: 2147483001; top: 56px; right: 16px; width: 300px; max-height: calc(100vh - 80px); overflow-y: auto;
    padding: 14px; box-sizing: border-box; border-radius: 12px; background: #0c0d10f7; border: 1px solid #ffffff22; box-shadow: 0 12px 40px #000c;
    color: #d8dde2; font: 12px/1.35 ui-monospace, Menlo, Consolas, monospace; text-shadow: none; }
  #zzt h3 { cursor: move; user-select: none; margin: 0 0 10px; font-size: 14px; display: flex; justify-content: space-between; align-items: center; color: #fff; }
  #zzt h3 button { background: none; border: 0; color: #aaa; font-size: 16px; cursor: pointer; }
  #zzt .sec { margin: 12px 0 6px; color: #8a9298; text-transform: uppercase; letter-spacing: .08em; font-size: 10px; }
  #zzt .presets { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
  #zzt .presets button, #zzt .row button { height: 28px; border-radius: 7px; border: 1px solid #ffffff22; background: #17191d; color: #d8dde2; font: inherit; cursor: pointer; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  #zzt .presets button.sel { background: #e8e8e8; color: #000; }
  #zzt .presets button .sw { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 5px; vertical-align: 0; }
  #zzt .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; }
  #zzt .grid label { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  #zzt input[type=color] { width: 34px; height: 22px; padding: 0; border: 1px solid #ffffff33; border-radius: 5px; background: none; cursor: pointer; }
  #zzt select, #zzt input[type=text] { width: 100%; height: 26px; background: #17191d; color: #d8dde2; border: 1px solid #ffffff22; border-radius: 6px; font: inherit; }
  #zzt .line { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  #zzt .line > span:first-child { width: 70px; flex: none; color: #b8c0c6; }
  #zzt input[type=range] { flex: 1; accent-color: #ddd; }
  #zzt .chk { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 6px; }
  #zzt .chk label { display: flex; gap: 5px; align-items: center; cursor: pointer; }
  #zzt .row { display: flex; gap: 6px; margin-top: 6px; }
  #zzt .row button { flex: 1; }
  #zzt button.mini { height: 24px; padding: 0 8px; border-radius: 6px; border: 1px solid #ffffff22; background: #17191d; color: #d8dde2; font: inherit; cursor: pointer; }
  #zzt button.mini.sel { background: #e8e8e8; color: #000; }
  #zzt textarea { width: 100%; height: 70px; margin-top: 6px; box-sizing: border-box; background: #000; color: #cfc; border: 1px solid #ffffff22; border-radius: 6px; font: 10px ui-monospace, monospace; }
  #zzt .fonts { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
  #zzt .fonts span { display: inline-flex; align-items: center; gap: 5px; padding: 3px 7px; border-radius: 6px; background: #17191d; border: 1px solid #ffffff22; }
  #zzt .fonts button { background: none; border: 0; color: #999; cursor: pointer; padding: 0; }
  #zzt .msg { margin-top: 6px; color: #9dffa0; min-height: 14px; }`;

  const COLORS = [['bg', 'background'], ['bg2', 'panels'], ['raised', 'raised'], ['input', 'boxes'], ['text', 'text'], ['text2', 'soft text'], ['accent', 'accent'], ['found', 'found / live']];
  let ui = null, btn = null;

  const editable = () => {                     // editing a preset makes a copy of it in "custom"
    if (store.active !== 'custom') { store.custom = Object.assign({}, BASE, current() || BASE); store.active = 'custom'; }
    return store.custom;
  };
  const say = m => { const el = ui && ui.querySelector('.msg'); if (el) { el.textContent = m; clearTimeout(say.t); say.t = setTimeout(() => { el.textContent = ''; }, 3000); } };

  const render = () => {
    if (!ui) return;
    const t = current() || BASE;
    const names = [...Object.keys(PRESETS), ...Object.keys(store.saved), 'custom'];
    ui.querySelector('.presets').innerHTML = names.map(n => {
      const p = n === 'custom' ? store.custom : store.saved[n] || PRESETS[n];
      const sw = p ? `<span class="sw" style="background:${p.accent};box-shadow:0 0 0 2px ${p.bg}"></span>` : '';
      return `<button data-p="${n.replace(/"/g, '&quot;')}" class="${store.active === n ? 'sel' : ''}">${sw}${n}</button>`;
    }).join('');
    ui.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { store.active = b.dataset.p; save(); apply(); render(); });
    ui.querySelectorAll('[data-c]').forEach(i => { i.value = t[i.dataset.c]; });
    ui.querySelector('[data-f=font]').value = t.font; ui.querySelector('[data-f=display]').value = t.display;
    ui.querySelector('[data-n=radius]').value = t.radius;
    ui.querySelector('[data-alpha]').value = Math.round((1 - (t.alpha == null ? 1 : t.alpha)) * 100);
    ui.querySelector('[data-n=glowAmt]').value = t.glowAmt == null ? 5 : t.glowAmt;
    ui.querySelector('[data-n=frost]').value = t.frost == null ? 14 : t.frost;
    ui.querySelector('[data-n=gtint]').value = t.gtint == null ? .45 : t.gtint;
    ui.querySelector('[data-gc]').value = /^#[0-9a-f]{6}$/i.test(t.glowColor || '') ? t.glowColor : t.accent;
    ui.querySelector('[data-a=gcaccent]').classList.toggle('sel', !t.glowColor);
    ui.querySelectorAll('[data-b]').forEach(i => { i.checked = !!t[i.dataset.b]; });
    ui.querySelector('[data-o=button]').checked = store.button;
    const F = allFonts();
    ['font', 'display'].forEach(k => { const sel = ui.querySelector(`[data-f=${k}]`);
      sel.innerHTML = Object.entries(F).map(([key, f]) => `<option value="${key}">${f.label}</option>`).join(''); sel.value = F[t[k]] ? t[k] : 'default'; });
    ui.querySelector('.fonts').innerHTML = Object.entries(store.fonts).map(([k, f]) => `<span style="font-family:${f.css.replace(/"/g, '&quot;')}">${f.label}<button data-del="${k}" title="remove">✕</button></span>`).join('') || '<span style="opacity:.5">none yet</span>';
    ui.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const k = b.dataset.del; delete store.fonts[k];
      for (const th of [store.custom, ...Object.values(store.saved)]) { if (th.font === k) th.font = 'default'; if (th.display === k) th.display = 'default'; }
      save(); apply(); render();
    });
  };
  // a font of your own: by Google Fonts name, by an installed font's name, or from a font file
  const addFont = (kind, name, file) => {
    name = String(name || '').trim().replace(/["'<>;{}]/g, '').slice(0, 60);
    if (!name) return say('type the font name first');
    const key = 'u:' + kind + ':' + name.toLowerCase();
    const fam = kind === 'file' ? 'zzt-' + name.replace(/\W+/g, '-') : name;
    const f = { label: name + (kind === 'google' ? ' (Google)' : kind === 'file' ? ' (file)' : ''), css: `"${fam}", ui-monospace, sans-serif` };
    if (kind === 'google') f.g = name.replace(/ /g, '+');
    if (kind === 'file') { f.file = file; f.family = fam; }
    store.fonts[key] = f;
    try { save(); } catch (_) {}
    if (localStorage.getItem(KEY) && !localStorage.getItem(KEY).includes(key)) { delete store.fonts[key]; save(); return say('that font file is too big to keep'); }
    editable().font = key; save(); apply(); render(); say('added ' + name + ': now your text font');
  };

  const openUI = () => {
    if (ui) { ui.remove(); ui = null; return; }
    if (!document.getElementById('zzt-css')) { const s = document.createElement('style'); s.id = 'zzt-css'; s.textContent = UI_CSS; document.head.append(s); }
    ui = document.createElement('div'); ui.id = 'zzt';
    ui.innerHTML = `
      <h3>themes <button title="close">✕</button></h3>
      <div class="presets"></div>
      <div class="sec">colours</div>
      <div class="grid">${COLORS.map(([k, l]) => `<label><span>${l}</span><input type="color" data-c="${k}"></label>`).join('')}</div>
      <div class="sec">type and shape</div>
      <div class="line"><span>text font</span><select data-f="font">${Object.entries(allFonts()).map(([k, f]) => `<option value="${k}">${f.label}</option>`).join('')}</select></div>
      <div class="line"><span>titles font</span><select data-f="display">${Object.entries(allFonts()).map(([k, f]) => `<option value="${k}">${f.label}</option>`).join('')}</select></div>
      <div class="sec">your fonts</div>
      <div class="line"><span>font name</span><input type="text" placeholder="e.g. Space Mono" data-fname></div>
      <div class="row"><button data-a="gfont" title="Any font from fonts.google.com, by its name">Google font</button><button data-a="lfont" title="A font installed on this computer, by its name">installed</button><button data-a="ffont" title="A .ttf, .otf or .woff2 file">font file…</button></div>
      <div class="fonts"></div>
      <div class="line"><span>see-through</span><input type="range" min="0" max="80" step="5" data-alpha></div>
      <div class="line"><span>corners</span><input type="range" min="0" max="16" step="1" data-n="radius"></div>
      <div class="sec">effects</div>
      <div class="chk"><label><input type="checkbox" data-b="glass"> glass panels</label><label><input type="checkbox" data-b="scan"> scanlines</label><label><input type="checkbox" data-b="glow"> glow</label></div>
      <div class="line"><span>frost</span><input type="range" min="0" max="40" step="1" data-n="frost" title="how blurry the glass is"></div>
      <div class="line"><span>glass tint</span><input type="range" min="0" max="1" step=".05" data-n="gtint" title="how much colour the glass carries"></div>
      <div class="line"><span>glow</span><input type="range" min="0" max="10" step="1" data-n="glowAmt"></div>
      <div class="line"><span>glow colour</span><input type="color" data-gc><button class="mini" data-a="gcaccent" title="glow in the accent colour">use accent</button></div>
      <div class="sec">save and share</div>
      <div class="line"><span>name</span><input type="text" placeholder="my theme" data-name></div>
      <div class="row"><button data-a="save">save as theme</button><button data-a="delete">delete</button></div>
      <div class="row"><button data-a="export">export file</button><button data-a="copy">copy code</button><button data-a="import">import</button></div>
      <textarea placeholder="paste a theme's code here, then press import" data-io></textarea>
      <div class="chk"><label><input type="checkbox" data-o="button"> show the theme button</label></div>
      <div style="color:#7b848b;font-size:10px;margin-top:4px">hidden it? Ctrl+Alt+T (Mac: Ctrl+Option+T) always opens this panel</div>
      <div class="msg"></div>`;
    document.body.append(ui);
    ui.querySelector('h3 button').onclick = () => { ui.remove(); ui = null; };
    ui.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { editable()[i.dataset.c] = i.value; save(); apply(); render(); });
    ui.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { editable()[s.dataset.f] = s.value; save(); apply(); render(); });
    ui.querySelectorAll('[data-n]').forEach(r => r.oninput = () => { editable()[r.dataset.n] = parseFloat(r.value); save(); apply(); render(); });
    ui.querySelectorAll('[data-b]').forEach(c => c.onchange = () => { editable()[c.dataset.b] = c.checked; save(); apply(); render(); });
    ui.querySelector('[data-o=button]').onchange = e => { store.button = e.target.checked; save(); placeBtn(); };
    const nameOf = () => (ui.querySelector('[data-name]').value || '').trim();
    ui.querySelector('[data-alpha]').oninput = e => { editable().alpha = 1 - e.target.value / 100; save(); apply(); };
    ['frost', 'gtint'].forEach(k => ui.querySelector(`[data-n=${k}]`).addEventListener('input', () => { if (!editable().glass) { editable().glass = true; save(); apply(); render(); } }));
    // moving the glow slider or picking a glow colour also switches glow on
    ui.querySelector('[data-n=glowAmt]').addEventListener('input', () => { if (!editable().glow) { editable().glow = true; save(); apply(); render(); } });
    ui.querySelector('[data-gc]').oninput = e => { const th = editable(); th.glowColor = e.target.value; th.glow = true; save(); apply(); render(); };
    ui.querySelector('[data-a=gcaccent]').onclick = () => { editable().glowColor = ''; save(); apply(); render(); };
    const fname = () => ui.querySelector('[data-fname]').value;
    ui.querySelector('[data-a=gfont]').onclick = () => addFont('google', fname());
    ui.querySelector('[data-a=lfont]').onclick = () => addFont('local', fname());
    ui.querySelector('[data-a=ffont]').onclick = () => {
      const f = document.createElement('input'); f.type = 'file'; f.accept = '.ttf,.otf,.woff,.woff2';
      f.onchange = () => {
        const file = f.files[0]; if (!file) return;
        if (file.size > 3 * 1024 * 1024) return say('that file is over 3 MB: try a .woff2 version');
        const rd = new FileReader();
        rd.onload = () => addFont('file', fname() || file.name.replace(/\.[^.]+$/, ''), rd.result);
        rd.readAsDataURL(file);
      };
      f.click();
    };
    // drag the panel by its title; it remembers where you put it
    const head = ui.querySelector('h3');
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = ui.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      head.setPointerCapture(e.pointerId);
      const mv = ev => {
        const x = Math.min(innerWidth - 60, Math.max(0, ev.clientX - ox)), y = Math.min(innerHeight - 40, Math.max(0, ev.clientY - oy));
        ui.style.left = x + 'px'; ui.style.top = y + 'px'; ui.style.right = 'auto';
        store.pos = { x, y };
      };
      const up = () => { head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up); save(); };
      head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up);
    });
    if (store.pos) { ui.style.left = Math.min(innerWidth - 60, store.pos.x) + 'px'; ui.style.top = Math.min(innerHeight - 40, store.pos.y) + 'px'; ui.style.right = 'auto'; }
    const io = ui.querySelector('[data-io]');
    const pack = () => JSON.stringify({ zzTheme: 1, name: nameOf() || (store.active === 'custom' ? 'my theme' : store.active), theme: Object.assign({}, BASE, current() || BASE) });
    ui.querySelector('[data-a=save]').onclick = () => {
      const n = nameOf(); if (!n) return say('give it a name first');
      if (PRESETS[n] !== undefined || n === 'custom') return say('pick a different name');
      store.saved[n] = Object.assign({}, BASE, current() || BASE); store.active = n; save(); apply(); render(); say('saved: ' + n);
    };
    ui.querySelector('[data-a=delete]').onclick = () => {
      if (!store.saved[store.active]) return say('only your saved themes can be deleted');
      delete store.saved[store.active]; store.active = 'zig~zag (off)'; save(); apply(); render(); say('deleted');
    };
    ui.querySelector('[data-a=export]').onclick = () => {
      const data = pack(), name = JSON.parse(data).name;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      a.download = 'zigzag-theme-' + name.replace(/[^\w-]+/g, '_') + '.json'; document.body.append(a); a.click(); a.remove();
      say('theme file saved');
    };
    ui.querySelector('[data-a=copy]').onclick = () => { io.value = pack(); io.select(); try { navigator.clipboard.writeText(io.value); } catch (_) { document.execCommand('copy'); } say('copied: paste it to a friend'); };
    ui.querySelector('[data-a=import]').onclick = () => {
      const take = txt => {
        try {
          const j = JSON.parse(txt); if (!j || !j.theme) throw 0;
          let n = String(j.name || 'imported').slice(0, 40); if (PRESETS[n] !== undefined || n === 'custom') n += ' (2)';
          const clean = {}; for (const k in BASE) clean[k] = j.theme[k] !== undefined ? j.theme[k] : BASE[k];
          for (const [k] of COLORS) if (!/^#[0-9a-f]{3,8}$/i.test(clean[k])) clean[k] = BASE[k];   // colours only, nothing else
          if (clean.glowColor && !/^#[0-9a-f]{3,8}$/i.test(clean.glowColor)) clean.glowColor = '';
          clean.glowAmt = Math.max(0, Math.min(10, +clean.glowAmt || 0));
          if (!allFonts()[clean.font]) clean.font = 'default'; if (!allFonts()[clean.display]) clean.display = 'default';
          store.saved[n] = clean; store.active = n; save(); apply(); render(); say('imported: ' + n);
        } catch (_) { say("that isn't a theme code"); }
      };
      if (io.value.trim()) return take(io.value.trim());
      const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json';
      f.onchange = () => { const file = f.files[0]; if (file) file.text().then(take); }; f.click();
    };
    render();
  };

  let bellCol = '';
  const iconColour = icon => {
    if (bellCol) return bellCol;
    try {
      if (icon.tagName === 'svg') {
        const sh = icon.querySelector('path, circle, rect, polygon') || icon, cs = getComputedStyle(sh);
        const c = cs.stroke && cs.stroke !== 'none' ? cs.stroke : cs.fill;
        if (c && c !== 'none' && !/url\(/.test(c)) return (bellCol = c);
      }
      if (icon.tagName === 'IMG' && icon.complete && icon.naturalWidth) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 24;
        const x = cv.getContext('2d'); x.drawImage(icon, 0, 0, 24, 24);
        const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        if (n) return (bellCol = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`);
      }
    } catch (_) {}
    return '';
  };
  // glass only goes on real floating boxes: a candidate that's very wide or runs the full height is a bar, not a box
  const GLASS = '[data-testid="boat-chat-pane"], [data-testid="messages-panel"], [data-testid="conversation-panel"], [data-testid="left-bar-panel"], [data-testid="unauth-landing-panel"], [data-testid="detail-window"], [data-testid="right-bar"]';
  // the left sidebar has no name of its own: it's the black frame around the menu rail
  const leftSide = () => {
    const start = document.querySelector('[data-testid="left-bar-rail"], [data-testid="left-bar"]') || document.elementFromPoint(20, innerHeight * .4);
    let side = null;
    for (let e = start; e && e !== document.body; e = e.parentElement) {
      if (e.closest('#zzt, #zzt-btn, #zzp-pop, #zzp-btn')) return null;
      const r = e.getBoundingClientRect();
      if (r.left > 4 || r.width > innerWidth * .35) break;
      if (r.height > innerHeight * .6) side = e;          // the tallest box hugging the left edge = the sidebar frame
    }
    return side;
  };
  let floatParent = null;
  const floatBar = () => {
    const t = current(), on = !!(t && (t.glass || (t.alpha != null && t.alpha < 1)));
    document.documentElement.classList.toggle('zzt-float', on);
    const bar = document.querySelector('[data-testid="bottom-bar"]'), par = bar && bar.parentElement;
    if (bar) document.documentElement.style.setProperty('--zzt-barh', (on ? Math.round(bar.getBoundingClientRect().height) : 0) + 'px');
    if (on && par && par !== floatParent) {
      if (floatParent) floatParent.style.removeProperty('position');
      if (getComputedStyle(par).position === 'static') par.style.position = 'relative';
      floatParent = par;
    }
    if (!on && floatParent) { floatParent.style.removeProperty('position'); floatParent = null; }
  };
  // tag the filter chips once, remembering whether zig~zag drew them filled (a value) or outlined (a label)
  const tagChips = () => {
    const dock = document.querySelector('[data-testid="map-filters-dock"]');
    if (!dock) return;
    dock.querySelectorAll('button, span, div, a').forEach(e => {
      if (e.hasAttribute('data-zztchip')) return;
      const cs = getComputedStyle(e), r = e.getBoundingClientRect();
      if (r.width < 14 || r.height < 14 || r.height > 60) return;               // chips only, not the rows around them
      const bg = cs.backgroundColor.match(/[\d.]+/g) || [], a = bg.length > 3 ? +bg[3] : (bg.length ? 1 : 0);
      const border = parseFloat(cs.borderTopWidth) > 0 && !/rgba\(\d+, \d+, \d+, 0\)/.test(cs.borderTopColor);
      const img = cs.backgroundImage !== 'none';
      if (a > .25 || img) e.setAttribute('data-zztchip', 'fill');
      else if (border || a > 0) e.setAttribute('data-zztchip', 'line');
    });
  };
  // menus that pop open: anything zig~zag marks as a menu/list/dialog, and the island picker (it has an island search box)
  const tagPops = () => {
    const found = new Set(document.querySelectorAll('[role="menu"], [role="listbox"], [role="dialog"], [data-radix-popper-content-wrapper] > *'));
    document.querySelectorAll('input[placeholder]').forEach(i => {
      if (!/island|playlist/i.test(i.placeholder) || i.closest('[data-testid="detail-window"], #zzt')) return;
      for (let e = i.parentElement; e && e !== document.body; e = e.parentElement) {
        const pos = getComputedStyle(e).position, r = e.getBoundingClientRect();
        if ((pos === 'absolute' || pos === 'fixed') && r.width > 120 && r.width < 520) { found.add(e); break; }
      }
    });
    found.forEach(e => { if (!e.closest('#zzt, #zzp-pop') && !e.hasAttribute('data-zztpop')) e.setAttribute('data-zztpop', ''); });
    // the island button reads "close" while its menu is open
    document.querySelectorAll('[data-testid="release-actions"] button').forEach(b => {
      const open = /^\W*close\s*$/i.test((b.textContent || '').trim()) && b.getBoundingClientRect().width > 80;
      if (open) b.setAttribute('data-zztopen', ''); else b.removeAttribute('data-zztopen');
    });
  };
  document.addEventListener('click', () => { if (current()) { setTimeout(tagPops, 30); setTimeout(tagPops, 250); } }, true);
  const tagGlass = () => {
    floatBar(); if (current()) { tagChips(); tagPops(); }
    const t = current(), on = !!(t && t.glass);
    document.querySelectorAll('[data-zzglass]').forEach(e => { if (!on) e.removeAttribute('data-zzglass'); });
    if (!on) return;
    const vw = innerWidth, vh = innerHeight;
    const list = [...document.querySelectorAll(GLASS)], side = leftSide();
    if (side) list.push(side);
    list.forEach(e => {
      const r = e.getBoundingClientRect();
      const bar = r.height < 160 && r.width > vw * .4;          // long and short: a bar, never glass
      const box = r.width > 100 && r.height > 60 && !bar;
      if (box) e.setAttribute('data-zzglass', ''); else e.removeAttribute('data-zzglass');
    });
  };
  // the theme button, just left of zig~zag's notifications bell
  const placeBtn = () => {
    if (!store.button) { if (btn) { btn.remove(); btn = null; } return; }
    if (!document.body) return;
    if (!btn) {
      if (!document.getElementById('zzt-css')) { const s = document.createElement('style'); s.id = 'zzt-css'; s.textContent = UI_CSS; document.head.append(s); }
      btn = document.createElement('button'); btn.id = 'zzt-btn'; btn.type = 'button'; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.1" fill="currentColor"/><circle cx="10" cy="7.3" r="1.1" fill="currentColor"/><circle cx="14.6" cy="7.3" r="1.1" fill="currentColor"/><circle cx="17.2" cy="10.8" r="1.1" fill="currentColor"/></svg>'; btn.title = 'Themes (Ctrl+Alt+T)';
      btn.onclick = e => { e.stopPropagation(); openUI(); };
    }
    if (!btn.isConnected) document.body.append(btn);
    const bell = document.querySelector('button[aria-label^="Notifications"]');
    if (bell) {
      // line up with the bell's own icon (not its button box), same size and same look
      const br = bell.getBoundingClientRect();
      // the bell's visible icon: the first picture inside it that actually has a size (not a hidden badge)
      const icon = [...bell.querySelectorAll('svg, img, canvas')].find(el => { const q = el.getBoundingClientRect(); return q.width > 4 && q.height > 4; }) || bell;
      let r = icon.getBoundingClientRect();
      if (!(r.height > 4) || r.top < br.top - 4 || r.bottom > br.bottom + 4) r = br;   // anything odd: use the bell's own box
      const size = Math.round(Math.max(9, Math.min(22, (r.height || 18) * .68 * (store.iconScale || 1))));   // matched by eye to the bell's drawing
      btn.style.width = btn.style.height = Math.round(br.height || 24) + 'px';
      btn.firstElementChild && (btn.firstElementChild.style.width = btn.firstElementChild.style.height = size + 'px');
      btn.style.top = Math.max(0, Math.round(r.top + r.height / 2 - (br.height || 24) / 2)) + 'px';
      btn.style.left = Math.round(br.left - (br.width || 24) - 6) + 'px'; btn.style.right = 'auto';
      let op = 1; const filt = [];
      for (let e = icon; e && e !== document.body; e = e.parentElement) {
        const cs = getComputedStyle(e), o = parseFloat(cs.opacity);
        if (!isNaN(o)) op *= o;
        if (cs.filter && cs.filter !== 'none' && (e === icon || bell.contains(e) || e === bell)) filt.push(cs.filter);   // the bell's icon may be tinted by filters
      }
      if (btn.firstElementChild) btn.firstElementChild.style.filter = filt.join(' ');
      if (op < .15) op = .6;                                // never invisible
      btn.style.setProperty('--zzt-op', op.toFixed(2));
      let col = iconColour(icon) || getComputedStyle(bell).color;
      const m = String(col).match(/[\d.]+/g);                // too dark to see on the map (e.g. a black icon lightened by a filter): use a soft grey
      if (!filt.length && m && m.length >= 3 && (+m[0] * .3 + +m[1] * .59 + +m[2] * .11) < 70) col = '#9a9a9a';
      btn.style.setProperty('--zzt-icon', col);
    }
    else { btn.style.top = '10px'; btn.style.right = '60px'; btn.style.left = 'auto'; }
  };

  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.altKey && (e.code === 'KeyT' || e.key === 't' || e.key === 'T')) { e.preventDefault(); openUI(); }
  }, true);

  // start early (no flash of the old colours), then keep the style last in the page so it wins
  apply();
  const keepLast = () => { if (document.head && current() && styleEl.nextElementSibling) document.head.append(styleEl); };
  const ready = () => {
    attach(); document.head.append(styleEl);
    new MutationObserver(keepLast).observe(document.head, { childList: true });
    // light upkeep: every 2.5 s, and nothing at all while the app is in the background
    placeBtn(); setInterval(() => { if (document.hidden) return; placeBtn(); tagGlass(); }, 2500); tagGlass();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
