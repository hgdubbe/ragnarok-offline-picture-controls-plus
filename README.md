# Picture Controls+

Live scene grading and tone mapping for Ragnarok Offline 1.8.5 or later. Open **Escape → Graphics Enhanced → Picture Controls+**. The tab works alone or beside the other Graphics Enhanced mods. It grades the game scene, not the menus.

Choose Off, Reinhard, Filmic (ACES fit), Soft highlights, AgX, Khronos PBR Neutral, or Uncharted 2. The strength slider blends the selected curve with the untonemapped scene. Use **Apply changes** for a quick comparison; **Reset** restores the original neutral defaults.

## Install or upgrade

1. Quit Ragnarok Offline. Move the old `picture-controls` folder outside `state/mods` if installed.
2. Put `mod.json`, `client/`, and `data/` directly in `%APPDATA%/Ragnarok Offline/state/mods/eG-Picture-Controls-plus/`. Keep `LICENSE-three.js` with the package.
3. Open Settings → Mods and enable `eG-Picture-Controls-plus`. Existing picture adjustments and the bypass switch use the same browser storage key and carry over on the same profile and origin.

## Validate

Run `node --test`. For an install check, use the 1.8.5 `ragnarok-stack.exe mod-check` against the package folder. Test the shared menu with this tab loaded both before and after another Graphics Enhanced mod.

AgX and PBR Neutral GLSL are adapted from [three.js r184](https://github.com/mrdoob/three.js/blob/r184/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js), with its notice in `LICENSE-three.js`. Uncharted 2 uses [John Hable’s curve](https://filmicworlds.com/blog/filmic-tonemapping-operators/). The shared tab helper and menu art are from the Details+ suite package.
