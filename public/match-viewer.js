'use strict';
// Fluid match viewer: high-FPS canvas pitch, full watch or highlights, smooth time flow.
// Enhances existing fdLive / interactive match without replacing the engine.

(function() {
  let viewer = null;
  let raf = null;
  let lastTime = 0;
  const TARGET_FPS = 60;
  const FRAME = 1000 / TARGET_FPS;

  function createViewer(match) {
    const container = document.getElementById('app') || document.body;
    let canvas = document.getElementById('fdMatchCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fdMatchCanvas';
      canvas.width = 900;
      canvas.height = 560;
      canvas.style.cssText = 'max-width:100%;background:#1a3a2a;border-radius:12px;display:block;margin:12px auto;';
      const wrap = document.createElement('div');
      wrap.id = 'fdMatchViewer';
      wrap.style.cssText = 'text-align:center;padding:10px;';
      wrap.innerHTML = `
        <div style="margin-bottom:8px;">
          <button id="fdViewFull">Tam izle</button>
          <button id="fdViewHighlights">Önemli anlar</button>
          <button id="fdViewPause">Duraklat</button>
          <span id="fdViewSpeed" style="margin-left:12px;">Hız: 1x</span>
          <span id="fdViewMinute" style="margin-left:12px;">0'</span>
        </div>
      `;
      wrap.appendChild(canvas);
      container.prepend(wrap);
    }
    const ctx = canvas.getContext('2d');
    return { canvas, ctx, match, mode: 'highlights', paused: false, speed: 1, minute: 0, events: match.events || [] };
  }

  function drawPitch(ctx, w, h) {
    ctx.fillStyle = '#1e4d32';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffffaa';
    ctx.lineWidth = 2;
    // Outer
    ctx.strokeRect(40, 30, w - 80, h - 60);
    // Halfway
    ctx.beginPath();
    ctx.moveTo(w / 2, 30);
    ctx.lineTo(w / 2, h - 30);
    ctx.stroke();
    // Center circle
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 60, 0, Math.PI * 2);
    ctx.stroke();
    // Penalty areas
    ctx.strokeRect(40, h / 2 - 80, 100, 160);
    ctx.strokeRect(w - 140, h / 2 - 80, 100, 160);
  }

  function drawPlayers(ctx, match, progress) {
    if (!match || !match.sides) return;
    const w = ctx.canvas.width, h = ctx.canvas.height;
    match.sides.forEach((side, si) => {
      const color = si === 0 ? '#53d6a1' : '#f2ba68';
      const baseX = si === 0 ? 120 : w - 120;
      (side.line || []).forEach((id, i) => {
        const p = side.players && side.players[id];
        if (!p) return;
        const y = 80 + (i % 11) * 38;
        const x = baseX + Math.sin(progress * 0.05 + i) * 18;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '10px system-ui';
        ctx.fillText((p.name || '').split(' ')[0].slice(0, 6), x - 14, y - 12);
      });
    });
  }

  function drawBall(ctx, progress) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const x = w / 2 + Math.sin(progress * 0.08) * 180;
    const y = h / 2 + Math.cos(progress * 0.06) * 80;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function render(ts) {
    if (!viewer || viewer.paused) {
      raf = requestAnimationFrame(render);
      return;
    }
    if (ts - lastTime < FRAME) {
      raf = requestAnimationFrame(render);
      return;
    }
    lastTime = ts;
    const { ctx, canvas, match } = viewer;
    const progress = (viewer.minute || 0) * 2 + ts * 0.01;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPitch(ctx, canvas.width, canvas.height);
    drawPlayers(ctx, match, progress);
    drawBall(ctx, progress);
    // Advance simulated minute smoothly
    if (viewer.mode === 'full') {
      viewer.minute = Math.min(90, (viewer.minute || 0) + 0.015 * viewer.speed);
    } else {
      // Highlights: jump to next important event
      const next = (match.events || []).find(e => e.minute > viewer.minute && ['goal','red','penalty'].includes(e.kind));
      if (next && viewer.minute < next.minute - 0.5) {
        viewer.minute += 0.4 * viewer.speed;
      } else if (next) {
        viewer.minute = next.minute;
      } else {
        viewer.minute = Math.min(90, viewer.minute + 0.08 * viewer.speed);
      }
    }
    const minEl = document.getElementById('fdViewMinute');
    if (minEl) minEl.textContent = Math.floor(viewer.minute) + "'";
    raf = requestAnimationFrame(render);
  }

  function startViewer(match) {
    stopViewer();
    viewer = createViewer(match);
    document.getElementById('fdViewFull')?.addEventListener('click', () => { viewer.mode = 'full'; });
    document.getElementById('fdViewHighlights')?.addEventListener('click', () => { viewer.mode = 'highlights'; });
    document.getElementById('fdViewPause')?.addEventListener('click', () => { viewer.paused = !viewer.paused; });
    lastTime = 0;
    raf = requestAnimationFrame(render);
    console.log('[FD Match Viewer] started, mode:', viewer.mode);
  }

  function stopViewer() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    const el = document.getElementById('fdMatchViewer');
    if (el) el.remove();
    viewer = null;
  }

  // Hook into existing live match if present
  const origCreate = window.fdCreateMatch;
  if (typeof origCreate === 'function') {
    window.fdCreateMatch = function(a, b, interactive) {
      const m = origCreate(a, b, interactive);
      if (interactive) setTimeout(() => startViewer(m), 100);
      return m;
    };
  }

  window.fdStartMatchViewer = startViewer;
  window.fdStopMatchViewer = stopViewer;
  console.log('[FD Match Viewer] module ready');
})();
