
(() => {
  'use strict';

  
  const CONFIG = {
    
    storageKey: 'advent-calendar-2026-memes',

    // tämä lukitsee ajat toimii varm
    lockByDate: false,

    
    previewMode: new URLSearchParams(location.search).has('preview')
                 || location.hash === '#preview',
  };

  /* kuvat  */
  const MEMES = [
    'memes/01.jpg',  
    'memes/02.jpg',  
    'memes/03.jpg',
    'memes/04.jpg',
    'memes/05.jpg',
    'memes/06.jpg',
    'memes/07.jpg',
    'memes/08.jpg',
    'memes/09.jpg',
    'memes/10.jpg',
    'memes/11.jpg',
    'memes/12.jpg',
    'memes/13.jpg',
    'memes/14.jpg',
    'memes/15.jpg',
    'memes/16.jpg',
    'memes/17.jpg',
    'memes/18.jpg',
    'memes/19.jpg',
    'memes/20.jpg',
    'memes/21.jpg',
    'memes/22.jpg',
    'memes/23.jpg',
    'memes/24.jpg',
  ];

  const DAYS = MEMES.length; // 24

  // pieni tiltti kuviin
  const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];

  /* Päivä lukitus ei käytössä nyt*/
  function isUnlocked(day) {
    if (!CONFIG.lockByDate) return true;   
    if (CONFIG.previewMode) return true;

    const now = new Date();
    //  11 === December.

    // new Date(year, 11, day) = "December <day> at 00:00" local time.
    const opensAt = new Date(now.getFullYear(), 11, day);
    return now >= opensAt;
  }

  /* AI muistaa jos boksi on avattu jo */
  let openedDays = new Set();
  try {
    openedDays = new Set(JSON.parse(localStorage.getItem(CONFIG.storageKey) ?? '[]'));
  } catch { /* storage unavailable (private mode...) — calendar still works */ }

  function saveOpened() {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify([...openedDays]));
    } catch {  }
  }

  /*AI kalenterin teko*/
  const calendar = document.getElementById('calendar');
  const statusEl = document.getElementById('status');
  const toastEl  = document.getElementById('toast');

  MEMES.forEach((src, i) => {
    const day = i + 1;
    const alreadyOpen = openedDays.has(day);
    const tilt = TILTS[i % TILTS.length];

    const gift = document.createElement('button');
    gift.type = 'button';
    
    gift.className = alreadyOpen ? 'gift open no-anim' : 'gift';
    gift.dataset.day = day;
    gift.setAttribute('aria-label', `December ${day}${alreadyOpen ? ' (already opened)' : ''}`);

    gift.innerHTML = `
      <span class="gift-inner">
        <span class="box-body"></span>
        <span class="meme-card" style="--tilt:${tilt}deg">
          <img src="${src}" alt="Day ${day} meme" draggable="false"
               onerror="this.closest('.meme-card').classList.add('missing')">
          <span class="meme-fallback">
            <b>TÄMÄ ON PLACE HOLDER</b>
            <span class="path">${src}</span>
          </span>
        </span>
        <span class="box-lid"><span class="day-num">${day}</span></span>
      </span>`;

    calendar.appendChild(gift);
  });

  function glowDay() {
    if (!CONFIG.lockByDate) return 1;
    if (CONFIG.previewMode) return 1;
    const now = new Date();
    if (now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= DAYS) {
      return now.getDate();
    }
    return null;
  }

  const glow = glowDay();
  if (glow) {
    calendar.querySelector(`.gift[data-day="${glow}"]`)?.classList.add('today');
  }

  /* avaus ja sulku logiikka */
  let toastTimer = null;

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  calendar.addEventListener('click', (event) => {
    const gift = event.target.closest('.gift');
    if (!gift) return;

    const day = Number(gift.dataset.day);

    // Jo auki do nothing
    if (gift.classList.contains('open')) return;

    // Lukittu logiikka
    if (!isUnlocked(day)) {
      gift.classList.remove('deny');
      void gift.offsetWidth;            
      gift.classList.add('deny');
      showToast(`Not yet! Box ${day} opens on December ${day}.`);
      return;
    }

   
    gift.classList.add('open');
    gift.setAttribute('aria-label', `December ${day} (opened)`);

    
    if (!CONFIG.previewMode) {
      openedDays.add(day);
      saveOpened();
    }

    burstOfSparkles(gift);
    updateStatus();
  });

  /* AI Partikkelit animaatio */
  function burstOfSparkles(gift) {
    const rect = gift.getBoundingClientRect();
    const colors = ['#f2c14e', '#ff6b6b', '#8fd3ff', '#ffffff'];

    for (let i = 0; i < 14; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'sparkle';
      sparkle.style.left = `${rect.left + rect.width / 2}px`;
      sparkle.style.top  = `${rect.top + rect.height / 2}px`;
      sparkle.style.background = colors[i % colors.length];
      sparkle.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
      sparkle.style.setProperty('--dy', `${-30 - Math.random() * 100}px`);
      document.body.appendChild(sparkle);
      sparkle.addEventListener('animationend', () => sparkle.remove());
    }
  }

  /* AI Onko date lukittu näkyy sivulla */
  function updateStatus() {
    if (!CONFIG.lockByDate) {
      statusEl.textContent = 'Laita. "Set lockByDate to true" Jos haluan ne ajat';
      return;
    }

    if (CONFIG.previewMode) {
      statusEl.textContent = 'Preview mode — all boxes unlocked for testing. Remove ?preview from the URL for the real countdown.';
      return;
    }

    const now = new Date();
    const month = now.getMonth();   // 0–11, where 11 is December
    const date  = now.getDate();

    if (month < 11) {
      statusEl.textContent = 'The calendar starts on Dec 1. Tip: open this page with ?preview in the URL to test every box.';
    } else if (month === 11 && date <= DAYS) {
      statusEl.textContent = `Box ${date} is unlocked today — ${date} of ${DAYS} boxes can be opened.`;
    } else if (month === 11) {
      statusEl.textContent = 'All 24 boxes are unlocked — merry Christmas!';
    } else {
      statusEl.textContent = 'This year\'s calendar is over. See you next December!';
    }
  }

  updateStatus();
})();
