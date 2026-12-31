// Generic close-friend secret story player (code only — no private data here).
// Story data comes from POST /api/secret, which checks the nickname on the
// server and returns short-lived signed photo/video URLs. If the nickname is
// wrong or the API is not configured, this returns null and the normal
// Last Lantern flow continues with no hint that a secret chapter exists.

export async function fetchSecretStory(nickname) {
  if (!nickname) return null;
  try {
    const r = await fetch('/api/secret', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nickname }),
    });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data || !data.ok || !Array.isArray(data.steps) || !data.steps.length) return null;
    return data;
  } catch {
    return null;
  }
}

const el = (tag, text, parent) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (parent) parent.append(e);
  return e;
};

// hooks: { onLetterStart, onLetterEnd } let main.js bring the smiling 3D
// RahMu into view for the final letter, then restore the scene.
export function playSecretStory(story, hooks = {}) {
  return new Promise((resolve) => {
    const steps = story.steps;
    const letter = Array.isArray(story.letter)
      ? story.letter
      : String(story.letter || '').split(/\n+/).filter(Boolean);
    let i = -1, typeTimer=null, autoTimer=null, audioCtx=null; // -1 = intro, 0..steps-1 = memories, steps.length.. = letter
    const total = steps.length + letter.length;

    const root = el('div', '', document.body);
    root.id = 'secretStory';
    const letterBg = Array.isArray(story.letterBg) ? story.letterBg.filter(Boolean) : [];
    const bgBox = el('div', '', root);
    bgBox.className = 'ss-letter-bg';
    const bgImg = el('img', '', bgBox);
    bgImg.alt = '';
    const bgVideo = el('video', '', bgBox);
    bgVideo.playsInline = true; bgVideo.preload = 'auto'; bgVideo.style.display = 'none';
    bgBox.style.display = 'none';
    const frame = el('figure', '', root);
    frame.className = 'ss-frame';
    const media = el('div', '', frame);
    media.className = 'ss-media';
    const caption = el('figcaption', '', frame);
    const shine = el('div', '', frame); shine.className = 'ss-shine';
    const sideL = el('img', '', root); sideL.className = 'ss-side ss-side-left'; sideL.alt = 'Previous memory';
    const sideR = el('img', '', root); sideR.className = 'ss-side ss-side-right'; sideR.alt = 'Next memory';
    const textBox = el('div', '', root);
    textBox.className = 'ss-text';
    const count = el('div', '', textBox);
    count.className = 'ss-count';
    const month = el('div', '', textBox);
    month.className = 'ss-month';
    const title = el('h2', '', textBox);
    const body = el('p', '', textBox);
    const row = el('div', '', root);
    row.className = 'ss-row';
    const back = el('button', 'Back', row);
    back.className = 'ss-back';
    const next = el('button', 'Next memory', row);
    next.className = 'ss-next';

    // Preload the next photo so transitions stay smooth on mobile data.
    const preload = (idx) => {
      const s = steps[idx];
      if (s && s.url && s.type !== 'video') new Image().src = s.url;
    };

    const TRANS = 12;
    const burst = (x, y) => { for (let k = 0; k < 12; k++) { const d = el('div', k % 2 ? '💛' : '✨', document.body); d.className = 'ss-burst'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--x', (Math.random() * 220 - 110) + 'px'); d.style.setProperty('--y', (Math.random() * -220 - 30) + 'px'); setTimeout(() => d.remove(), 1250); } };
    const particleTimer = setInterval(() => { const d = el('div', '', root); d.className = 'ss-particle'; const sz = 3 + Math.random() * 6; d.style.cssText = `left:${Math.random() * 100}%;width:${sz}px;height:${sz}px;animation-duration:${4.5 + Math.random() * 4}s;opacity:.9`; setTimeout(() => d.remove(), 9000); }, 380);
    const thumbFor = (idx) => { const st = steps[idx]; if (!st) return ''; if (st.type !== 'video') return st.url || ''; const near = steps[idx - 1] && steps[idx - 1].type !== 'video' ? steps[idx - 1] : steps[idx + 1]; return (near && near.url) || letterBg[0] || ''; };
    const updateSides = () => {
      if (i < 0) { sideL.style.display = sideR.style.display = 'none'; return; }
      if (i < steps.length) {
        const l = thumbFor(i - 1), r = thumbFor(i + 1);
        sideL.style.display = l ? '' : 'none'; if (l) sideL.src = l;
        sideR.style.display = r ? '' : 'none'; if (r) sideR.src = r;
      } else if (letterBg.length) {
        const li = i - steps.length;
        sideL.style.display = li > 0 ? '' : 'none'; sideL.src = letterBg[(li - 1 + letterBg.length) % letterBg.length];
        sideR.style.display = li < letter.length - 1 ? '' : 'none'; sideR.src = letterBg[(li + 1) % letterBg.length];
      } else sideL.style.display = sideR.style.display = 'none';
    };
    const applyTrans = (node, idx) => { node.classList.remove('ss-anim', ...Array.from({length: TRANS}, (_, k) => 'ss-t' + k)); void node.offsetWidth; node.classList.add('ss-anim', 'ss-t' + (((idx % TRANS) + TRANS) % TRANS)); if (node === frame) setTimeout(() => node.classList.remove('ss-anim', ...Array.from({length: TRANS}, (_, k) => 'ss-t' + k)), 3300); };

    function setMedia(step) {
      media.textContent = '';
      if (!step || !step.url) return;
      if (step.type === 'video') {
        const v = el('video', '', media);
        v.src = step.url;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
      } else {
        const img = el('img', '', media);
        img.src = step.url;
        img.alt = step.title || 'Memory';
      }
      // Optional per-step slow zoom (data-driven): start at scale 1, then
      // ease to the stored scale around the stored origin over 3.5s.
      const zoom = Number(step.zoom);
      if (zoom && zoom > 1) {
        const node = media.firstChild;
        node.style.transformOrigin = step.origin || '50% 50%';
        node.style.transform = 'scale(1)';
        node.style.transition = 'transform 3.5s ease';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          node.style.transform = `scale(${zoom})`;
        }));
      }
    }

    function render() { updateSides();
      root.classList.toggle('ss-letter', i >= steps.length);
      root.classList.toggle('ss-intro', i === -1);
      back.style.visibility = i <= -1 ? 'hidden' : 'visible';
      if (i === -1) {
        // Dark, quiet transition after the fireworks.
        bgBox.style.display = 'none';
        frame.style.display = 'none';
        count.textContent = '';
        month.textContent = 'WAIT...';
        title.textContent = story.name ? `Wait... ${story.name}.` : 'Wait...';
        body.textContent = 'You thought this was finished? This lantern was not empty.';
        next.textContent = 'Open our 2026';
        return;
      }
      if (i < steps.length) {
        const s = steps[i];
        bgBox.style.display = 'none';
        frame.style.display = '';
        setMedia(s);
        caption.textContent = (s.title || '').toLowerCase();
        count.textContent = `${(s.month || 'MEMORY').toUpperCase()} • ${i + 1} / ${steps.length}`;
        month.textContent = '';
        title.textContent = s.title || '';
        body.textContent = s.text || '';
        next.textContent = i === steps.length - 1 ? 'One last thing 💌' : 'Next memory';
        // Professional motion: slide + scale + alternating polaroid tilt,
        // golden shine sweep (CSS), gentle float (CSS), text fade-up.
        frame.style.setProperty('--tilt', i % 2 ? '1.6deg' : '-1.6deg');
        frame.style.transform = '';
        applyTrans(frame, i);
        shine.classList.remove('ss-go'); void shine.offsetWidth; shine.classList.add('ss-go');
        textBox.classList.remove('ss-fade');
        void textBox.offsetWidth;
        textBox.classList.add('ss-fade');
        preload(i + 1);
        return;
      }
      // Final letter: sentences one after another over the smiling 3D RahMu.
      const li = i - steps.length;
      frame.style.display = 'none';
      if (letterBg.length) {
        bgBox.style.display = '';
        const src = letterBg[li % letterBg.length];
        const isVideo = /\.mp4(\?|$)/i.test(src);
        if (isVideo) {
          bgImg.style.display = 'none'; bgVideo.style.display = '';
          bgVideo.loop = true;
          if (bgVideo.getAttribute('src') !== src) { bgVideo.src = src; bgVideo.muted = false; bgVideo.currentTime = 0; bgVideo.play().catch(() => { bgVideo.muted = true; bgVideo.play().catch(() => {}); }); }
          else if (bgVideo.paused || bgVideo.ended) { bgVideo.currentTime = 0; bgVideo.play().catch(() => {}); }
        } else {
          bgVideo.style.display = 'none'; bgVideo.pause(); bgImg.style.display = '';
          if (bgImg.getAttribute('src') !== src) { bgImg.src = src; applyTrans(bgImg, li); }
        }
      }
      count.textContent = `FOR YOU • ${li + 1} / ${letter.length}`;
      month.textContent = '';
      title.textContent = '';
      body.textContent = '';
      next.textContent = li === letter.length - 1 ? 'Happy New Year ❤️' : 'Next sentence';
      // Typing effect with soft tick sound, then auto-move to next sentence.
      const full = letter[li]; let pos = 0;
      const tick = () => { try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = 880; g.gain.setValueAtTime(.015, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + .04);
        o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + .045);
      } catch {} };
      typeTimer = setInterval(() => {
        pos++; body.textContent = full.slice(0, pos);
        if (full[pos-1] !== ' ') tick();
        if (pos >= full.length) { clearInterval(typeTimer);
          autoTimer = setTimeout(() => go(i + 1), li === letter.length - 1 ? 3200 : 1900); }
      }, 38);
    }

    function go(n) { clearInterval(typeTimer); clearTimeout(autoTimer);
      const wasLetter = i >= steps.length;
      i = Math.max(-1, Math.min(total, n));
      const isLetter = i >= steps.length && i < total;
      if (isLetter && !wasLetter && !letterBg.length && hooks.onLetterStart) hooks.onLetterStart();
      if (i === -1 && hooks.onIntroStart) hooks.onIntroStart();
      if (i >= total) {
        if (hooks.onLetterEnd) hooks.onLetterEnd();
        clearInterval(particleTimer); try { bgVideo.pause(); } catch {}
        root.classList.add('ss-out');
        setTimeout(() => { root.remove(); resolve(); }, 650);
        return;
      }
      render();
    }

    next.onclick = () => go(i + 1);
    back.onclick = () => go(i - 1);
    sideL.onclick = (e) => { e.stopPropagation(); burst(e.clientX, e.clientY); go(i - 1); };
    sideR.onclick = (e) => { e.stopPropagation(); burst(e.clientX, e.clientY); go(i + 1); };
    let dragStart = null, dragged = false;
    frame.addEventListener('pointerdown', (e) => { dragStart = [e.clientX, e.clientY]; dragged = false; });
    frame.addEventListener('pointermove', (e) => { if (!dragStart) return; const dx = e.clientX - dragStart[0], dy = e.clientY - dragStart[1]; if (Math.abs(dx) + Math.abs(dy) > 14) { dragged = true; frame.style.animation = 'none'; frame.style.transform = `rotateY(${Math.max(-22, Math.min(22, dx / 6))}deg) rotateX(${Math.max(-16, Math.min(16, -dy / 6))}deg) scale(1.03)`; } });
    const endDrag = () => { dragStart = null; frame.style.transform = ''; frame.style.animation = ''; };
    frame.addEventListener('pointerup', endDrag); frame.addEventListener('pointercancel', endDrag);
    frame.onclick = (e) => { burst(e.clientX, e.clientY); if (dragged) { dragged = false; return; } go(i + 1); };
    if (hooks.onIntroStart) hooks.onIntroStart();
    render();
    requestAnimationFrame(() => root.classList.add('ss-show'));
    preload(0);
  });
}
