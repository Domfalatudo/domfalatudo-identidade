const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

function ready(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn);
  } else {
    fn();
  }
}

function splitWords(el) {
  const text = el.textContent.trim();
  const words = text.split(/\s+/);
  el.textContent = '';
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'palavra';
    span.style.setProperty('--i', index);
    span.textContent = word;
    el.appendChild(span);
    if (index < words.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
  });
}

function splitLetters(el) {
  const text = el.textContent;
  el.textContent = '';
  [...text].forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'letra';
    span.style.setProperty('--i', index);
    span.textContent = char === ' ' ? '\u00A0' : char;
    el.appendChild(span);
  });
}

function initTypewriter() {
  const items = document.querySelectorAll('[data-typewriter]');
  items.forEach((el) => {
    const full = el.dataset.typewriter || el.textContent.trim();
    el.textContent = full;
    el.classList.add('typewriter-pronto');
    if (reduceMotion) return;
    el.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'cursor-digitacao';
    cursor.setAttribute('aria-hidden', 'true');
    el.appendChild(cursor);
    let i = 0;
    const speed = Number(el.dataset.typewriterSpeed || 28);
    const start = () => {
      const tick = () => {
        if (i < full.length) {
          cursor.before(document.createTextNode(full.charAt(i)));
          i += 1;
          setTimeout(tick, speed);
        } else {
          setTimeout(() => cursor.classList.add('cursor-sumiu'), 1200);
        }
      };
      tick();
    };
    const delay = Number(el.dataset.typewriterDelay || 350);
    setTimeout(start, delay);
  });
}

function initRotator() {
  const items = document.querySelectorAll('[data-rotator]');
  items.forEach((el) => {
    const words = (el.dataset.rotator || '').split('|').map((w) => w.trim()).filter(Boolean);
    if (words.length === 0) return;
    const reduce = reduceMotion;
    el.classList.add('rotator-pronto');
    const janela = document.createElement('span');
    janela.className = 'rotator-janela';
    const atual = document.createElement('span');
    atual.className = 'rotator-palavra ativa';
    atual.textContent = words[0];
    janela.appendChild(atual);
    el.textContent = '';
    el.appendChild(janela);
    if (reduce || words.length === 1) return;
    let index = 0;
    setInterval(() => {
      const proximoIndex = (index + 1) % words.length;
      const proxima = document.createElement('span');
      proxima.className = 'rotator-palavra entrando';
      proxima.textContent = words[proximoIndex];
      janela.appendChild(proxima);
      atual.classList.add('saindo');
      atual.classList.remove('ativa');
      requestAnimationFrame(() => {
        proxima.classList.add('ativa');
        proxima.classList.remove('entrando');
      });
      setTimeout(() => {
        atual.remove();
        proxima.classList.remove('ativa');
        proxima.classList.add('ativa-fixa');
        // normalize
        proxima.className = 'rotator-palavra ativa';
        // swap reference
      }, 450);
      // update reference
      setTimeout(() => {
        // ensure only one
        const all = janela.querySelectorAll('.rotator-palavra');
        if (all.length > 1) {
          for (let k = 0; k < all.length - 1; k++) all[k].remove();
        }
        const kept = janela.querySelector('.rotator-palavra');
        if (kept) kept.className = 'rotator-palavra ativa';
      }, 470);
      index = proximoIndex;
      // refresh atual reference
      setTimeout(() => {
        const kept = janela.querySelector('.rotator-palavra');
        if (kept) {
          // hack: update closure by property
          janela._atual = kept;
        }
      }, 480);
    }, 2200);
    // simpler approach: rebuild
  });
}

function initRotatorSimple() {
  const items = document.querySelectorAll('[data-rotator]');
  items.forEach((el) => {
    if (el.dataset.rotatorInit) return;
    const words = (el.dataset.rotator || '').split('|').map((w) => w.trim()).filter(Boolean);
    if (words.length === 0) return;
    el.dataset.rotatorInit = '1';
    el.innerHTML = '';
    const janela = document.createElement('span');
    janela.className = 'rotator-janela';
    const span = document.createElement('span');
    span.className = 'rotator-palavra ativa';
    span.textContent = words[0];
    janela.appendChild(span);
    el.appendChild(janela);
    if (reduceMotion || words.length === 1) return;
    let index = 0;
    setInterval(() => {
      const atual = janela.querySelector('.rotator-palavra');
      const proximoIndex = (index + 1) % words.length;
      const nova = document.createElement('span');
      nova.className = 'rotator-palavra entrando';
      nova.textContent = words[proximoIndex];
      janela.appendChild(nova);
      if (atual) {
        atual.classList.remove('ativa');
        atual.classList.add('saindo');
      }
      requestAnimationFrame(() => {
        nova.classList.remove('entrando');
        nova.classList.add('ativa');
      });
      setTimeout(() => {
        if (atual && atual.parentNode) atual.remove();
        nova.className = 'rotator-palavra ativa';
      }, 460);
      index = proximoIndex;
    }, 2200);
  });
}

function initStagger() {
  const items = document.querySelectorAll('[data-stagger]');
  items.forEach((el) => {
    const type = el.dataset.stagger || 'words';
    if (type === 'letters') {
      splitLetters(el);
    } else {
      splitWords(el);
    }
    el.classList.add('stagger-pronto');
  });

  if (reduceMotion) {
    items.forEach((el) => el.classList.add('visivel'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visivel');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  items.forEach((el) => observer.observe(el));
}

function initMaskReveal() {
  const items = document.querySelectorAll('[data-reveal-mask]');
  items.forEach((el) => {
    if (el.dataset.maskInit) return;
    el.dataset.maskInit = '1';
    const text = el.textContent.trim();
    el.textContent = '';
    const inner = document.createElement('span');
    inner.className = 'mascara-linha-interna';
    inner.textContent = text;
    el.appendChild(inner);
    el.classList.add('mascara-linha');
  });

  if (reduceMotion) {
    items.forEach((el) => el.classList.add('visivel'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visivel');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  items.forEach((el) => observer.observe(el));
}

function initBlurReveal() {
  const items = document.querySelectorAll('[data-blur-reveal]');
  items.forEach((el) => el.classList.add('blur-pronto'));
  if (reduceMotion) {
    items.forEach((el) => el.classList.add('visivel'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visivel');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach((el) => observer.observe(el));
}

function initTracking() {
  const items = document.querySelectorAll('[data-tracking]');
  items.forEach((el) => {
    el.classList.add('tracking-pronto');
    if (reduceMotion) {
      el.classList.add('visivel');
      return;
    }
    requestAnimationFrame(() => {
      el.classList.add('visivel');
    });
  });
}

function initScrub() {
  const items = document.querySelectorAll('[data-scrub]');
  items.forEach((el) => {
    if (el.dataset.scrubInit) return;
    el.dataset.scrubInit = '1';
    const text = el.textContent.trim();
    const words = text.split(/\s+/);
    el.textContent = '';
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'scrub-palavra';
      span.textContent = word;
      el.appendChild(span);
      if (index < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    el.classList.add('scrub-pronto');
  });

  if (reduceMotion) {
    items.forEach((el) => el.querySelectorAll('.scrub-palavra').forEach((w) => w.classList.add('acesa')));
    return;
  }

  function update() {
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight || 1;
      const start = windowH * 0.85;
      const end = windowH * 0.35;
      const total = rect.height + (start - end);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
      const words = el.querySelectorAll('.scrub-palavra');
      const lit = Math.floor(progress * words.length);
      words.forEach((w, i) => {
        if (i <= lit) w.classList.add('acesa');
        else w.classList.remove('acesa');
      });
    });
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

function initMarquee() {
  const marquees = document.querySelectorAll('[data-marquee]');
  marquees.forEach((el) => {
    if (el.dataset.marqueeInit) return;
    el.dataset.marqueeInit = '1';
    const text = el.dataset.marquee || el.textContent.trim();
    el.innerHTML = '';
    const track = document.createElement('div');
    track.className = 'marquee-faixa';
    const makeGroup = () => {
      const group = document.createElement('span');
      group.className = 'marquee-grupo';
      const items = text.split('|').map((s) => s.trim()).filter(Boolean);
      items.forEach((item) => {
        const s = document.createElement('span');
        s.className = 'marquee-item';
        s.textContent = item;
        group.appendChild(s);
      });
      return group;
    };
    track.appendChild(makeGroup());
    track.appendChild(makeGroup());
    el.appendChild(track);
    if (reduceMotion) el.classList.add('marquee-parado');
  });
}

function initClickSound() {
  const src = 'assets/click.mp3';
  const baseAudio = new Audio(src);
  baseAudio.preload = 'auto';
  baseAudio.volume = 0.6;

  function playClick() {
    const sound = baseAudio.cloneNode();
    sound.volume = baseAudio.volume;
    const p = sound.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }

  document.addEventListener('pointerdown', playClick);
}

ready(() => {
  initMaskReveal();
  initBlurReveal();
  initStagger();
  initTypewriter();
  initRotatorSimple();
  initTracking();
  initScrub();
  initMarquee();
  initClickSound();
});
