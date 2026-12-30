class Slider3D extends HTMLElement {
  constructor() {
    super();
    this.index = 0;
    this.timer = null;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onVisibility = this.onVisibility.bind(this);
  }

  connectedCallback() {
    this.slides = Array.from(this.querySelectorAll('[data-slide]'));
    this.dots = Array.from(this.querySelectorAll('[data-dot]'));
    this.prevBtn = this.querySelector('[data-prev]');
    this.nextBtn = this.querySelector('[data-next]');
    this.autoplay = this.dataset.autoplay === 'true';
    this.speed = Number(this.dataset.speed || 5000);

    if (this.slides.length === 0) return;

    this.prevBtn?.addEventListener('click', () => this.go(-1));
    this.nextBtn?.addEventListener('click', () => this.go(1));
    this.dots.forEach((dot, i) => {
      dot.addEventListener('click', () => this.goTo(i));
    });
    this.slides.forEach((slide, i) => {
      slide.addEventListener('click', (event) => {
        if (event.target.closest('a')) return;
        if (i !== this.index) this.goTo(i);
      });
      slide.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          if (event.target.closest('a')) return;
          if (i !== this.index) {
            event.preventDefault();
            this.goTo(i);
          }
        }
      });
    });

    this.addEventListener('mouseenter', () => this.stop());
    this.addEventListener('mouseleave', () => this.start());
    this.addEventListener('focusin', () => this.stop());
    this.addEventListener('focusout', () => {
      if (!this.contains(document.activeElement)) this.start();
    });
    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('visibilitychange', this.onVisibility);

    this.onResize = () => this.render();
    window.addEventListener('resize', this.onResize);

    this.render();
    this.start();
  }

  disconnectedCallback() {
    this.stop();
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('resize', this.onResize);
  }

  onKeyDown(event) {
    if (!this.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (event.key === 'ArrowLeft') this.go(-1);
    if (event.key === 'ArrowRight') this.go(1);
  }

  onVisibility() {
    if (document.hidden) this.stop();
    else this.start();
  }

  go(step) {
    this.goTo(this.index + step);
  }

  goTo(next) {
    const total = this.slides.length;
    this.index = ((next % total) + total) % total;
    this.render();
    this.start();
  }

  render() {
    const total = this.slides.length;
    const gap = Number(getComputedStyle(this).getPropertyValue('--slide-gap').replace('px', '')) || 48;
    const width = this.slides[0]?.offsetWidth || 400;

    this.slides.forEach((slide, i) => {
      let offset = i - this.index;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      slide.classList.remove(
        'is-active',
        'is-prev',
        'is-next',
        'is-far-prev',
        'is-far-next',
        'is-hidden'
      );

      const abs = Math.abs(offset);
      if (offset === 0) slide.classList.add('is-active');
      else if (offset === -1) slide.classList.add('is-prev');
      else if (offset === 1) slide.classList.add('is-next');
      else if (offset === -2) slide.classList.add('is-far-prev');
      else if (offset === 2) slide.classList.add('is-far-next');
      else slide.classList.add('is-hidden');

      const x = offset * (width * 0.62 + gap * 0.35);
      const rotateY = offset * -42;
      const z = abs === 0 ? 80 : abs === 1 ? -120 : abs === 2 ? -280 : -500;
      const scale = abs === 0 ? 1 : abs === 1 ? 0.82 : abs === 2 ? 0.68 : 0.5;

      slide.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`;
      slide.setAttribute('aria-hidden', offset === 0 ? 'false' : 'true');
      slide.tabIndex = abs <= 1 ? 0 : -1;
    });

    this.dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === this.index);
      dot.setAttribute('aria-current', i === this.index ? 'true' : 'false');
    });
  }

  start() {
    this.stop();
    if (!this.autoplay || this.slides.length < 2) return;
    this.timer = setInterval(() => this.go(1), this.speed);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

customElements.get('slider-3d') || customElements.define('slider-3d', Slider3D);
