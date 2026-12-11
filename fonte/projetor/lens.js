// ---------- camera lenses (full-frame equivalent, long side = 36 mm) ----------
const LENSES = [
  { f: 0, nome: 'Fisheye', desc: 'olho de peixe · 160°' },
  { f: 12, desc: 'ultra grande-angular' },
  { f: 14, desc: 'ultra grande-angular' },
  { f: 18, desc: 'grande-angular' },
  { f: 24, desc: 'grande-angular' },
  { f: 28, desc: 'grande-angular' },
  { f: 30, desc: 'grande-angular leve' },
  { f: 35, desc: 'grande-angular leve' },
  { f: 50, desc: 'normal (olho humano)' },
  { f: 70, desc: 'meia tele' },
  { f: 85, desc: 'retrato' },
  { f: 100, desc: 'meia tele' },
  { f: 135, desc: 'teleobjetiva' },
  { f: 200, desc: 'tele longa' },
];
const FISH_MAX = 80 * Math.PI / 180;          // half-angle at the image corner (160° diagonal)
const lensIdx = () => state.lente;
const isFish = () => LENSES[state.lente].f === 0 && !grid.locked;
// camera distance factor: longer lens, camera further away, so the cart keeps about the same size
const lensDist = () => (LENSES[state.lente].f === 0 ? 0.42 : LENSES[state.lente].f / 35);
function lensFov() {
  if (grid.locked) return;
  const a = camera.aspect, L = LENSES[state.lente];
  if (L.f === 0) camera.fov = 2 * Math.atan(Math.tan(FISH_MAX) / Math.sqrt(a * a + 1)) * 180 / Math.PI;
  else camera.fov = 2 * Math.atan(18 / (L.f * Math.max(a, 1))) * 180 / Math.PI;
}
const lensInp = document.querySelector('#r-lens input'), lensOut = document.querySelector('#r-lens output');
lensInp.max = LENSES.length - 1;
function lensLabel() {
  const L = LENSES[state.lente];
  lensOut.textContent = (L.f ? L.f + ' mm' : L.nome) + ' · ' + L.desc;
}
function setLens(i, dolly = true) {
  if (grid.locked) setLock(false);
  const before = lensDist();
  state.lente = i; lensInp.value = i; lensLabel();
  document.querySelectorAll('button[data-lens]').forEach(b => press(b, +b.dataset.lens === LENSES[i].f));
  lensFov(); camera.updateProjectionMatrix();
  if (dolly) {
    tween = null;
    const off = camera.position.clone().sub(controls.target);
    off.setLength(off.length() * lensDist() / before);
    camera.position.copy(controls.target).add(off);
  }
}
lensInp.addEventListener('input', () => setLens(+lensInp.value));
document.querySelectorAll('button[data-lens]').forEach(b => b.addEventListener('click', () => setLens(LENSES.findIndex(L => L.f === +b.dataset.lens))));

// fisheye: render a very wide perspective into a target, then remap it with an equidistant lens
let fishRT = null, fishScene = null, fishCam = null, fishMat = null;
const _sz = new THREE.Vector2();
function renderFrame() {
  gridTick(); gizmoTick(); thumbsTick();
  if (!isFish()) { renderer.render(scene, camera); return; }
  renderer.getDrawingBufferSize(_sz);
  const k = Math.min(1.6, 4096 / Math.max(_sz.x, _sz.y));
  const rw = Math.round(_sz.x * k), rh = Math.round(_sz.y * k);
  if (!fishRT) {
    fishRT = new THREE.WebGLRenderTarget(rw, rh, { samples: 4, type: THREE.HalfFloatType });
    fishMat = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: fishRT.texture }, aspect: { value: 1 }, tmax: { value: FISH_MAX } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float aspect; uniform float tmax; varying vec2 vUv;
        void main(){
          vec2 p = vUv - 0.5;
          float rn = length(p * vec2(aspect, 1.0)) / (0.5 * length(vec2(aspect, 1.0)));
          float s = rn < 1e-4 ? tmax / tan(tmax) : tan(rn * tmax) / (rn * tan(tmax));
          gl_FragColor = texture2D(tDiffuse, 0.5 + p * s);
          #include <colorspace_fragment>
        }`,
      depthTest: false, depthWrite: false,
    });
    fishScene = new THREE.Scene();
    fishScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fishMat));
    fishCam = new THREE.Camera();
  }
  if (fishRT.width !== rw || fishRT.height !== rh) fishRT.setSize(rw, rh);
  fishMat.uniforms.aspect.value = _sz.x / _sz.y;
  renderer.setRenderTarget(fishRT); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(fishScene, fishCam);
}
lensLabel();
