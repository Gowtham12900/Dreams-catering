import React, { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

/* ── Types ── */
export interface StaggeredMenuItem {
  label: string;
  ariaLabel?: string;
  onClick?: () => void;
}

export interface StaggeredMenuSocialItem {
  label: string;
  link: string;
  icon?: React.ReactNode;
}

interface StaggeredMenuProps {
  items: StaggeredMenuItem[];
  socialItems?: StaggeredMenuSocialItem[];
  displaySocials?: boolean;
  displayItemNumbering?: boolean;
  accentColor?: string;
  colors?: string[];
  position?: 'left' | 'right';
  onOpen?: () => void;
  onClose?: () => void;
}

export interface StaggeredMenuHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
}

/* ── Component ── */
const StaggeredMenu = forwardRef<StaggeredMenuHandle, StaggeredMenuProps>(({
  items,
  socialItems = [],
  displaySocials = false,
  displayItemNumbering = true,
  accentColor = '#D4AF37',
  colors = ['#D4AF37', '#6B171F'],
  position = 'right',
  onOpen,
  onClose,
}, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const openRef = useRef(false);
  const busyRef = useRef(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const preLayersRef = useRef<HTMLDivElement>(null);
  const preLayerElsRef = useRef<Element[]>([]);
  const overlayRef = useRef<HTMLDivElement>(null);

  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);

  /* ── Init positions ── */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      if (!panel) return;

      let preLayers: Element[] = [];
      if (preContainer) {
        preLayers = Array.from(preContainer.querySelectorAll('.sm-prelayer'));
      }
      preLayerElsRef.current = preLayers;

      const offscreen = position === 'left' ? -100 : 100;
      gsap.set([panel, ...preLayers], { xPercent: offscreen, opacity: 1 });
      if (preContainer) gsap.set(preContainer, { xPercent: 0, opacity: 1 });
      if (overlayRef.current) gsap.set(overlayRef.current, { opacity: 0, display: 'none' });
    });
    return () => ctx.revert();
  }, [position]);

  /* ── Build open timeline ── */
  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    const overlay = overlayRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    closeTweenRef.current?.kill();
    closeTweenRef.current = null;

    const itemEls = Array.from(panel.querySelectorAll('.sm-panel-itemLabel'));
    const numberEls = Array.from(panel.querySelectorAll('.sm-panel-list[data-numbering] .sm-panel-item'));
    const socialTitle = panel.querySelector('.sm-socials-title');
    const socialLinks = Array.from(panel.querySelectorAll('.sm-socials-link'));

    const offscreen = position === 'left' ? -100 : 100;

    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
    if (numberEls.length) gsap.set(numberEls, { '--sm-num-opacity': '0' } as any);
    if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
    if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    // Overlay fade in
    if (overlay) {
      tl.fromTo(overlay, { display: 'block', opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0);
    }

    // Staggered pre-layers
    layers.forEach((el, i) => {
      tl.fromTo(el, { xPercent: offscreen }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07);
    });

    const lastTime = layers.length ? (layers.length - 1) * 0.07 : 0;
    const panelInsert = lastTime + (layers.length ? 0.08 : 0);

    // Main panel
    tl.fromTo(panel, { xPercent: offscreen }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, panelInsert);

    // Item entrances
    if (itemEls.length) {
      const itemsStart = panelInsert + 0.65 * 0.15;
      tl.to(itemEls, { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: { each: 0.1, from: 'start' } }, itemsStart);
      if (numberEls.length) {
        tl.to(numberEls, { duration: 0.6, ease: 'power2.out', '--sm-num-opacity': '1', stagger: { each: 0.08 } } as any, itemsStart + 0.1);
      }
    }

    // Socials
    if (socialTitle || socialLinks.length) {
      const socialsStart = panelInsert + 0.65 * 0.4;
      if (socialTitle) tl.to(socialTitle, { opacity: 1, duration: 0.5, ease: 'power2.out' }, socialsStart);
      if (socialLinks.length) {
        tl.to(socialLinks, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: { each: 0.08 } }, socialsStart + 0.04);
      }
    }

    openTlRef.current = tl;
    return tl;
  }, [position]);

  /* ── Play open ── */
  const playOpen = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    const tl = buildOpenTimeline();
    if (tl) {
      tl.eventCallback('onComplete', () => { busyRef.current = false; });
      tl.play(0);
    } else {
      busyRef.current = false;
    }
  }, [buildOpenTimeline]);

  /* ── Play close ── */
  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;

    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    const overlay = overlayRef.current;
    if (!panel) return;

    const all = [...layers, panel];
    closeTweenRef.current?.kill();

    const offscreen = position === 'left' ? -100 : 100;

    closeTweenRef.current = gsap.to(all, {
      xPercent: offscreen,
      duration: 0.32,
      ease: 'power3.in',
      overwrite: 'auto',
      onComplete: () => {
        const itemEls = Array.from(panel.querySelectorAll('.sm-panel-itemLabel'));
        if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
        const numberEls = Array.from(panel.querySelectorAll('.sm-panel-list[data-numbering] .sm-panel-item'));
        if (numberEls.length) gsap.set(numberEls, { '--sm-num-opacity': '0' } as any);
        const socialTitle = panel.querySelector('.sm-socials-title');
        const socialLinks = Array.from(panel.querySelectorAll('.sm-socials-link'));
        if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
        if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });
        busyRef.current = false;
      }
    });

    if (overlay) gsap.to(overlay, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => gsap.set(overlay, { display: 'none' }) });
  }, [position]);

  /* ── Imperative API ── */
  const openMenu = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    setIsOpen(true);
    document.body.style.overflow = 'hidden';
    onOpen?.();
    playOpen();
  }, [playOpen, onOpen]);

  const closeMenu = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setIsOpen(false);
    document.body.style.overflow = '';
    
    // Blur active element to fix "aria-hidden descendant retained focus" warning
    if (document.activeElement && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    
    onClose?.();
    playClose();
  }, [playClose, onClose]);

  const toggleMenu = useCallback(() => {
    if (openRef.current) closeMenu();
    else openMenu();
  }, [openMenu, closeMenu]);

  useImperativeHandle(ref, () => ({
    open: openMenu,
    close: closeMenu,
    toggle: toggleMenu,
    isOpen: () => openRef.current,
  }), [openMenu, closeMenu, toggleMenu]);

  /* ── Click outside ── */
  React.useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, closeMenu]);

  /* ── Escape key ── */
  React.useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, closeMenu]);

  /* ── Render ── */
  const rawColors = colors.length ? colors.slice(0, 4) : ['#D4AF37', '#6B171F'];
  let layerColors = [...rawColors];
  if (layerColors.length >= 3) layerColors.splice(Math.floor(layerColors.length / 2), 1);

  const handleItemClick = (item: StaggeredMenuItem) => {
    closeMenu();
    setTimeout(() => item.onClick?.(), 350);
  };

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/60 z-[998]"
        style={{ display: 'none', opacity: 0 }}
        aria-hidden="true"
      />

      {/* Pre-layers */}
      <div
        ref={preLayersRef}
        className="fixed top-0 bottom-0 z-[999] pointer-events-none"
        style={{ [position]: 0, width: 'clamp(280px, 42vw, 480px)' }}
        aria-hidden="true"
      >
        {layerColors.map((c, i) => (
          <div key={i} className="sm-prelayer absolute top-0 h-full w-full" style={{ background: c, [position]: 0 }} />
        ))}
      </div>

      {/* Main Panel */}
      <aside
        ref={panelRef}
        className="fixed top-0 bottom-0 z-[1000] bg-white flex flex-col overflow-y-auto pt-24 md:pt-28 px-8 pb-8"
        style={{
          [position]: 0,
          width: 'clamp(280px, 42vw, 480px)',
          ['--sm-accent' as string]: accentColor,
        }}
        aria-hidden={!isOpen}
        role="dialog"
        aria-label="Navigation menu"
      >
        {/* Header container for Logo & Close Button */}
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
          {/* Logo in panel */}
          <div className="flex items-center justify-center">
            <img src="/logo.png" alt="Logo" className="w-14 h-14 object-contain rounded-full bg-primary-gold p-1 shadow-md" />
          </div>

          {/* Close button inside panel */}
          <button
            onClick={closeMenu}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary-brown/10 hover:bg-primary-maroon hover:text-white transition-colors duration-300 text-secondary-brown"
            aria-label="Close menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2" y1="2" x2="16" y2="16" /><line x1="16" y1="2" x2="2" y2="16" />
            </svg>
          </button>
        </div>

        {/* Menu Items */}
        <ul
          className="sm-panel-list list-none m-0 p-0 flex flex-col gap-4"
          role="list"
          data-numbering={displayItemNumbering || undefined}
        >
          {items.map((it, idx) => (
            <li className="sm-panel-itemWrap relative overflow-hidden leading-none" key={it.label + idx}>
              <button
                className="sm-panel-item relative text-secondary-brown font-semibold text-xl md:text-2xl cursor-pointer leading-none tracking-[-0.5px] uppercase transition-colors duration-150 ease-linear inline-block no-underline pr-[1.4em] py-2 bg-transparent border-none text-left w-full hover:text-primary-maroon"
                aria-label={it.ariaLabel || it.label}
                data-index={idx + 1}
                onClick={() => handleItemClick(it)}
                tabIndex={isOpen ? 0 : -1}
              >
                <span className="sm-panel-itemLabel inline-block will-change-transform" style={{ transformOrigin: '50% 100%' }}>
                  {it.label}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* Socials */}
        {displaySocials && socialItems.length > 0 && (
          <div className="sm-socials mt-auto pt-10 flex flex-col gap-3" aria-label="Social links">
            <h3 className="sm-socials-title m-0 text-sm font-bold uppercase tracking-widest text-primary-gold">Follow Us</h3>
            <ul className="sm-socials-list list-none m-0 p-0 flex flex-row items-center gap-5 flex-wrap" role="list">
              {socialItems.map((s, i) => (
                <li key={s.label + i}>
                  <a
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="sm-socials-link flex items-center gap-2 text-base font-semibold text-secondary-brown no-underline relative py-[2px] transition-colors duration-300 hover:text-primary-maroon"
                    tabIndex={isOpen ? 0 : -1}
                  >
                    {s.icon && <span>{s.icon}</span>}
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Decorative bottom */}
        <div className="mt-auto pt-8 border-t border-gray-100">
          <p className="text-xs text-secondary-brown/50 font-bold uppercase tracking-widest">Since 1995 · Chennai</p>
        </div>
      </aside>


    </>
  );
});

StaggeredMenu.displayName = 'StaggeredMenu';
export default StaggeredMenu;
