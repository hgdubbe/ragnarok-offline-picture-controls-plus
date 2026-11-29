# Picture Controls+

Part of the **Graphics Enhanced** suite for Ragnarok Offline.

## Overview

Live scene grading and tone mapping for Ragnarok Offline 1.8.5 or later. Open **Escape → Graphics Enhanced → Picture Controls+**. The tab works alone or beside the other Graphics Enhanced mods. It grades the game scene, not the menus.

Choose Off, Reinhard, Filmic (ACES fit), Soft highlights, AgX, Khronos PBR Neutral, or Uncharted 2. The strength slider blends the selected curve with the untonemapped scene. Use **Apply changes** for a quick comparison; **Reset** restores the original neutral defaults.

### In-game showcase

![The same plaza shown with different Picture Controls+ settings.](docs/images/picture-controls-showcase.gif)

The same plaza shown with different Picture Controls+ settings.

*The GIF cycles through captured screenshots; it is not gameplay video.*

## Requirements

Ragnarok Offline **1.8.5 or later**. Renewal and Pre-Renewal. No other suite mod is required.

## Install and update

1. Quit Ragnarok Offline before replacing an existing package. Back up the old folder outside `state/mods`.
2. Put the package in `%APPDATA%/Ragnarok Offline/state/mods/eG-Picture-Controls-plus/` on Windows, with `mod.json` directly inside.
3. Open **Settings → Mods**, enable `eG-Picture-Controls-plus`, and apply. Use the launcher to install, enable, disable, or remove the mod; effect settings are only available in game.

<a id="install-or-upgrade"></a>
### Install or upgrade

1. Quit Ragnarok Offline. Move the old `picture-controls` folder outside `state/mods` if installed.
2. Put `mod.json`, `client/`, and `data/` directly in `%APPDATA%/Ragnarok Offline/state/mods/eG-Picture-Controls-plus/`. Keep `LICENSE-three.js` with the package.
3. Open Settings → Mods and enable `eG-Picture-Controls-plus`. Existing picture adjustments and the bypass switch use the same browser storage key and carry over on the same profile and origin.

## In-game controls

Open **Esc → Graphics Enhanced → Picture Controls+**. Enabled suite modules share one window, with one tab per module. Settings belong to the game profile, not the launcher.

Choose Off, Reinhard, Filmic (ACES fit), Soft highlights, AgX, Khronos PBR Neutral, or Uncharted 2. Tone mapping strength blends the selected curve with the original grade. **Apply changes** toggles the preview; **Reset** restores neutral values.

## Troubleshooting

If the tab is missing, confirm `eG-Picture-Controls-plus` is enabled, then reopen the game. If a tone map looks unchanged, turn on Apply changes, select a mode other than Off, and raise the tone mapping strength.

## Suite modules

[Details+](https://git.miniserver.home.arpa/hen/ragnarok-offline-details-plus) | [Light+](https://git.miniserver.home.arpa/hen/ragnarok-offline-light-plus) | [Textures+](https://git.miniserver.home.arpa/hen/ragnarok-offline-textures-plus) | [Weather+](https://git.miniserver.home.arpa/hen/ragnarok-offline-weather-plus) | [Wildlife+](https://git.miniserver.home.arpa/hen/ragnarok-offline-wildlife-plus) | **Picture Controls+**

## Documentation

[Agents](AGENTS.md)

<a id="validate"></a>
### Validate

Run `node --test`. For an install check, use the 1.8.5 `ragnarok-stack.exe mod-check` against the package folder. Test the shared menu with this tab loaded both before and after another Graphics Enhanced mod.

AgX and PBR Neutral GLSL are adapted from [three.js r184](https://github.com/mrdoob/three.js/blob/r184/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js), with its notice in `LICENSE-three.js`. Uncharted 2 uses [John Hable’s curve](https://filmicworlds.com/blog/filmic-tonemapping-operators/). The shared tab helper and menu art are from the Details+ suite package.
