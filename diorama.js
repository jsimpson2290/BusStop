"use strict";
// Diorama look for Paper Town School Bus. Load AFTER game.js.
(() => {
  const world = document.getElementById('world');

  // Miniature focus (blurred top and bottom) plus warm afternoon light.
  const style = document.createElement('style');
  style.textContent = `
  .dio{position:absolute;inset:0;pointer-events:none}
  .dio-blur{-webkit-backdrop-filter:blur(2.5px) saturate(1.15);backdrop-filter:blur(2.5px) saturate(1.15);
    -webkit-mask-image:linear-gradient(#000 0,transparent 24%,transparent 76%,#000 100%);
    mask-image:linear-gradient(#000 0,transparent 24%,transparent 76%,#000 100%)}
  .dio-light{background:
    radial-gradient(ellipse at 30% 25%,#fff3c633,transparent 55%),
    radial-gradient(ellipse at center,transparent 58%,#4a321866 100%)}`;
  document.head.append(style);
  const blur = document.createElement('div');
  blur.className = 'dio dio-blur';
  const light = document.createElement('div');
  light.className = 'dio dio-light';
  blur.hidden = light.hidden = true;
  world.after(blur, light);

  // Country Roads only.
  const baseDraw = draw;
  const showEffect = () => { blur.hidden = light.hidden = !isFarmPilot(); };

  // Soft dust puffs behind the bus while it drives.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let puffs = [], lastT = 0, lastPuff = 0, lastLevel = -1;
  draw = function (t) {
    baseDraw(t);
    showEffect();
    if (still || !isFarmPilot()) { puffs = []; return; }
    if (!state || !vw || bookOpen) return;
    if (level !== lastLevel) { puffs = []; lastLevel = level; }
    const dt = Math.min(Math.max(t - lastT, 0), 0.1);
    lastT = t;

    const p = position();
    if (state.from != null && active && Math.abs(t - lastPuff) > 0.07) {
      lastPuff = t;
      const a = p.angle ?? 0;
      puffs.push({
        x: p.x - Math.cos(a) * 58 + (Math.random() - 0.5) * 16,
        y: p.y - Math.sin(a) * 58 + (Math.random() - 0.5) * 16,
        age: 0
      });
    }
    puffs = puffs.filter(q => (q.age += dt) < 0.7);

    const { left, top } = cameraOffset();
    ctx.save();
    ctx.setTransform(pxRatio, 0, 0, pxRatio, 0, 0);
    ctx.scale(zoom, zoom);
    ctx.translate(-left, -top);
    for (const q of puffs) {
      const k = q.age / 0.7;
      ctx.globalAlpha = 0.55 * (1 - k);
      ellipse(ctx, q.x, q.y - k * 10, 6 + k * 12, 5 + k * 9, '#f3e6c4', null);
    }
    ctx.restore();
  };
})();
