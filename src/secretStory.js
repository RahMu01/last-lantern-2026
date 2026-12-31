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
    let i = -1; // -1 = intro, 0..steps-1 = memories, steps.length.. = letter
    const total = steps.length + letter.length;

    const root = el('div', '', document.body);
    root.id = 'secretStory';
    const frame = el('figure', '', root);
    frame.className = 'ss-frame';
    const media = el('div', '', frame);
    media.className = 'ss-media';
    const caption = el('figcaption', '', frame);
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
    }

    function render() {
      root.classList.toggle('ss-letter', i >= steps.length);
      back.style.visibility = i <= -1 ? 'hidden' : 'visible';
      if (i === -1) {
        // Dark, quiet transition after the fireworks.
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
        frame.style.display = '';
        setMedia(s);
        caption.textContent = (s.title || '').toLowerCase();
        count.textContent = `${(s.month || 'MEMORY').toUpperCase()} • ${i + 1} / ${steps.length}`;
        month.textContent = (s.month || '').toUpperCase();
        title.textContent = s.title || '';
        body.textContent = s.text || '';
        next.textContent = i === steps.length - 1 ? 'One last thing 💌' : 'Next memory';
        // Professional motion: slide + scale + alternating polaroid tilt,
        // golden shine sweep (CSS), gentle float (CSS), text fade-up.
        frame.classList.remove('ss-in');
        void frame.offsetWidth; // restart animation
        frame.style.setProperty('--tilt', i % 2 ? '1.6deg' : '-1.6deg');
        frame.classList.add('ss-in');
        textBox.classList.remove('ss-fade');
        void textBox.offsetWidth;
        textBox.classList.add('ss-fade');
        preload(i + 1);
        return;
      }
      // Final letter: sentences one after another over the smiling 3D RahMu.
      const li = i - steps.length;
      frame.style.display = 'none';
      count.textContent = `FOR YOU • ${li + 1} / ${letter.length}`;
      month.textContent = '';
      title.textContent = '';
      body.textContent = '';
      letter[li].split(' ').forEach((w, j) => {
        const s = el('span', w + ' ', body);
        s.className = 'ss-word';
        s.style.animationDelay = `${j * 70}ms`;
      });
      next.textContent = li === letter.length - 1 ? 'Happy New Year ❤️' : 'Next sentence';
    }

    function go(n) {
      const wasLetter = i >= steps.length;
      i = Math.max(-1, Math.min(total, n));
      const isLetter = i >= steps.length && i < total;
      if (isLetter && !wasLetter && hooks.onLetterStart) hooks.onLetterStart();
      if (i >= total) {
        if (hooks.onLetterEnd) hooks.onLetterEnd();
        root.classList.add('ss-out');
        setTimeout(() => { root.remove(); resolve(); }, 650);
        return;
      }
      render();
    }

    next.onclick = () => go(i + 1);
    back.onclick = () => go(i - 1);
    frame.onclick = () => go(i + 1);
    render();
    requestAnimationFrame(() => root.classList.add('ss-show'));
    preload(0);
  });
}
