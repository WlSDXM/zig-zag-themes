# zig~zag themes

Re-colour [zig~zag](https://www.zig-zag.fm) your way: preset themes, your own colours and fonts, see-through and frosted glass panels, scanlines and glow. Save your themes and share them with friends.

## Open it
- The **palette button** at the top right, next to the notifications bell
- or **Ctrl+Alt+T** (Mac: **Ctrl+Option+T**), which always works, even if you hide the button

## Presets
Terminal · Y2K chrome · Vaporwave · Midnight · Coffee · Rose · EARTH★ · Frost · Win95 night  
Pick **zig~zag (off)** to go back to zig~zag's normal look.

## Make your own
- **Colours:** background, panels, raised, boxes, text, soft text, accent, found / live
- **Fonts:** separate text and title fonts, from the built-in list or your own:
  - **Google font:** any font from fonts.google.com, by its name
  - **installed:** any font installed on your computer, by its name
  - **font file:** a .ttf, .otf or .woff2 file (up to 3 MB)
- **Corners:** square to rounded
- **See-through:** let the map show through panels, bars and windows
- **Effects:**
  - **glass panels**, with **frost** (how blurry) and **glass tint** (how much colour)
  - **scanlines**
  - **glow**, with its own strength and colour

Changing a preset saves your version as **custom**, so the presets stay as they were.

## Save and share
- **Save as theme:** give it a name and it joins your list
- **Export file / copy code:** send a theme to a friend
- **Import:** load a theme from a file or from pasted code

Shared themes carry their font's name. Google fonts work for everyone; installed fonts and font files stay on your computer, so on someone else's side zig~zag falls back to a regular font.

## Performance
Colours, fonts, see-through, scanlines and glow cost almost nothing.

**Glass is the one heavy effect.** Each frosted panel re-blurs the moving map behind it, many times a second, which keeps the graphics card busy and can use more memory over long sessions. If zig~zag starts to feel slow or needs refreshing often:
- lower the **frost** slider: a smaller blur is much cheaper, and 6–8 still looks frosted
- or use **see-through** without glass: you still see the map, with no blur cost

The script itself does very little work, and pauses completely while zig~zag is in the background.

## Install
1. Install [Tampermonkey](https://www.tampermonkey.net/) (or Violentmonkey).
2. Open `zigzag-themes.user.js` from the latest release and click **Install**.
3. Reload zig~zag and click the palette button.

