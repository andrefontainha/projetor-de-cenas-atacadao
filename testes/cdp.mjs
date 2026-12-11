// Abre o HTML em file:// num Chrome headless e roda verificações pelo DevTools Protocol.
// uso: node cdp.mjs <arquivo.html> <pasta-saida> <script-de-teste.js>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , html, saida, testeArq, modo] = process.argv;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const porta = 9333 + Math.floor(Math.random() * 400);
const perfil = fs.mkdtempSync(path.join(saida, 'perfil-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + porta, '--user-data-dir=' + perfil,
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1500,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const dorme = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map(); const logs = [];
async function alvo() {
  for (let i = 0; i < 50; i++) {
    try { const l = await (await fetch('http://127.0.0.1:' + porta + '/json')).json(); const p = l.find(t => t.type === 'page'); if (p) return p; } catch (e) {}
    await dorme(200);
  }
  throw new Error('chrome não respondeu');
}
function cmd(method, params = {}) { return new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }); }
async function avaliar(expr) {
  const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout: 240000 });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800));
  return r.result.value;
}
try {
  const p = await alvo();
  ws = new WebSocket(p.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const q = pend.get(m.id); pend.delete(m.id); m.error ? q.rej(new Error(m.error.message)) : q.res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEÇÃO: ' + JSON.stringify(m.params.exceptionDetails).slice(0, 600));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 400));
  });
  await cmd('Runtime.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  if (modo === 'iframe') {
    const w = path.join(saida, 'moldura.html');
    fs.writeFileSync(w, '<!DOCTYPE html><meta charset="utf-8"><body style="margin:0"><iframe src="' + pathToFileURL(html).href + '" style="width:1500px;height:900px;border:0"></iframe>');
    await cmd('Page.navigate', { url: pathToFileURL(w).href });
    await dorme(25000);
    const tree = await cmd('Page.getFrameTree');
    const filho = tree.frameTree.childFrames[0].frame.id;
    const iw = await cmd('Page.createIsolatedWorld', { frameId: filho, worldName: 'teste' });
    const r = await cmd('Runtime.evaluate', { expression: fs.readFileSync(testeArq, 'utf8'), contextId: iw.executionContextId, awaitPromise: true, returnByValue: true });
    const shot = await cmd('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(saida, 'iframe.png'), Buffer.from(shot.data, 'base64'));
    console.log(JSON.stringify({ res: r.result.value, exc: r.exceptionDetails, logs }, null, 1));
    throw new Error('fim-iframe');
  }
  await cmd('Page.navigate', { url: pathToFileURL(html).href });
  for (let i = 0; i < 120; i++) { await dorme(500); try { if (await avaliar("document.readyState==='complete' && !!document.querySelector('canvas')")) break; } catch (e) {} }
  await dorme(1500);
  const teste = fs.readFileSync(testeArq, 'utf8');
  const res = await avaliar(teste);
  // grava PNGs devolvidos como dataURL
  if (res && res.pngs) for (const [nome, url] of Object.entries(res.pngs)) { fs.writeFileSync(path.join(saida, nome), Buffer.from(url.split(',')[1], 'base64')); res.pngs[nome] = url.length; }
  const shot = await cmd('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(saida, 'tela.png'), Buffer.from(shot.data, 'base64'));
  console.log(JSON.stringify({ res, logs }, null, 1));
} catch (e) { console.log('FALHA', e.message, logs); }
finally { try { ws && ws.close(); } catch (e) {} ch.kill('SIGKILL'); setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) {} process.exit(0); }, 600); }
