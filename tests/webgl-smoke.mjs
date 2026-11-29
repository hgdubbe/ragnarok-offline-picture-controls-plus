import { FRAGMENT } from '../client/index.js';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// An isolated WebGL harness, not a game profile or user-facing preview.
const root=mkdtempSync(join(process.env.LOCALAPPDATA,'hermes/cache/scratch/picture-webgl-'));
const html=join(root,'test.html');
const run=String.raw`
const gl=document.querySelector('canvas').getContext('webgl2');
const compile=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
const p=gl.createProgram();
gl.attachShader(p,compile(gl.VERTEX_SHADER,'#version 300 es\nout vec2 vUv; void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=v*.5;gl_Position=vec4(v*2.-1.,0.,1.);}'));
gl.attachShader(p,compile(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float; in vec2 vUv; uniform sampler2D uTexture; out vec4 fragColor;\n'+fragment));
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([220,130,65,200]));
const set=(k,v)=>gl.uniform1f(gl.getUniformLocation(p,'u'+k),v);
for(const [k,v] of Object.entries({Exposure:1.2,Temperature:0,Tint:0,Contrast:100,Saturation:100,Gamma:1,Black:0,White:100,Red:100,Green:100,Blue:100,ToneAmount:100}))set(k,v);
const pix=new Uint8Array(4);const render=(i)=>{set('Tone',i);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);return [...pix].join(',');};
const output=Array.from({length:7},(_,i)=>render(i));if(new Set(output).size!==7 || !output.every(x=>x.endsWith(',200')))throw Error('unexpected pixel output '+output);
set('ToneAmount',0);if(render(6)!==output[0])throw Error('strength zero did not bypass tonemap');
document.querySelector('pre').textContent='WEBGL PASS: '+output.join(' / ');
`;
writeFileSync(html,`<!doctype html><canvas width="1" height="1"></canvas><pre></pre><script>try {const fragment=${JSON.stringify(FRAGMENT)};${run}}catch(e){document.querySelector('pre').textContent='WEBGL FAIL: '+e.message;}</script>`);
const result=spawnSync(process.argv[2],['--headless','--no-first-run','--disable-background-networking','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',`--user-data-dir=${join(root,'profile')}`,'--dump-dom',new URL('file:///'+html.replaceAll('\\','/')).href],{encoding:'utf8',timeout:30000});
const report=result.stdout?.match(/<pre>(.*?)<\/pre>/s)?.[1]; console.log(report);assert.equal(result.status,0,result.error?.message);assert.match(report??'',/^WEBGL PASS:/);
