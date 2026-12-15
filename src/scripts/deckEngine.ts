import { slidesPart1 } from '../data/slidesPart1';
import { slidesPart2 } from '../data/slidesPart2';
import { slidesPart3 } from '../data/slidesPart3';
import type { SlideDef } from '../data/types';

export function initDeck() {
  const SLIDES: SlideDef[] = [...slidesPart1, ...slidesPart2, ...slidesPart3];

  let currentSlideIdx = 0;
  let currentStep = 0;
  let activeSlide: SlideDef | null = null;

  const stage = document.getElementById('stage')!;
  const slideNum = document.getElementById('slide-num')!;
  const stepDots = document.getElementById('step-dots')!;
  const progressFill = document.getElementById('progress-fill')!;
  const gridModal = document.getElementById('grid-modal')!;
  const gridContainer = document.getElementById('grid-container')!;

  const pad2 = (n: number) => String(n).padStart(2, '0');

  function renderDots(total: number, done: number) {
    if (total <= 0) {
      stepDots.innerHTML = '';
      return;
    }
    let html = '';
    for (let i = 1; i <= total; i++) {
      html += `<span class="step-dot ${i <= done ? 'done' : ''}"></span>`;
    }
    stepDots.innerHTML = html;
  }

  function syncSteps() {
    const slide = SLIDES[currentSlideIdx];
    stage.querySelectorAll<HTMLElement>('[data-step]').forEach((el) => {
      const s = Number(el.dataset.step);
      el.classList.toggle('visible', s <= currentStep);
      el.classList.toggle('current-focus', s === currentStep && currentStep > 0);
    });
    slide.onStep?.(currentStep);
    renderDots(slide.steps, currentStep);
  }

  function goToSlide(index: number, revealAll = false) {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, index));
    activeSlide?.onLeave?.();

    currentSlideIdx = clamped;
    const slide = SLIDES[currentSlideIdx];
    activeSlide = slide;
    currentStep = revealAll ? slide.steps : 0;

    stage.innerHTML = slide.render();
    const kicker = stage.querySelector<HTMLElement>('.kicker');
    if (kicker) {
      stage.prepend(kicker);
    }
    stage.classList.toggle('has-kicker', Boolean(kicker));

    slideNum.textContent = `${pad2(currentSlideIdx + 1)} / ${pad2(SLIDES.length)}`;
    progressFill.style.width = `${((currentSlideIdx + 1) / SLIDES.length) * 100}%`;

    history.replaceState(null, '', `#slide-${currentSlideIdx + 1}`);
    slide.onEnter?.();
    syncSteps();
  }

  function next(jumpWhole = false) {
    const slide = SLIDES[currentSlideIdx];
    if (!jumpWhole && currentStep < slide.steps) {
      currentStep += 1;
      syncSteps();
      return;
    }
    if (currentSlideIdx < SLIDES.length - 1) {
      goToSlide(currentSlideIdx + 1, false);
    }
  }

  function prev(jumpWhole = false) {
    if (!jumpWhole && currentStep > 0) {
      currentStep -= 1;
      syncSteps();
      return;
    }
    if (currentSlideIdx > 0) {
      goToSlide(currentSlideIdx - 1, true);
    }
  }

  function toggleGrid(force?: boolean) {
    const open = typeof force === 'boolean' ? force : gridModal.classList.contains('hidden');
    if (open) {
      gridContainer.innerHTML = SLIDES.map(
        (s, idx) => `
        <button class="grid-tile ${idx === currentSlideIdx ? 'current' : ''}" data-idx="${idx}">
          <div class="mono" style="font-size:0.7rem; font-weight:700; color:var(--ink-muted); margin-bottom:4px;">${pad2(idx + 1)} · ${s.actLabel}</div>
          <div style="font-family:var(--font-display); font-weight:700; font-size:0.96rem;">${s.title}</div>
        </button>`
      ).join('');
      gridContainer.querySelectorAll<HTMLButtonElement>('.grid-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          toggleGrid(false);
          goToSlide(Number(tile.dataset.idx), false);
        });
      });
      gridModal.classList.remove('hidden');
    } else {
      gridModal.classList.add('hidden');
    }
  }

  function toggleFs() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  // UI Bindings
  document.getElementById('brand-home')?.addEventListener('click', () => goToSlide(0, false));
  document.getElementById('btn-next')?.addEventListener('click', () => next(false));
  document.getElementById('btn-prev')?.addEventListener('click', () => prev(false));
  document.getElementById('btn-grid')?.addEventListener('click', () => toggleGrid());
  document.getElementById('btn-close-grid')?.addEventListener('click', () => toggleGrid(false));
  document.getElementById('btn-fs')?.addEventListener('click', toggleFs);

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === 'Escape') {
      toggleGrid(false);
      return;
    }
    if (e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      toggleGrid();
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFs();
      return;
    }
    if (!gridModal.classList.contains('hidden')) return;

    if (e.code === 'Space' || e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      next(e.shiftKey);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      prev(e.shiftKey);
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0, false);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(SLIDES.length - 1, true);
    }
  });

  const m = window.location.hash.match(/^#slide-(\d+)$/);
  const startIdx = m ? Math.max(0, Math.min(SLIDES.length - 1, Number(m[1]) - 1)) : 0;
  goToSlide(startIdx, false);
}
