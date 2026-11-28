// BARS Alüminyum Yapı Sistemleri - Interactive Scripts

// Mobile Navigation Toggle
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });
}

// Initial Page Load Animation (650 ms, once per session, reduced motion support)
try {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('bars-intro')) {
    sessionStorage.setItem('bars-intro', '1');
    const overlay = document.createElement('div');
    overlay.className = 'loader';
    overlay.setAttribute('aria-hidden', 'true');
    const logo = document.createElement('img');
    logo.src = new URL('assets/BARS-Logo-Seffaf.png', document.baseURI).href;
    logo.alt = 'BARS Alüminyum';
    logo.addEventListener('error', () => {
      if (overlay.parentNode) overlay.remove();
    });
    overlay.append(logo);
    document.body.append(overlay);
    setTimeout(() => {
      if (overlay.parentNode) overlay.remove();
    }, 650);
  }
} catch (e) {
  // Graceful fallback when sessionStorage or DOM throws
}

// Hero Slideshow
const hero = document.querySelector('.hero');
if (hero) {
  const slides = Array.from(hero.querySelectorAll('.slide'));
  const dots = Array.from(hero.querySelectorAll('[data-slide]'));
  let index = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, number) => {
      slide.hidden = number !== index;
    });
    dots.forEach((dot, number) => {
      dot.setAttribute('aria-pressed', String(number === index));
    });
  }

  dots.forEach((dot, number) => {
    dot.addEventListener('click', () => showSlide(number));
  });

  const prevBtn = hero.querySelector('[data-prev]');
  const nextBtn = hero.querySelector('[data-next]');
  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(index - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(index + 1));

  hero.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(index + 1);
    }
  });

  hero.addEventListener('touchstart', (event) => {
    if (event.changedTouches && event.changedTouches[0]) {
      touchStartX = event.changedTouches[0].clientX;
      touchStartY = event.changedTouches[0].clientY;
    }
  }, { passive: true });

  hero.addEventListener('touchend', (event) => {
    if (!touchStartX) return;
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const shiftX = touchEndX - touchStartX;
    const shiftY = touchEndY - touchStartY;
    if (Math.abs(shiftX) > 45 && Math.abs(shiftX) > Math.abs(shiftY)) {
      showSlide(index + (shiftX > 0 ? -1 : 1));
    }
    touchStartX = 0;
    touchStartY = 0;
  }, { passive: true });
}

// Interactive Quote Calculator (Teklif Aracı)
const quoteForm = document.querySelector('#quote');
if (quoteForm) {
  const select = quoteForm.elements.sistem;
  const initialSlug = new URL(location.href).searchParams.get('sistem');
  if (initialSlug && select) {
    const optionMatch = [...select.options].find(opt => opt.value === initialSlug);
    if (optionMatch) select.value = initialSlug;
  }

  const chips = document.querySelectorAll('.quote-chip');
  const selectedLabel = document.querySelector('#selected-system-label');
  function updateActiveChip(val) {
    chips.forEach(chip => {
      const match = chip.dataset.system === val;
      chip.classList.toggle('active', match);
      chip.setAttribute('aria-pressed', String(match));
    });
    if (selectedLabel && select && select.selectedOptions && select.selectedOptions[0]) {
      selectedLabel.textContent = select.selectedOptions[0].textContent;
    }
  }
  if (select) {
    updateActiveChip(select.value);
    select.addEventListener('change', () => updateActiveChip(select.value));
  }
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      if (select) {
        select.value = chip.dataset.system;
        updateActiveChip(chip.dataset.system);
        quoteForm.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  const summary = document.querySelector('#summary');
  const sendBtn = document.querySelector('#send');
  const numbers = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  quoteForm.addEventListener('input', () => {
    if (sendBtn && !sendBtn.hidden) {
      sendBtn.hidden = true;
      if (summary) {
        summary.innerHTML = '<p class="warn-msg">Girdiler değişti. Güncel özeti hesaplayın.</p>';
      }
    }
  });

  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!quoteForm.reportValidity()) return;

    const values = new FormData(quoteForm);
    const width = Number(values.get('en'));
    const height = Number(values.get('boy'));

    if (!width || !height || width < 1 || width > 100000 || height < 1 || height > 100000) {
      quoteForm.reportValidity();
      return;
    }

    const areaValue = (width * height) / 10000;
    const area = numbers.format(areaValue) + ' m²';
    const dimensions = width.toLocaleString('tr-TR') + ' × ' + height.toLocaleString('tr-TR') + ' cm';
    const system = select ? select.selectedOptions[0].textContent : 'Belirtilmedi';
    const location = (values.get('sehir') || '').trim();
    const note = (values.get('not') || '').trim();

    if (summary) {
      const heading = document.createElement('small');
      heading.textContent = system;
      const result = document.createElement('strong');
      result.textContent = area;
      const details = document.createElement('p');
      details.textContent = [dimensions, location].filter(Boolean).join(' · ');
      summary.replaceChildren(heading, result, details);
    }

    const lines = [
      'Merhaba BARS, ' + system + ' için teklif rica ediyorum.',
      'Yaklaşık ölçü: ' + dimensions,
      'Yaklaşık alan: ' + area
    ];
    if (location) lines.push('İl / ilçe: ' + location);
    if (note) lines.push('Proje notu: ' + note);

    if (sendBtn) {
      sendBtn.href = 'https://wa.me/905365415618?text=' + encodeURIComponent(lines.join('\n'));
      sendBtn.hidden = false;
    }
  });
}

// System Finder (Alanınıza uygun sistemi bulun)
const finder = document.querySelector('#finder');
if (finder) {
  const options = {
    teras: [
      ['ruzgar-kirici', 'Rüzgâr Kırıcı'],
      ['giyotin-cam-balkon', 'Giyotin Cam Balkon'],
      ['kis-bahcesi', 'Kış Bahçesi']
    ],
    ev: [
      ['giyotin-cam-balkon', 'Giyotin Cam Balkon'],
      ['kis-bahcesi', 'Kış Bahçesi'],
      ['aluminyum-sistemleri', 'Alüminyum Sistemleri']
    ],
    ofis: [
      ['ofis-bolme', 'Ofis Bölme'],
      ['fotoselli-kapi', 'Fotoselli Kapı'],
      ['aluminyum-sistemleri', 'Alüminyum Sistemleri']
    ],
  };

  const finderCards = document.querySelectorAll('.finder-opt-card');
  function updateFinderCards(val) {
    finderCards.forEach(card => {
      const match = card.dataset.val === val;
      card.classList.toggle('active', match);
      card.setAttribute('aria-pressed', String(match));
    });
  }
  finderCards.forEach(card => {
    card.addEventListener('click', () => {
      finder.value = card.dataset.val;
      finder.dispatchEvent(new Event('change'));
    });
  });

  const results = document.querySelector('#matches');
  finder.addEventListener('change', () => {
    updateFinderCards(finder.value);
    const matches = options[finder.value];
    if (!matches) {
      if (results) results.textContent = 'Sonuçlar burada görünecek.';
      return;
    }
    if (results) {
      results.replaceChildren(...matches.map(([slug, title]) => {
        const link = document.createElement('a');
        link.href = new URL('sistemler/' + slug + '/', document.baseURI).href;
        link.className = 'match-pill';
        link.innerHTML = title + ' <span aria-hidden="true">&rarr;</span>';
        return link;
      }));
    }
  });
}

// Catalog Filter Buttons (/sistemler/)
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const systemCards = [...document.querySelectorAll('[data-group]')];
if (filterButtons.length > 0) {
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      filterButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      systemCards.forEach(card => {
        card.hidden = category !== 'Tümü' && card.dataset.group !== category;
      });
    });
  });
}
