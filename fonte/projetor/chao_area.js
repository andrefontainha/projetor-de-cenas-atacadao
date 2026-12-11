// ---------- chão preenchido: a filled floor on screen so you always see where the ground is ----------
// A soft-edged disc under everything (shadows still land on it). It is left out of every PNG
// (Exportar PNG, PNG de cada objeto) unless "Chão no PNG" is on in the Imagem bar.
const chaoArea = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#fff'); gr.addColorStop(0.75, '#555'); gr.addColorStop(1, '#000');   // solid in the middle, fades to the horizon
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const mat = new THREE.MeshBasicMaterial({ color: 0xdddddd, alphaMap: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false });
  const m = new THREE.Mesh(new THREE.CircleGeometry(400, 128), mat);
  m.rotation.x = -Math.PI / 2; m.position.y = -0.012; m.renderOrder = -2;
  m.name = 'Chão preenchido (só na tela)';
  scene.add(m);
  return m;
})();
function chaoCor() {                                   // a little darker than the stage in light mode, lighter in dark mode
  // any CSS colour (color-mix, rgba, color()) read through a 1-px canvas, over the page background
  const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); px.canvas.width = px.canvas.height = 1;
  px.fillStyle = getComputedStyle(document.body).backgroundColor || '#888'; px.fillRect(0, 0, 1, 1);
  px.fillStyle = isDark() ? '#090b12' : '#e9ecf3'; px.fillRect(0, 0, 1, 1);
  px.fillStyle = getComputedStyle(stage).backgroundColor || '#eeeeee'; px.fillRect(0, 0, 1, 1);
  const d = px.getImageData(0, 0, 1, 1).data;
  const c = new THREE.Color(d[0] / 255, d[1] / 255, d[2] / 255).convertSRGBToLinear();
  const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s * 0.6, isDark() ? Math.min(1, hsl.l + 0.07) : Math.max(0, hsl.l - 0.09));
  chaoArea.material.color.copy(c);
}
chaoCor();
document.getElementById('t-dark').addEventListener('click', () => setTimeout(chaoCor, 30));

// "Mostrar chão" button: turns the filled floor on/off on screen (remembered)
let chaoNaTela = true;
try { chaoNaTela = localStorage.getItem('carrinho.chaoTela') !== '0'; } catch (e) {}
chaoArea.visible = chaoNaTela;

// "Chão no PNG" button, next to "Fundo transparente"
let chaoNoPNG = false;
try { chaoNoPNG = localStorage.getItem('carrinho.chaoPNG') === '1'; } catch (e) {}
{
  const b = document.createElement('button');
  b.id = 's-chao'; b.title = 'Levar o chão preenchido para o PNG exportado (desligado: o chão aparece só na tela)';
  b.textContent = 'Chão no PNG';
  press(b, chaoNoPNG);
  const t = document.createElement('button');
  t.id = 's-chaotela'; t.title = 'Mostrar ou esconder o chão preenchido na tela';
  t.textContent = 'Mostrar chão';
  press(t, chaoNaTela);
  document.getElementById('s-transp').after(t, b);
  const sync = () => { press(t, chaoNaTela); press(b, chaoNoPNG && chaoNaTela); b.disabled = !chaoNaTela; chaoArea.visible = chaoNaTela; };
  t.addEventListener('click', () => { chaoNaTela = !chaoNaTela; try { localStorage.setItem('carrinho.chaoTela', chaoNaTela ? '1' : '0'); } catch (e) {} sync(); });
  b.addEventListener('click', () => { chaoNoPNG = !chaoNoPNG; try { localStorage.setItem('carrinho.chaoPNG', chaoNoPNG ? '1' : '0'); } catch (e) {} sync(); });
  sync();
}
// every PNG goes through grabPNG(): hide the floor just for that render
{ const _g = grabPNG; grabPNG = function () { const v = chaoArea.visible; if (!chaoNoPNG) chaoArea.visible = false; try { return _g.apply(this, arguments); } finally { chaoArea.visible = v; } }; }
