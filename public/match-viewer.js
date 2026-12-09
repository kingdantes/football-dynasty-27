'use strict';
// Fluid match viewer with canvas animation effects (goals, cards, movement).

(function() {
  let viewer = null;
  let raf = null;
  let lastTime = 0;
  const TARGET_FPS = 60;
  const FRAME = 1000 / TARGET_FPS;

  function createViewer(match) {
    const container = document.getElementById('app') || document.body;
    let existing = document.getElementById('fdMatchViewer');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.id = 'fdMatchViewer';
    wrap.style.cssText = 'text-align:center;padding:10px;background:#0c1119;border-radius:12px;margin:8px 0;';
    wrap.innerHTML = `
      <div style="margin-bottom:8px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;">
        <button id="fdViewFull">Tam izle</button>
        <button id="fdViewHighlights">Önemli anlar</button>
        <button id="fdViewPause">Duraklat</button>
        <span id="fdViewSpeed">Hız: 1x</span>
        <span id="fdViewMinute" style="font-weight:bold;color:#53d6a1;">0'</span>
        <span id="fdViewScore" style="margin-left:12px;font-size:18px;">0 - 0</span>
      </div>
      <canvas id="fdMatchCanvas" width="900" height="520" style="max-width:100%;background:#1a3a2a;border-radius:10px;"></canvas>
    `;
    container.prepend(wrap);
    const canvas = wrap.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    return {
      canvas, ctx, match,
      mode: 'highlights', paused: false, speed: 1, minute: 0,
      events: [...(match.events || [])],
      goalAnim: null, cardAnim: null, shake: 0,
      score: [0, 0]
    };
  }

  function drawPitch(ctx, w, h) {
    ctx.fillStyle = '#1e4d32';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 40, w - 100, h - 80);
    ctx.beginPath();
    ctx.moveTo(w / 2, 40); ctx.lineTo(w / 2, h - 40); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 55, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(50, h / 2 - 70, 90, 140);
    ctx.strokeRect(w - 140, h / 2 - 70, 90, 140);
  }

  function drawPlayers(ctx, match, t) {
    if (!match?.sides) return;
    const w = ctx.canvas.width, h = ctx.canvas.height;
    match.sides.forEach((side, si) => {
      const color = si === 0 ? '#53d6a1' : '#f2ba68';
      const baseX = si === 0 ? 140 : w - 140;
      (side.line || []).slice(0, 11).forEach((id, i) => {
        const p = side.players?.[id];
        if (!p) return;
        const y = 70 + (i * 36);
        const x = baseX + Math.sin(t * 0.04 + i * 0.7) * 22;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '9px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText((p.name || '?').split(' ')[0].slice(0, 7), x, y - 12);
      });
    });
  }

  function drawBall(ctx, t, goalAnim) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    let x = w / 2 + Math.sin(t * 0.07) * 200;
    let y = h / 2 + Math.cos(t * 0.05) * 90;
    if (goalAnim) {
      const p = Math.min(1, goalAnim.t);
      const targetX = goalAnim.team === 0 ? w - 80 : 80;
      x = x + (targetX - x) * p;
      y = h / 2 + Math.sin(p * Math.PI) * -40;
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawGoalEffect(ctx, anim) {
    if (!anim || anim.t > 1) return;
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const alpha = anim.t < 0.3 ? anim.t / 0.3 : 1 - (anim.t - 0.3) / 0.7;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 64px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('GOL!', w / 2, h / 2 - 20);
    // Net shake
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    const netX = anim.team === 0 ? w - 90 : 60;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const yy = h / 2 - 50 + i * 18 + Math.sin(anim.t * 20 + i) * 4;
      ctx.moveTo(netX, yy);
      ctx.lineTo(netX + 30, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCardEffect(ctx, anim) {
    if (!anim || anim.t > 1) return;
    const w = ctx.canvas.width;
    ctx.save();
    ctx.globalAlpha = 1 - anim.t;
    ctx.fillStyle = anim.kind === 'red' ? '#e53935' : '#fdd835';
    ctx.fillRect(w / 2 - 30, 60, 60, 80);
    ctx.restore();
  }

  function processEvents(viewer) {
    const nowMin = viewer.minute;
    const pending = viewer.events.filter(e => e.minute <= nowMin + 0.2 && !e._shown);
    pending.forEach(e => {
      e._shown = true;
      if (e.kind === 'goal') {
        viewer.goalAnim = { t: 0, team: e.team === viewer.match.sides[0].id ? 0 : 1 };
        viewer.shake = 8;
        if (e.team === viewer.match.sides[0].id) viewer.score[0]++;
        else viewer.score[1]++;
      }
      if (e.kind === 'yellow' || e.kind === 'red') {
        viewer.cardAnim = { t: 0, kind: e.kind };
      }
    });
  }

  function render(ts) {
    if (!viewer) return;
    if (viewer.paused) { raf = requestAnimationFrame(render); return; }
    if (ts - lastTime < FRAME) { raf = requestAnimationFrame(render); return; }
    lastTime = ts;

    const { ctx, canvas } = viewer;
    const t = ts * 0.001;
    // Advance time
    if (viewer.mode === 'full') {
      viewer.minute = Math.min(90, viewer.minute + 0.012 * viewer.speed);
    } else {
      const nextImp = viewer.events.find(e => !e._shown && ['goal','red'].includes(e.kind) && e.minute > viewer.minute);
      if (nextImp && viewer.minute < nextImp.minute - 1) viewer.minute += 0.35 * viewer.speed;
      else viewer.minute = Math.min(90, viewer.minute + 0.06 * viewer.speed);
    }
    processEvents(viewer);

    // Update anims
    if (viewer.goalAnim) viewer.goalAnim.t += 0.018;
    if (viewer.cardAnim) viewer.cardAnim.t += 0.025;
    if (viewer.shake > 0) viewer.shake *= 0.85;

    ctx.save();
    if (viewer.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * viewer.shake, (Math.random() - 0.5) * viewer.shake);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPitch(ctx, canvas.width, canvas.height);
    drawPlayers(ctx, viewer.match, t);
    drawBall(ctx, t, viewer.goalAnim);
    drawGoalEffect(ctx, viewer.goalAnim);
    drawCardEffect(ctx, viewer.cardAnim);
    ctx.restore();

    const minEl = document.getElementById('fdViewMinute');
    const scoreEl = document.getElementById('fdViewScore');
    if (minEl) minEl.textContent = Math.floor(viewer.minute) + "'";
    if (scoreEl) scoreEl.textContent = viewer.score[0] + ' - ' + viewer.score[1];

    if (viewer.goalAnim && viewer.goalAnim.t > 1.2) viewer.goalAnim = null;
    if (viewer.cardAnim && viewer.cardAnim.t > 1) viewer.cardAnim = null;

    raf = requestAnimationFrame(render);
  }

  function startViewer(match) {
    stopViewer();
    viewer = createViewer(match || { sides: [], events: [] });
    document.getElementById('fdViewFull').onclick = () => viewer.mode = 'full';
    document.getElementById('fdViewHighlights').onclick = () => viewer.mode = 'highlights';
    document.getElementById('fdViewPause').onclick = () => viewer.paused = !viewer.paused;
    lastTime = 0;
    raf = requestAnimationFrame(render);
  }

  function stopViewer() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    const el = document.getElementById('fdMatchViewer');
    if (el) el.remove();
    viewer = null;
  }

  // Auto-hook interactive matches
  const orig = window.fdCreateMatch;
  if (typeof orig === 'function') {
    window.fdCreateMatch = function(a, b, interactive) {
      const m = orig(a, b, interactive);
      if (interactive) setTimeout(() => startViewer(m), 50);
      return m;
    };
  }

  window.fdStartMatchViewer = startViewer;
  window.fdStopMatchViewer = stopViewer;
  // Richer event visuals
  function drawCornerFlag(ctx, side) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const x = side === 0 ? w - 60 : 60;
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x + 18, 58);
    ctx.lineTo(x, 66);
    ctx.fill();
  }

  function drawSubArrow(ctx) {
    ctx.save();
    ctx.strokeStyle = '#53d6a1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 40);
    ctx.lineTo(140, 40);
    ctx.lineTo(130, 32);
    ctx.moveTo(140, 40);
    ctx.lineTo(130, 48);
    ctx.stroke();
    ctx.restore();
  }

  // Override processEvents for more kinds
  const origProcess = processEvents;
  processEvents = function(v) {
    origProcess(v);
    const now = v.minute;
    v.events.filter(e => e.minute <= now + 0.3 && !e._vis).forEach(e => {
      e._vis = true;
      if (e.kind === 'corner') v.cornerFlash = 40;
      if (e.kind === 'sub') v.subFlash = 50;
      if (e.kind === 'offside') v.offsideFlash = 30;
    });
  };

  console.log('[FD Match Viewer] with canvas effects ready');
})();

// Stronger integration with existing live match system
(function enhanceLiveHook() {
  function tryAttach() {
    if (typeof fdLive !== 'undefined' && fdLive && !document.getElementById('fdMatchViewer')) {
      if (typeof fdStartMatchViewer === 'function') fdStartMatchViewer(fdLive);
    }
  }
  // Poll lightly while a live match might be active
  setInterval(tryAttach, 1500);
  // Also wrap common live start points if they exist
  ['fdLiveStart', 'startLiveMatch', 'fdWatchMatch'].forEach(name => {
    if (typeof window[name] === 'function') {
      const orig = window[name];
      window[name] = function(...args) {
        const res = orig.apply(this, args);
        setTimeout(tryAttach, 200);
        return res;
      };
    }
  });
  console.log('[FD Match Viewer] live hook active');
})();
