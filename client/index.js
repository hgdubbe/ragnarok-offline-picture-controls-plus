import { graphicsTab } from './graphics-enhanced.js';
import { EXTRA_TONEMAPS } from './tonemaps.js';

export const FRAGMENT = `
uniform float uExposure, uTemperature, uTint, uContrast, uSaturation, uGamma;
uniform float uBlack, uWhite, uRed, uGreen, uBlue, uTone, uToneAmount;

vec3 gradeLinear(vec3 c) {
    float t = uTemperature * 0.01;
    float m = uTint * 0.01;
    vec3 balance = exp2(vec3(t + m * 0.25, -m * 0.50, -t + m * 0.25));
    vec3 gain = vec3(uRed, uGreen, uBlue) * 0.01;
    return max(c * balance * gain * exp2(uExposure), vec3(0.0));
}

${EXTRA_TONEMAPS}

vec3 tone(vec3 c) {
    if (uTone < 0.5) return c;
    if (uTone < 1.5) {
        // Luminance-based Reinhard keeps RGB ratios through the shoulder.
        float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
        return c / (1.0 + luma);
    }
    if (uTone < 2.5) {
        // The same filmic fit used by the bundled Graphics+ pass.
        return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
    }
    if (uTone > 5.5) return unchartedTone(c);
    if (uTone > 4.5) return NeutralToneMapping(c);
    if (uTone > 3.5) return AgXToneMapping(c);
    float peak = max(c.r, max(c.g, c.b));
    float excess = max(peak - 0.65, 0.0);
    float shoulder = 0.65 + excess / (1.0 + excess / 0.35);
    return c * min(1.0, shoulder / max(peak, 0.001));
}

void main() {
    vec4 original = texture(uTexture, vUv);
    vec3 linear = gradeLinear(pow(max(original.rgb, 0.0), vec3(2.2)));
    if (uTone > 0.5) linear = mix(linear, tone(linear), uToneAmount * 0.01);
    vec3 c = pow(max(linear, vec3(0.0)), vec3(1.0 / 2.2));
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(luma), c, uSaturation * 0.01);
    c = (c - 0.5) * (uContrast * 0.01) + 0.5;
    c = (c - uBlack * 0.01) / max((uWhite - uBlack) * 0.01, 0.05);
    c = pow(max(c, vec3(0.0)), vec3(1.0 / uGamma));
    fragColor = vec4(clamp(c, 0.0, 1.0), original.a);
}`;

const KEY = 'ragnarok.picture-controls.v1';
export const tones = ['Off', 'Reinhard', 'Filmic (ACES fit)', 'Soft highlights', 'AgX', 'Khronos PBR Neutral', 'Uncharted 2'];
const controls = [
    ['Exposure', 'Exposure', -2, 2, 0.05, 0],
    ['Temperature', 'Temperature (cool / warm)', -100, 100, 1, 0],
    ['Tint', 'Tint (green / magenta)', -100, 100, 1, 0],
    ['Contrast', 'Contrast', 30, 170, 1, 100],
    ['Saturation', 'Saturation', 0, 180, 1, 100],
    ['Gamma', 'Midtone gamma', 0.5, 2, 0.01, 1],
    ['Black', 'Black point', 0, 35, 1, 0],
    ['White', 'White point', 60, 100, 1, 100],
    ['Red', 'Red gain', 50, 150, 1, 100],
    ['Green', 'Green gain', 50, 150, 1, 100],
    ['Blue', 'Blue gain', 50, 150, 1, 100],
    ['ToneAmount', 'Tone mapping strength', 0, 100, 1, 100],
];
export const defaults = { Tone: 0, ...Object.fromEntries(controls.map(([key, , , , , value]) => [key, value])) };

export function normalize(raw) {
    const state = { ...defaults };
    for (const [key, , min, max] of controls) {
        const n = raw?.[key];
        if (Number.isFinite(n)) state[key] = Math.min(max, Math.max(min, n));
    }
    if (Number.isInteger(raw?.Tone) && tones[raw.Tone]) state.Tone = raw.Tone;
    return state;
}

export default function init(_parameters, api) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* use defaults */ }
    let applied = saved?.applied !== false;
    let state = normalize(saved?.state);
    const uniforms = {};
    let adjusted = false;
    function update() {
        for (const [key, value] of Object.entries(state)) uniforms['u' + key] = value;
        adjusted = Object.keys(defaults).some(key => key !== 'ToneAmount' && state[key] !== defaults[key]);
    }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify({ applied, state })); } catch { /* live controls still work */ }
    }
    update();
    api.graphics.registerPass({
        name: 'Picture Controls',
        fragment: FRAGMENT,
        enabled: () => applied && adjusted,
        uniforms: () => uniforms,
    });

    const panel = graphicsTab(api, 'picture-controls', 'Picture Controls+');
    if (!panel) return;
    panel.innerHTML = `<style>
      .picture{box-sizing:border-box;padding:10px 12px;color:#222;font:13px system-ui,sans-serif}
      .picture .actions,.picture .line{display:flex;align-items:center;gap:8px;min-height:36px}
      .picture .actions{flex-wrap:wrap;margin-bottom:4px}.picture .actions button,.picture select{font:inherit;min-height:28px}
      .picture .line label{flex:0 0 44%}.picture .line input,.picture .line select{min-width:0;flex:1}.picture .line output{width:3.5em;text-align:right;font-variant-numeric:tabular-nums}
      .picture .help{font-size:12px;margin:9px 0 0;line-height:1.4;color:#484848}
    </style>
    <section class="picture" aria-label="Game picture">
      <div class="actions"><label><input id="pc-enabled" type="checkbox"> Apply changes</label>
      <button id="pc-cool" type="button">Less yellow</button><button id="pc-reset" type="button">Reset</button></div>
      <div class="line"><label for="pc-tone">Tone mapping</label><select id="pc-tone"></select></div>
      <div id="pc-controls"></div>
      <p class="help">Changes apply to the game world immediately and are saved on this device. Turn off Apply changes to compare with the original picture.</p>
    </section>`;
    const $ = selector => panel.querySelector(selector);
    const toneSelect = $('#pc-tone');
    tones.forEach((label, i) => toneSelect.add(new Option(label, i)));
    const fields = new Map();
    for (const [key, label, min, max, step] of controls) {
        const line = document.createElement('div');
        line.className = 'line';
        const title = document.createElement('label');
        const slider = document.createElement('input');
        const output = document.createElement('output');
        slider.id = 'pc-' + key;
        slider.type = 'range';
        Object.assign(slider, { min, max, step });
        title.htmlFor = slider.id;
        title.textContent = label;
        output.htmlFor = slider.id;
        slider.addEventListener('input', () => {
            state[key] = Number(slider.value);
            output.textContent = slider.value;
            update();
        });
        slider.addEventListener('change', save);
        line.append(title, slider, output);
        $('#pc-controls').append(line);
        fields.set(key, { slider, output });
    }
    function refresh() {
        $('#pc-enabled').checked = applied;
        toneSelect.value = state.Tone;
        for (const [key, { slider, output }] of fields) {
            slider.value = state[key];
            output.textContent = slider.value;
        }
        update();
        save();
    }
    $('#pc-enabled').addEventListener('change', event => { applied = event.currentTarget.checked; save(); });
    toneSelect.addEventListener('change', () => { state.Tone = Number(toneSelect.value); update(); save(); });
    $('#pc-cool').addEventListener('click', () => { state.Temperature = -18; applied = true; refresh(); });
    $('#pc-reset').addEventListener('click', () => { state = { ...defaults }; applied = true; refresh(); });
    refresh();
}
