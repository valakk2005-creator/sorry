// Progressive Enhancement: Scroll-reveal fallback when CSS view() timelines aren't supported
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  const revealTargets = document.querySelectorAll('.reveal-on-scroll');
  revealTargets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

// Invoker Commands fallback for browsers without commandfor/command="show-modal"
const forgiveBtn = document.getElementById('forgive-btn');
const forgivenDialog = document.getElementById('forgiven-dialog');

if (forgiveBtn && forgivenDialog) {
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    forgiveBtn.addEventListener('click', () => {
      if (!forgivenDialog.open) {
        forgivenDialog.showModal();
      }
    });
  }

  forgiveBtn.addEventListener('click', () => {
    launchEmbers();
  });
}

// Light-dismiss fallback for <dialog closedby="any">
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) {
        dialog.close();
      }
    });
  }
}

// "I'm Ready" -> Close voucher dialog & pop up Cuddle + Kiss photos
const readyBtn = document.getElementById('ready-btn');
const memoriesDialog = document.getElementById('memories-dialog');

if (readyBtn && forgivenDialog && memoriesDialog) {
  readyBtn.addEventListener('click', () => {
    forgivenDialog.close();
    memoriesDialog.showModal();
    launchEmbers();
  });
}

// Subtle pointer tilt on the portrait frame (desktop, reduced-motion aware)
const portraitStage = document.getElementById('portrait-stage');
const portraitFrame = portraitStage?.querySelector('.portrait-frame');

if (
  portraitStage &&
  portraitFrame &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
  window.matchMedia('(hover: hover)').matches
) {
  portraitStage.addEventListener('pointermove', (e) => {
    const rect = portraitStage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    portraitFrame.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  });

  portraitStage.addEventListener('pointerleave', () => {
    portraitFrame.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
}

// Runaway "Still a Little Mad" button — dodges the cursor so it can't be clicked
const madBtn = document.getElementById('mad-btn');
const madResponse = document.getElementById('mad-response');

const dodgeHints = [
  'Nice try, Booby Chubi — that button doesn’t want to be clicked either.',
  'Too slow! You know you only want the other button.',
  'Nope! Come here and let me hold you instead.'
];

let dodgeCount = 0;

function dodgeButton(e) {
  if (!madBtn) return;

  const rect = madBtn.getBoundingClientRect();
  if (!madBtn.classList.contains('is-dodging')) {
    madBtn.style.left = `${rect.left}px`;
    madBtn.style.top = `${rect.top}px`;
    madBtn.classList.add('btn-dodging', 'is-dodging');
  }

  const vpWidth = window.visualViewport?.width ?? document.documentElement.clientWidth;
  const vpHeight = window.visualViewport?.height ?? window.innerHeight;
  const padding = 16;
  const maxX = Math.max(padding, vpWidth - rect.width - padding);
  const maxY = Math.max(padding, vpHeight - rect.height - padding);

  const pointerX = e?.clientX ?? rect.left + rect.width / 2;
  const pointerY = e?.clientY ?? rect.top + rect.height / 2;

  let nextX = padding;
  let nextY = padding;

  for (let attempt = 0; attempt < 12; attempt++) {
    const candidateX = padding + Math.random() * (maxX - padding);
    const candidateY = padding + Math.random() * (maxY - padding);
    const dist = Math.hypot(
      candidateX + rect.width / 2 - pointerX,
      candidateY + rect.height / 2 - pointerY
    );
    if (dist > 130) {
      nextX = candidateX;
      nextY = candidateY;
      break;
    }
    nextX = candidateX;
    nextY = candidateY;
  }

  madBtn.style.left = `${Math.round(nextX)}px`;
  madBtn.style.top = `${Math.round(nextY)}px`;

  if (madResponse) {
    madResponse.textContent = dodgeHints[dodgeCount % dodgeHints.length];
    dodgeCount += 1;
  }
}

if (madBtn) {
  madBtn.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') dodgeButton(e);
  });
  madBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dodgeButton(e);
  });
  madBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    dodgeButton(e.touches[0]);
  }, { passive: false });
  madBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeButton(e);
  });
}

// Golden & Crimson Ember Particle Celebration
const canvas = document.getElementById('ember-canvas');
const ctx = canvas?.getContext('2d');
let particles = [];
let animId = null;

let lastCanvasWidth = 0;
function resizeCanvas() {
  if (!canvas) return;
  const w = window.innerWidth;
  if (w !== lastCanvasWidth) {
    lastCanvasWidth = w;
    canvas.width = w;
    canvas.height = window.innerHeight;
  }
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => {
  lastCanvasWidth = 0;
  resizeCanvas();
});
resizeCanvas();

function launchEmbers() {
  if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#e5c38b', '#f6efe8', '#c99e63', '#b8324b'];
  for (let i = 0; i < 65; i++) {
    particles.push({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.78,
      vx: (Math.random() - 0.5) * 4.5,
      vy: -(Math.random() * 5.5 + 2.5),
      radius: Math.random() * 2.6 + 1.2,
      alpha: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  if (!animId) {
    animateEmbers();
  }
}

function animateEmbers() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter((p) => p.alpha > 0.02);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06; // gentle gravity
    p.alpha *= 0.985;

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (particles.length > 0) {
    animId = requestAnimationFrame(animateEmbers);
  } else {
    animId = null;
  }
}

// Background Music — plays automatically (with synchronous gesture unlock for Chrome/Android/Safari)
const bgMusic = document.getElementById('bg-music');

if (bgMusic) {
  bgMusic.volume = 0.8;

  const removeUnlockers = () => {
    ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((evt) =>
      document.removeEventListener(evt, tryPlay)
    );
  };

  const tryPlay = () => {
    if (!bgMusic.paused) {
      removeUnlockers();
      return;
    }
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          removeUnlockers();
        })
        .catch(() => {
          // Browser blocked unmuted autoplay; will unlock on first tap/click/keypress
        });
    }
  };

  tryPlay();

  ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((evt) =>
    document.addEventListener(evt, tryPlay, { passive: true })
  );
}
