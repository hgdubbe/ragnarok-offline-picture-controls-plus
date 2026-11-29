import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import * as mod from '../client/index.js';

test('stable tone indices, defaults and saved values', () => {
  assert.deepEqual(mod.tones, ['Off','Reinhard','Filmic (ACES fit)','Soft highlights','AgX','Khronos PBR Neutral','Uncharted 2']);
  for (let i=0;i<mod.tones.length;i++) assert.equal(mod.normalize({Tone:i}).Tone,i);
  assert.equal(mod.normalize({Tone:7}).Tone,0);
  assert.equal(mod.normalize({Tone:3,ToneAmount:0,Exposure:3}).Exposure,2);
  assert.equal(mod.normalize({Tone:3,ToneAmount:0}).ToneAmount,0);
});
test('registration name and shared tab, not a separate menu owner', async () => {
  assert.equal(JSON.parse(await readFile(new URL('../mod.json',import.meta.url))).name,'eG-Picture-Controls-plus');
  const source=await readFile(new URL('../client/index.js',import.meta.url),'utf8');
  assert.match(source,/graphicsTab\(api, 'picture-controls', 'Picture Controls\+'\)/);
  assert.doesNotMatch(source,/api\.ui\.(window|menuButton)\(/);
  assert.match(source,/ragnarok\.picture-controls\.v1/);
});
