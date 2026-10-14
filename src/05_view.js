// =====================================================================================
// §5 VIEW — letterboxed 1280x720 logical space, DPR-aware
// =====================================================================================
const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');   // swapped briefly by drawTinted()
const View = { scale: 1, offX: 0, offY: 0, dpr: 1, cssW: 0, cssH: 0, staticDirty: true };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = window.innerWidth, h = window.innerHeight;
  View.dpr = dpr; View.cssW = w; View.cssH = h;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  View.scale = Math.min(w / CONFIG.view.w, h / CONFIG.view.h);
  View.offX = (w - CONFIG.view.w * View.scale) / 2;
  View.offY = (h - CONFIG.view.h * View.scale) / 2;
  View.staticDirty = true;
}
window.addEventListener('resize', resize);
resize();

