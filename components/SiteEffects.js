'use client';
import { useEffect } from 'react';

// Animaciones y comportamiento del sitio público: preloader, header, menú móvil,
// aparición al hacer scroll, enlace activo y botón "subir".
export default function SiteEffects() {
  useEffect(() => {
    const byId = (id) => document.getElementById(id);
    const cleanups = [];
    const on = (el, ev, fn, opts) => {
      if (!el) return;
      el.addEventListener(ev, fn, opts);
      cleanups.push(() => el.removeEventListener(ev, fn, opts));
    };

    byId('preloader')?.classList.add('hide');

    const toggle = byId('menuToggle');
    const nav = byId('mainNav');
    const cerrar = () => { nav?.classList.remove('open'); toggle?.classList.remove('open'); };
    on(toggle, 'click', () => { nav?.classList.toggle('open'); toggle?.classList.toggle('open'); });
    document.querySelectorAll('.main-nav a').forEach((a) => on(a, 'click', cerrar));

    const header = byId('siteHeader');
    const backTop = byId('backTop');
    const onScroll = () => {
      header?.classList.toggle('scrolled', window.scrollY > 30);
      backTop?.classList.toggle('show', window.scrollY > 500);
    };
    on(window, 'scroll', onScroll, { passive: true });
    on(backTop, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    onScroll();

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal, .reveal-zoom').forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    const links = document.querySelectorAll('.nav-link');
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove('active'));
          document.querySelector(`.nav-link[href="#${e.target.id}"]`)?.classList.add('active');
        }
      });
    }, { threshold: 0.4, rootMargin: '-80px 0px -40% 0px' });
    document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));
    cleanups.push(() => spy.disconnect());

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
