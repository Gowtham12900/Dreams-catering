import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useTransform, useScroll } from 'framer-motion';
import { Clock } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import StaggeredMenu, { type StaggeredMenuHandle } from './components/StaggeredMenu';
import ShinyButton from './components/ShinyButton';
import OptimizedServiceCard from './components/OptimizedServiceCard';

const TestimonialSection = lazy(() => import('./components/TestimonialSection'));

// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger);

// --- Types ---
interface NavLinkProps {
  href: string;
  label: string;
  onClick?: () => void;
}

// --- Data Arrays --- (Memoized outside component to prevent recreation)
const services = [
  { title: "Wedding Catering", desc: "Transform your special day with our authentic traditional thali.", img: "https://images.pexels.com/photos/587741/pexels-photo-587741.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { title: "Corporate Events", desc: "Sophisticated lunch boxes & buffets tailored for professionals.", img: "https://images.pexels.com/photos/3184183/pexels-photo-3184183.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { title: "Housewarming", desc: "Traditional satvik menus served with rich heritage.", img: "https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { title: "Baby Showers", desc: "Special 5, 7, or 9 variety rice menus for Valaikappu functions.", img: "https://images.pexels.com/photos/1051399/pexels-photo-1051399.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { title: "Birthday Parties", desc: "Fun, fusion, and traditional menus for kids and adults alike.", img: "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { title: "All Occasions", desc: "Puberty ceremonies, temple festivals, intimate gatherings & more.", img: "https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=800" }
] as const;

const menuItems = [
  { id: 1, name: "Traditional Thali", img: "/assets/hero-thali.png", angle: 0 },
  { id: 2, name: "Mysore Pak", img: "/assets/menu-dessert.png", angle: 72 },
  { id: 3, name: "Ghee Roast Dosa", img: "/assets/menu-dosa.png", angle: 144 },
  { id: 4, name: "Bisi Bele Bath", img: "/assets/rice.png", angle: 216 },
  { id: 5, name: "Filter Coffee", img: "/assets/menu-coffee.png", angle: 288 },
] as const;

const royalMenu = [
  { name: "Banana Leaf Thali", desc: "The grand traditional full course meal served on a fresh plantain leaf." },
  { name: "Chettinad Mutton", desc: "Tender meat slow-cooked in rich, aromatic hand-pounded spices." },
  { name: "Ghee Roast Dosa", desc: "Crispy, golden crepes roasted in pure, traditional bilona ghee." },
  { name: "Mysore Pak", desc: "A royal melt-in-the-mouth sweet delicacy born in the palaces." },
  { name: "Elaneer Payasam", desc: "Refreshing tender coconut kheer with a touch of cardamom." },
  { name: "Degree Coffee", desc: "Authentic Kumbakonam filter coffee to perfectly end the feast." }
] as const;

const cookingProcess = [
  { step: "01", title: "Sourcing", desc: "Selecting the finest organic ingredients at dawn." },
  { step: "02", title: "Preparation", desc: "Traditional hand-grinding of spices to retain natural oils." },
  { step: "03", title: "Slow Cooking", desc: "Cooking over firewood for the signature smoky flavor." },
  { step: "04", title: "Royal Serving", desc: "Presented traditionally on a fresh banana leaf." }
] as const;

// --- Sub Components ---
const NavLink: React.FC<NavLinkProps> = React.memo(({ href, label, onClick }) => {
  const handleClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      if (onClick) onClick();
    }
  }, [href, onClick]);

  return (
    <a
      href={href}
      onClick={handleClick}
      className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 cursor-pointer font-bold whitespace-nowrap"
    >
      {label}
    </a>
  );
});

NavLink.displayName = 'NavLink';

// Removed old ServiceCard - now using OptimizedServiceCard

const RouterNavLink: React.FC<{ to: string; label: string }> = React.memo(({ to, label }) => (
  <Link
    to={to}
    className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 cursor-pointer font-bold whitespace-nowrap"
  >
    {label}
  </Link>
));

RouterNavLink.displayName = 'RouterNavLink';
const App: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  // const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const menuRef = useRef<StaggeredMenuHandle>(null);
  const navigate = useNavigate();

  // GSAP Refs
  const mainRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const thaliContainerRef = useRef<HTMLDivElement>(null);
  
  // --- Hero Section Parallax & 3D Tilt Hooks ---
  const { scrollY } = useScroll();
  const heroTextY = useTransform(scrollY, [0, 800], [0, -150]);
  const heroImageY = useTransform(scrollY, [0, 800], [0, 50]);
  
  const heroX = useMotionValue(0);
  const heroY = useMotionValue(0);
  const heroRotateX = useTransform(heroY, [-200, 200], [10, -10]);
  const heroRotateY = useTransform(heroX, [-200, 200], [-10, 10]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    heroX.set(e.clientX - centerX);
    heroY.set(e.clientY - centerY);
  };
  const handleHeroMouseLeave = () => { heroX.set(0); heroY.set(0); };

  // Scroll Event for Navbar - optimized with passive listener
  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- OPTIMIZED GSAP ZERO-LAG ANIMATIONS ---
  useGSAP(() => {
    // Kill any existing ScrollTriggers to prevent memory leaks
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    
    // 🌟 VIRTUAL THALI EXPERIENCE — scrub:1.5 for smoother pinned scroll
    const thaliTl = gsap.timeline({
      scrollTrigger: {
        trigger: thaliContainerRef.current,
        start: 'top top',
        end: '+=2500',
        scrub: 1.5,   // ✅ smoother than 1 — reduces jank during fast scroll
        pin: true,
        anticipatePin: 1,
      }
    });

    thaliTl.fromTo('.thali-leaf', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 1 })
           .fromTo('.thali-rice', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-sambar', { x: 150, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-rasam', { x: 150, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-poriyal', { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-kootu', { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-appalam', { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6 })
           .fromTo('.thali-pickle', { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 })
           .fromTo('.thali-tumbler', { x: 100, y: -100, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.6 });

    // 3. REALISTIC ANCIENT SCROLL UNROLL (Desktop Only)
    const mm = gsap.matchMedia();
    
    mm.add("(min-width: 768px)", () => {
      const scrollTl = gsap.timeline({
        scrollTrigger: { 
          trigger: scrollContainerRef.current, 
          start: 'top 15%', 
          end: () => `+=${(document.querySelector('.scroll-paper') as HTMLElement)?.clientHeight || 800}`, 
          scrub: 1.5,   // ✅ smoother scrub
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        },
      });

      scrollTl.fromTo('.scroll-paper', 
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 2, ease: 'none' }, 0
      );
      
      scrollTl.fromTo('.bottom-roller', 
        { y: () => -((document.querySelector('.scroll-paper') as HTMLElement)?.clientHeight || 800) },
        { y: 0, duration: 2, ease: 'none' }, 0
      ); 

      scrollTl.from('.menu-grid-card', { opacity: 0, y: 30, duration: 0.5, stagger: 0.2, ease: 'back.out(1.5)' }, 1);
    });

    // 5. Signature Creations Orbit Entry — play once only
    gsap.from('.orbit-planet', {
      scrollTrigger: { trigger: '#showcase', start: 'top 60%', once: true },
      scale: 0, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(1.2)'
    });

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      mm.revert();
    };

  }, { scope: mainRef, dependencies: [] });

  // Memoize scroll handler
  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Memoize fade up variant
  const fadeUpVariant = useMemo(() => ({
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }), []);

  return (
    <div ref={mainRef} className="relative bg-white min-h-screen font-sans">
      
      {/* ═══ REDESIGNED MINIMAL NAVBAR ═══ */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 shadow-md border-b border-gray-100' : 'bg-white shadow-sm border-b border-gray-200'} px-4 md:px-12 py-2 md:py-3`}
        style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          {/* Logo */}
          <div onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 cursor-pointer">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-full bg-primary-maroon" />
            <span className="text-2xl font-serif font-bold text-primary-maroon tracking-tighter uppercase">DREAMS <span className="text-primary-gold">CATERING</span></span>
          </div>

          {/* Navigation Items & Actions — Right Aligned */}
          <div className="flex items-center gap-6 md:gap-8 ml-auto">
            {/* Main Items — Desktop Only */}
            <div className="hidden xl:flex items-center gap-6 mr-4 text-sm">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold cursor-pointer whitespace-nowrap">
                Home
              </button>
              <RouterNavLink to="/about-us" label="About" />

              <RouterNavLink to="/gallery" label="Gallery" />
              <RouterNavLink to="/reviews" label="Reviews" />

              <RouterNavLink to="/contact" label="Contact" />
            </div>

            {/* Book Now Button with Shine */}
            <ShinyButton 
              onClick={() => navigate('/anbu-thanam')}
              color="#D4AF37"
              shineColor="#ffffff"
              speed={3}
              className="hidden md:inline-block !px-4 !py-1.5"
            >
              <span style={{ fontFamily: "'Kavivanar', cursive", fontSize: '1rem', letterSpacing: '0.05em' }}>அன்பு தானம்</span>
            </ShinyButton>

            {/* Hamburger Toggle */}
            <button
              onClick={() => menuRef.current?.toggle()}
              className="xl:hidden relative w-10 h-10 flex flex-col items-center justify-center gap-[5px] cursor-pointer group"
              aria-label="Open navigation menu"
            >
              <span className="block w-6 h-[2px] bg-secondary-brown rounded-full transition-all duration-300 group-hover:bg-primary-maroon group-hover:w-7" />
              <span className="block w-4 h-[2px] bg-secondary-brown rounded-full transition-all duration-300 group-hover:bg-primary-maroon group-hover:w-7" />
              <span className="block w-5 h-[2px] bg-secondary-brown rounded-full transition-all duration-300 group-hover:bg-primary-maroon group-hover:w-7" />
            </button>
          </div>
        </div>
      </nav>

      {/* ═══ STAGGERED SLIDE-IN MENU ═══ */}
      <StaggeredMenu
        ref={menuRef}
        position="right"
        colors={['#D4AF37', '#6B171F']}
        accentColor="#D4AF37"
        displayItemNumbering={true}
        displaySocials={true}
        socialItems={[
          { label: 'Instagram', link: 'https://instagram.com' },
          { label: 'Facebook', link: 'https://facebook.com' },
        ]}
        items={[
          { label: 'Home', ariaLabel: 'Go to home', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
          { label: 'About', ariaLabel: 'About us page', onClick: () => navigate('/about-us') },

          { label: 'Gallery', ariaLabel: 'View gallery', onClick: () => navigate('/gallery') },
          { label: 'Reviews', ariaLabel: 'Read reviews', onClick: () => navigate('/reviews') },

          { label: 'Contact', ariaLabel: 'Contact us', onClick: () => navigate('/contact') },
        ]}
      />

      {/* CINEMATIC HERO SECTION */}
      <section className="hero-section flex items-center">
        <div className="hero-container grid lg:grid-cols-2 gap-16 lg:gap-12 items-center w-full">
          
          {/* LEFT: Staggered Storytelling Text */}
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
            style={{ y: heroTextY }}
            className="flex flex-col h-auto overflow-visible pt-8 lg:pt-0"
          >
            <motion.p variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8 } } }} className="font-tamil font-black text-primary-gold text-base md:text-2xl mt-4 mb-5 tracking-wide uppercase leading-normal md:leading-relaxed block overflow-visible">
              பாரம்பரிய தென்னிந்திய உணவு விருந்து
            </motion.p>
            
            <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold text-secondary-brown leading-[1.1] mb-8 flex flex-wrap gap-x-4">
              <motion.span variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } } }}>
                Authentic
              </motion.span>
              <motion.span 
                variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } } }} 
                className="relative inline-block"
              >
                <motion.span 
                  initial={{ color: "#5c3a21" }} 
                  animate={{ color: "#7b1e22" }} 
                  transition={{ duration: 1, delay: 0.8 }}
                  className="italic relative z-10"
                >
                  South Indian
                </motion.span>
                <motion.span 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: 1.2, ease: "circOut" }}
                  className="absolute bottom-2 left-0 h-3 md:h-4 bg-primary-gold/40 z-0 -rotate-1"
                />
              </motion.span>
              <motion.span 
                variants={{ hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeOut" } } }}
                whileHover={{ letterSpacing: "2px" }} 
                transition={{ duration: 0.3 }}
                className="cursor-default"
              >
                Heritage
              </motion.span>
            </h1>
            <motion.p 
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 1, delay: 0.8 } } }} 
              className="text-lg md:text-xl text-secondary-brown/70 mb-10 leading-relaxed max-w-lg"
            >
              Experience the royalty of Chettinad, the richness of Mysore, and the simplicity of Tanjore in every bite.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="flex flex-row items-center gap-3 md:gap-5 w-full max-w-md"
            >
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { navigate('/anbu-thanam'); }} 
                className="cursor-pointer bg-primary-maroon hover:bg-[#5c1619] text-primary-gold px-5 md:px-8 py-2 md:py-2.5 rounded-full font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_30px_rgba(212,175,55,0.6)] transition-all duration-300 relative overflow-hidden group border border-primary-gold/30 flex-1 whitespace-nowrap"
              >
                <span className="relative z-10" style={{ fontFamily: "'Kavivanar', cursive", fontSize: '1.2rem', letterSpacing: '0.05em' }}>அன்பு தானம்</span>
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[ripple_1s_ease-in-out_infinite]" />
              </motion.button>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { navigate('/contact'); }} 
                className="cursor-pointer bg-transparent hover:bg-primary-maroon/5 text-primary-maroon px-5 md:px-8 py-2.5 md:py-3 rounded-full font-bold text-sm md:text-base border border-primary-maroon/30 hover:border-primary-maroon transition-all duration-300 flex-1 whitespace-nowrap"
              >
                Contact Us
              </motion.button>
            </motion.div>
          </motion.div>

          {/* RIGHT: 3D Image Interaction with Parallax */}
          <motion.div 
            initial={{ opacity: 0, x: 100, scale: 0.9 }} 
            animate={{ opacity: 1, x: 0, scale: 1 }} 
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }} 
            style={{ y: heroImageY }}
            className="relative lg:h-[600px] mt-0 lg:mt-12 -translate-y-6 md:-translate-y-8 flex items-center justify-center w-full perspective-1000"
          >
            <motion.div 
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              style={{ rotateX: heroRotateX, rotateY: heroRotateY, transformStyle: "preserve-3d" }}
              className="relative z-10 w-full max-w-md lg:max-w-[85%] rounded-[3rem] overflow-hidden shadow-[0_30px_80px_rgba(107,23,31,0.2)] border-8 border-white/90 bg-white/40 cursor-pointer group"
            >
              <motion.div 
                whileHover={{ scale: 1.05 }} 
                transition={{ duration: 0.6 }}
                className="w-full h-full relative"
              >
                {/* Steam Effect — slowed repeat to cut repaints */}
                <div className="absolute top-10 left-1/2 -translate-x-1/2 w-40 h-40 pointer-events-none z-20 mix-blend-screen opacity-50 transition-opacity duration-500 group-hover:opacity-80" style={{ willChange: "transform" }}>
                  <motion.div animate={{ y: [0, -60], x: [-5, 10], opacity: [0, 0.6, 0], scale: [1, 2.5] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.5 }} className="absolute bottom-0 w-24 h-24 -ml-6 -mb-6 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.8)_0%,transparent_70%)]" style={{ willChange: "transform, opacity" }} />
                  <motion.div animate={{ y: [0, -80], x: [5, -15], opacity: [0, 0.5, 0], scale: [1, 3] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1, repeatDelay: 0.5 }} className="absolute bottom-0 left-10 w-32 h-32 -ml-8 -mb-8 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,transparent_70%)]" style={{ willChange: "transform, opacity" }} />
                  <motion.div animate={{ y: [0, -70], x: [-10, -5], opacity: [0, 0.4, 0], scale: [1, 2] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 2, repeatDelay: 0.5 }} className="absolute bottom-0 left-20 w-20 h-20 -ml-5 -mb-5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,transparent_70%)]" style={{ willChange: "transform, opacity" }} />
                </div>
                
                <img src="/assets/hero-thali.png" alt="South Indian Thali" loading="eager" className="w-full aspect-[4/5] object-cover" />
                
                {/* Hover Light Reflection Sweep */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:animate-[sweep_1.5s_ease-in-out_forwards] pointer-events-none" />
              </motion.div>
            </motion.div>
          </motion.div>

        </div>

        {/* Hero Specific Keyframes */}
        <style>{`
          @keyframes ripple {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          @keyframes sweep {
            0% { transform: translateX(-150%) skewX(-30deg); }
            100% { transform: translateX(150%) skewX(-30deg); }
          }
        `}</style>
      </section>

      {/* HERITAGE & STATS — COMPACT ELEGANT VERSION */}
      <section id="about" className="w-full bg-[#f8f5f0] relative overflow-hidden">
        {/* Full-width background container */}
        <div className="w-full h-full absolute inset-0 z-0">
          {/* ─── ELEGANT BACKGROUND DEPTH ─── */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#f8f5f0] via-[#f8f5f0] to-[#e6dfd1]/20 pointer-events-none" />
          
          {/* Full-Cover Kolam Pattern Background */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.035 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            viewport={{ once: true }}
            className="absolute inset-0 w-full h-full pointer-events-none select-none will-change-opacity"
          >
            <img 
              src="/kolam3.png" 
              alt="" 
              loading="lazy" 
              className="w-full h-full object-cover filter grayscale brightness-105 opacity-100" 
              style={{ transform: 'translateZ(0)', willChange: 'transform' }}
            />
          </motion.div>
        </div>

        {/* Content wrapper with proper padding */}
        <div className="relative z-10 w-full">
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true, amount: 0.2 }} 
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.2 } } }}
            className="max-w-7xl mx-auto w-full py-16 md:py-20 lg:py-24 px-4 md:px-6 lg:px-8 flex items-center min-h-screen md:min-h-auto"
          >
          {/* ─── COMPACT ELEVATED CONTENT CARD ─── */}
          <div 
            className="bg-white/90 rounded-[2.5rem] md:rounded-[3rem] border border-white/60 shadow-[0_20px_60px_rgba(0,0,0,0.03)] overflow-hidden p-6 md:p-10 lg:p-12 relative"
            style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
          >
            
            {/* Small Motif Accent */}
            <div className="absolute top-6 left-6 opacity-10 pointer-events-none">
              <svg width="40" height="40" viewBox="0 0 60 60" fill="none" className="text-primary-gold">
                <path d="M30 0L35 25L60 30L35 35L30 60L25 35L0 30L25 25L30 0Z" fill="currentColor"/>
              </svg>
            </div>

            <div className="grid lg:grid-cols-[0.42fr_0.58fr] gap-10 lg:gap-16 items-center">
              {/* LEFT: Balanced Image Frame */}
              <motion.div 
                variants={{ hidden: { opacity: 0, x: -40 }, visible: { opacity: 1, x: 0, transition: { duration: 0.8 } } }}
                className="relative"
              >
                <div className="relative z-10 rounded-[2rem] overflow-hidden shadow-lg border-2 border-white">
                  <img src="/assets/about-kitchen.png" alt="Heritage Kitchen" loading="lazy" className="w-full aspect-[4/3] lg:aspect-square object-cover" />
                </div>
                {/* Compact Floating Badge */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="absolute -bottom-4 -right-4 z-20 bg-primary-maroon text-primary-gold p-4 rounded-2xl shadow-lg border border-primary-gold/10 text-center min-w-[100px]"
                >
                  <p className="text-2xl font-bold font-serif leading-none">30+</p>
                  <p className="text-[8px] uppercase tracking-widest font-bold mt-1">Years Legacy</p>
                </motion.div>
              </motion.div>

              {/* RIGHT: Tightly Aligned Content */}
              <div className="flex flex-col">
                <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } }} className="h-auto overflow-visible">
                  <p className="font-tamil text-primary-gold font-bold uppercase tracking-[0.2em] text-[11px] md:text-xs mt-2 mb-4 flex items-center gap-2 leading-normal block overflow-visible">
                    <span className="w-6 h-[1px] bg-primary-gold"></span>
                    எங்கள் கதை
                  </p>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-brown mb-5 leading-[1.2] font-serif">
                    Preserving <span className="text-primary-maroon italic">Culinary Artistry</span>
                  </h2>
                </motion.div>

                <motion.p 
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.1 } } }}
                  className="text-base md:text-lg text-secondary-brown/70 leading-relaxed mb-8 font-light text-justify"
                >
                  A perfect blend of age-old tradition and distinct flavors! For over 30 years, we have been elevating your celebrations into royal feasts, using secret recipes passed down through generations.
                </motion.p>
                
                <div className="grid grid-cols-2 gap-6 border-t border-secondary-brown/5 pt-8">
                    <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.5, delay: 0.3 } } }}>
                      <h3 className="text-3xl font-bold text-secondary-brown font-serif mb-1">10k+</h3>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary-gold">Happy Guests</p>
                    </motion.div>
                    <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.5, delay: 0.4 } } }}>
                      <h3 className="text-3xl font-bold text-secondary-brown font-serif mb-1">500+</h3>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary-gold">Grand Events</p>
                    </motion.div>
                </div>

                <motion.div 
                  variants={{ hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.5 } } }}
                  className="mt-8"
                >
                   <button 
                     onClick={() => navigate('/about-us')}
                     className="group flex items-center gap-3 text-primary-maroon font-bold uppercase tracking-widest text-[10px] md:text-xs hover:gap-5 transition-all"
                   >
                     Read Our Story
                     <span className="w-8 h-[1px] bg-primary-maroon group-hover:w-12 transition-all" />
                   </button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
        </div>
      </section>

      {/* WHY DREAM'S CATERING & EXPERIENCE SECTION */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            
            {/* Left: Why Dream's Catering */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-secondary-beige/40 p-8 md:p-12 rounded-3xl border border-primary-gold/20 shadow-xl"
            >
              <div className="mb-6">
                <span className="inline-block px-4 py-1 bg-primary-gold/10 text-primary-gold font-bold uppercase tracking-widest text-xs rounded-full mb-3">
                  ⭐ An Exceptional Premium Dining Experience
                </span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-maroon mb-2 flex items-center gap-2">
                  🌿 Why Dream’s Catering?
                </h2>
                <p className="text-secondary-brown/70 italic text-lg font-serif">Elegance. Authenticity. Excellence.</p>
              </div>

              <div className="space-y-6 mt-8">
                {[
                  { title: "Handcrafted Menus", desc: "உங்கள் Event style மற்றும் Taste-க்கு ஏற்ற தனிப்பட்ட மெனு வடிவமைப்பு" },
                  { title: "Premium-Quality Ingredients", desc: "சுத்தம், தரம், சுவை— இதற்கு நாங்கள் முழு கியாரண்டி" },
                  { title: "Signature Dishes", desc: "பாரம்பரிய சுவையில் & நவீன உணவு வகைகளை விருந்தில் இணைத்து பரிமாறுவது" },
                  { title: "Elite Service Standard", desc: "நேர்த்தி, மரியாதை, அனுபவம்—ஒவ்வொரு உணவு பரிமாறலிலும்" },
                  { title: "Complete Hospitality Care", desc: "நீங்கள் உறவினர்களை கவனியுங்கள்; விருந்தினர்களை நாங்கள் கவனிக்கிறோம்" }
                ].map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * idx }}
                    className="flex items-start gap-4"
                  >
                    <div className="mt-1 min-w-[24px] text-primary-gold">✔️</div>
                    <div>
                      <h4 className="font-bold text-primary-maroon text-lg leading-tight">{item.title}</h4>
                      <p className="text-secondary-brown/80 font-tamil text-sm md:text-base mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: The Dream's Experience */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative bg-secondary-beige/40 p-8 md:p-12 rounded-3xl border border-primary-gold/20 shadow-xl h-full flex flex-col justify-center"
            >
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary-gold/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-maroon/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 space-y-8">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-secondary-brown flex items-center gap-3">
                  <span className="text-primary-gold">🌟</span> The Dream’s Experience
                </h2>
                
                <div className="space-y-6 text-lg md:text-xl text-secondary-brown/80 font-tamil leading-relaxed text-justify">
                  <p>
                    உணவு என்பது ஒரு விருந்து மட்டுமல்ல—<br/>
                    உணர்வுகளை உயிர்ப்பிக்கும் முக்கிய தருணம்.
                  </p>
                  
                  <div className="p-6 bg-white border-l-4 border-primary-gold shadow-lg rounded-r-xl">
                    <p className="font-bold text-primary-maroon mb-2">Dream’S Catering-இல், விருந்தினர்களின் ஒவ்வொரு இலையிலும்:</p>
                    <p className="text-secondary-brown">சுவை, வித்தியாசமான மெனு, சுத்தம், அன்பான உபசரிப்பு - இந்த நான்கும் இணைந்திருக்கும்.</p>
                  </div>

                  <p className="font-medium">
                    உங்கள் திருமண நாள் வித விதமான<br/>
                    உணவாலும், சுவையாலும்<br/>
                    ஒரு <span className="font-serif font-bold text-primary-maroon text-2xl italic px-2">Classy Culinary Celebration</span> ஆக உயர்த்துவது—<br/>
                    <span className="text-primary-gold font-bold mt-2 inline-block">அதுவே Dream’s Catering இன் வாக்குறுதி.</span>
                  </p>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

{/* VIRTUAL THALI EXPERIENCE */}
      <section ref={thaliContainerRef} className="relative h-screen w-full bg-secondary-beige flex flex-col items-center justify-center overflow-hidden">
        {/* Kolam Background Overlay */}
        <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-secondary-beige via-secondary-beige/95 to-secondary-beige pointer-events-none" />
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.04 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            viewport={{ once: true }}
            className="absolute inset-0 w-full h-full pointer-events-none select-none will-change-opacity"
          >
            <img src="/assets/kolam-bg.png" alt="" loading="lazy" className="w-full h-full object-cover filter grayscale brightness-105" style={{ transform: 'translateZ(0)', willChange: 'transform' }} />
          </motion.div>
        </div>

        <div className="relative md:absolute md:top-24 w-full text-center z-40 px-4 mt-20 md:mt-0">
          <p className="font-tamil font-black text-primary-gold text-xl mb-2">வாழை இலை விருந்து</p>
          <h2 className="text-4xl md:text-5xl font-bold text-primary-maroon font-serif mb-4">The Traditional Serving</h2>
          <div className="w-16 h-1 bg-primary-gold mx-auto mb-4" />
          
        </div>

        {/* Responsive Container for the Leaf and Food */}
        <div className="relative w-full max-w-[1100px] max-md:aspect-[2.2/1] max-md:h-auto md:h-[60vh] flex items-center justify-center mt-4 md:mt-40 origin-center will-change-transform z-10">
          
          {/* Base Leaf */}
          <img src="/assets/banana-leaf.png" alt="Banana Leaf" loading="lazy" className="thali-leaf absolute w-[95%] md:w-[1000px] object-contain drop-shadow-2xl" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />

          {/* Center Main */}
          <img src="/assets/rice.png" alt="Rice" loading="lazy" className="thali-rice absolute z-10 w-[24%] md:w-[250px] left-[36%] bottom-[20%] drop-shadow-lg" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />
          <img src="/assets/poriyal.png" alt="Poriyal" loading="lazy" className="thali-poriyal absolute z-10 w-[10%] md:w-[100px] bottom-[20%] left-[25%] drop-shadow-md" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />

          {/* Right Side Curries */}
          <img src="/assets/sambar.png" alt="Sambar" loading="lazy" className="thali-sambar absolute z-20 w-[11%] md:w-[120px] right-[30%] bottom-[40%] drop-shadow-md" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />
          <img src="/assets/rasam.png" alt="Rasam" loading="lazy" className="thali-rasam absolute z-20 w-[10%] md:w-[110px] right-[25%] bottom-[20%] drop-shadow-md" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />

          {/* Top Half Veggies */}
          <img src="/assets/appalam.png" alt="Appalam" loading="lazy" className="thali-appalam absolute z-30 w-[13%] md:w-[120px] left-[25%] top-[25%] drop-shadow-xl" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />
          
          <img src="/assets/jilebi.png" alt="jilebi" loading="lazy" className="thali-kootu absolute z-10 w-[5%] md:w-[50px] left-[45%] top-[8%] drop-shadow-md" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />
          <img src="/assets/pickle.png" alt="Pickle" loading="lazy" className="thali-pickle absolute z-10 w-[6%] md:w-[60px] left-[15%] top-[35%] drop-shadow-lg" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />

          {/* Off-Leaf Items */}
          <img src="/assets/tumbler.png" alt="Water Tumbler" loading="lazy" className="thali-tumbler absolute z-10 w-[9%] md:w-[100px] right-[25%] top-[10%] drop-shadow-lg" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />
        </div>
      </section>
      {/* THE ROYAL PROCESS — CLEAN VERSION */}
      <section id="process" className="w-full bg-[#f8f5f0] relative overflow-hidden">
        {/* Full-width background container */}
        <div className="w-full h-full absolute inset-0 z-0">
          {/* === Elegant Depth Background === */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#f8f5f0] via-[#fffdf9] to-[#f8f5f0] pointer-events-none" />
          
          {/* Full-Cover Kolam Pattern Background */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.035 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            viewport={{ once: true }}
            className="absolute inset-0 w-full h-full pointer-events-none select-none will-change-opacity"
          >
            <img src="/assets/kolam-bg.png" alt="" loading="lazy" className="w-full h-full object-cover filter grayscale brightness-105 opacity-100" style={{ transform: 'translateZ(0)', willChange: 'transform' }} />
          </motion.div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10 w-full py-24 md:py-32 lg:py-40 px-4 md:px-6 lg:px-8 min-h-screen">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold text-primary-maroon font-serif mb-4">The Royal Making</h2>
            <div className="w-24 h-1 bg-primary-gold mx-auto" />
            <p className="mt-6 text-secondary-brown/70 italic max-w-2xl mx-auto">Our journey from farm to the royal feast.</p>
          </motion.div>
          
          <div className="relative max-w-5xl mx-auto">
            {/* Animated Gold Connecting Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 top-4 bottom-4 w-[2px] bg-gray-100 block z-0 rounded-full">
               <motion.div 
                 initial={{ height: 0 }} 
                 whileInView={{ height: '100%' }} 
                 transition={{ duration: 2, ease: "easeInOut" }} 
                 viewport={{ once: true }}
                 className="w-full bg-primary-gold rounded-full shadow-[0_0_15px_rgba(212,175,55,0.8)]"
               />
            </div>

            <div className="flex flex-col w-full relative z-10">
              {cookingProcess.map((step, index) => {
                const isLeft = index % 2 === 0;
                return (
                  <div key={index} className="relative w-full md:grid md:grid-cols-[1fr_80px_1fr] items-center group mb-16 md:mb-24 last:mb-0">
                    
                    {/* Left Column (Content or Empty) */}
                    <div className="hidden md:flex justify-end pr-8 lg:pr-12 w-full">
                      {isLeft && (
                        <motion.div 
                          initial={{ opacity: 0, x: -80 }} 
                          whileInView={{ opacity: 1, x: 0 }} 
                          transition={{ duration: 0.6, delay: 0.2 }} 
                          viewport={{ once: true }}
                          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-2xl w-full max-w-md text-right"
                        >
                          <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3">{step.title}</h3>
                          <p className="text-sm text-secondary-brown/80 leading-relaxed">{step.desc}</p>
                        </motion.div>
                      )}
                    </div>

                    {/* Center Column (Pulsing Circle) */}
                    <div className="hidden md:flex justify-center items-center z-10 relative">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        viewport={{ once: true }}
                        className="w-16 h-16 rounded-full bg-primary-maroon border-4 border-white flex items-center justify-center text-primary-gold font-serif text-xl font-bold shadow-[0_0_20px_rgba(107,23,31,0.3)] transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.8)] relative"
                        style={{ animation: 'pulse-circle 3s ease-in-out infinite' }}
                      >
                        {step.step}
                      </motion.div>
                    </div>

                    {/* Right Column (Content or Empty) */}
                    <div className="hidden md:flex justify-start pl-8 lg:pl-12 w-full">
                      {!isLeft && (
                        <motion.div 
                          initial={{ opacity: 0, x: 80 }} 
                          whileInView={{ opacity: 1, x: 0 }} 
                          transition={{ duration: 0.6, delay: 0.2 }} 
                          viewport={{ once: true }}
                          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-2xl w-full max-w-md text-left"
                        >
                          <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3">{step.title}</h3>
                          <p className="text-sm text-secondary-brown/80 leading-relaxed">{step.desc}</p>
                        </motion.div>
                      )}
                    </div>

                    {/* Mobile View (Stacked) */}
                    <motion.div 
                      initial={{ opacity: 0, y: 30 }} 
                      whileInView={{ opacity: 1, y: 0 }} 
                      transition={{ duration: 0.5 }} 
                      viewport={{ once: true }}
                      className="md:hidden flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl w-full relative mt-8"
                    >
                      <div className="w-16 h-16 rounded-full bg-primary-maroon border-4 border-white flex items-center justify-center text-primary-gold font-serif text-xl font-bold shadow-[0_0_20px_rgba(107,23,31,0.3)] absolute -top-8 z-10" style={{ animation: 'pulse-circle 3s ease-in-out infinite' }}>
                        {step.step}
                      </div>
                      <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3 mt-4">{step.title}</h3>
                      <p className="text-sm text-secondary-brown/80 leading-relaxed">{step.desc}</p>
                    </motion.div>
                    
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pulse Animation Keyframes */}
        <style>{`
          @keyframes pulse-circle {
            0%, 100% { transform: scale(1); box-shadow: 0 0 15px rgba(107,23,31,0.3); }
            50% { transform: scale(1.05); box-shadow: 0 0 25px rgba(212,175,55,0.6); }
          }
        `}</style>
      </section>

      {/* SERVICES SECTION — REDESIGNED CLEAN VERSION */}
      <section id="services" className="w-full bg-[#f8f5f0] relative overflow-hidden">
        {/* Full-width background container */}
        <div className="w-full h-full absolute inset-0 z-0">
          {/* === Elegant Depth Background === */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-[#f8f5f0] via-[#fffdf9] to-[#f8f5f0]" />
          
          {/* Full-Cover Kolam Pattern Background */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.035 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            viewport={{ once: true }}
            className="absolute inset-0 w-full h-full pointer-events-none select-none will-change-opacity"
          >
            <img src="/kolam4.png" alt="" loading="lazy" className="w-full h-full object-cover filter grayscale brightness-105 opacity-100" style={{ transform: 'translateZ(0)', willChange: 'transform' }} />
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full py-24 md:py-32 lg:py-40 px-4 md:px-6 lg:px-8">
          <div className="text-center mb-24 relative z-10">
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="text-primary-gold font-bold uppercase tracking-[0.3em] text-xs mb-4"
              >
                Our Offerings
              </motion.p>
              <h2 className="text-4xl md:text-6xl font-bold text-secondary-brown font-serif mb-6">Elevating <span className="text-primary-maroon italic">Every Occasion</span></h2>
              <div className="w-20 h-[1px] bg-primary-gold/50 mx-auto" />
          </div>

          
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-10 relative z-10">
            {services.map((service, index) => (
              <OptimizedServiceCard key={service.title} service={service} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* THE ROYAL SCROLL SECTION (With Food Texture inside Paper) */}
      <section id="menu-scroll" className="w-full bg-secondary-brown relative overflow-hidden">
        <div className="w-full py-20 md:py-24 lg:py-32 px-4 md:px-6 lg:px-8">
          <div className="text-center mb-10"><h2 className="text-4xl md:text-5xl font-bold text-primary-gold font-serif mb-4">The Royal Feast</h2><p className="text-secondary-beige/70 italic">Scroll slowly to unroll the ancient menu...</p></div>
          <div ref={scrollContainerRef} className="relative w-full max-w-5xl mx-auto px-4 mt-10">
            <div className="relative z-30 w-full h-12 md:h-16 bg-gradient-to-b from-[#5c3a21] via-[#a67c52] to-[#5c3a21] rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.5)] border-x-[12px] border-[#d4af37] flex items-center justify-center"><div className="w-[98%] h-[2px] bg-black/20" /></div>
            
            {/* Scroll Paper with Base Ancient Texture */}
            <div className="scroll-paper relative z-20 w-[94%] mx-auto shadow-2xl bg-[#f4e4bc] border-x-4 border-black/10 origin-top overflow-hidden" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/aged-paper.png")', boxShadow: 'inset 0 0 50px rgba(107,23,31,0.1)' }}>
                
                {/* 🌟 NEW: Traditional Food Spices Watermark Background 🌟 */}
                <div className="absolute inset-0 z-0 opacity-[0.07] mix-blend-multiply" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=1000&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center' }}></div>

                <div className="p-10 md:p-16 relative z-10">
                    <div className="text-center mb-12"><img src="/logo.png" alt="Emblem" className="w-16 h-16 mx-auto mb-4 opacity-50 contrast-200 sepia" /><h3 className="font-serif text-3xl md:text-4xl font-black text-primary-maroon uppercase tracking-[0.3em] border-b-2 border-primary-maroon/20 pb-4 inline-block">Grand Menu</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {royalMenu.map((item, i) => (
                            <div key={i} className="menu-grid-card bg-white/95 border border-[#d2b48c] p-8 rounded-tr-3xl rounded-bl-3xl shadow-md hover:bg-white transition-colors duration-300 relative group overflow-hidden">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-primary-gold/20 rounded-bl-full transition-transform group-hover:scale-150" />
                                <h4 className="font-bold text-xl md:text-2xl text-secondary-brown font-serif mb-3 relative z-10">{item.name}</h4>
                                <p className="text-secondary-brown/80 italic text-sm md:text-base leading-relaxed relative z-10">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="bottom-roller relative z-30 w-full h-12 md:h-16 bg-gradient-to-b from-[#5c3a21] via-[#a67c52] to-[#5c3a21] rounded-full shadow-[0_20px_30px_rgba(0,0,0,0.6)] border-x-[12px] border-[#d4af37] -mt-2 flex items-center justify-center"><div className="w-[98%] h-[2px] bg-black/20" /></div>
        </div>
        </div>
      </section>

      {/* SIGNATURE CREATIONS — GPU-optimised per-item orbit */}
      <section id="showcase" className="w-full bg-[#F5F1E7] relative overflow-hidden">
        {/* Static kolam — no JS animation cost */}
        <div className="w-full h-full absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <img src="/assets/kolam-bg.png" alt="" aria-hidden="true" loading="lazy" className="w-[180%] md:w-[120%] lg:w-[80%] max-w-[1000px] object-contain opacity-[0.08] invert" style={{ transform: 'translateZ(0)', willChange: 'transform' }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full py-20 md:py-32 md:pb-16 lg:pt-40 lg:pb-12 px-4 md:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[50vh] md:min-h-screen">

          {/* Heading */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-16 md:mb-24 relative z-10 w-full px-4"
          >
            <p className="font-tamil font-black text-primary-gold text-lg md:text-xl mt-2 mb-5 leading-normal">&#2970;&#3009;&#2997;&#3016; &#2990;&#2993;&#3021;&#2993;&#3009;&#2990;&#3021; &#2990;&#2979;&#2990;&#3021;</p>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-maroon font-serif mb-4">Signature Creations</h2>
          </motion.div>

          {/* Orbit stage */}
          <div className="relative flex items-center justify-center w-full aspect-square max-w-[320px] md:max-w-[500px] lg:max-w-[700px]">

            {/* Center dish — static, zero animation overhead */}
            <div className="z-20 w-[160px] h-[160px] md:w-[240px] md:h-[240px] lg:w-[320px] lg:h-[320px] rounded-full overflow-hidden shadow-2xl border-[4px] md:border-[8px] border-white bg-white">
              <img src="/assets/menu-main-center.png" alt="Center Dish" loading="lazy" className="w-full h-full object-cover" />
            </div>

            {/* Dashed orbit ring — purely static CSS */}
            <div className="absolute rounded-full border-[2px] border-dashed border-primary-gold/40 orbit-ring pointer-events-none" />

            {menuItems.map((item) => (
              <div
                key={item.id}
                className="orbit-planet absolute top-1/2 left-1/2"
                style={{
                  '--oa': `${item.angle}deg`,
                  animationDelay: `${-((item.angle / 360) * 15).toFixed(2)}s`,
                } as React.CSSProperties}
              >
                <div className="orbit-planet-img w-[70px] h-[70px] md:w-[100px] md:h-[100px] lg:w-[130px] lg:h-[130px] rounded-full overflow-hidden shadow-xl border-[3px] md:border-4 border-white bg-white cursor-pointer group">
                  <img
                    src={item.img}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Orbit keyframes */}
        <style>{`
          :root { --orr: 130px; }
          @media (min-width: 768px)  { :root { --orr: 210px; } }
          @media (min-width: 1024px) { :root { --orr: 280px; } }

          .orbit-ring {
            width:  calc(var(--orr) * 2);
            height: calc(var(--orr) * 2);
          }

          .orbit-planet {
            animation: orbit-go 15s linear infinite;
            will-change: transform;
            backface-visibility: hidden;
          }
          @keyframes orbit-go {
            from { transform: translate(-50%,-50%) rotate(var(--oa))                translateY(calc(-1 * var(--orr))); }
            to   { transform: translate(-50%,-50%) rotate(calc(var(--oa) + 360deg)) translateY(calc(-1 * var(--orr))); }
          }

          .orbit-planet-img {
            animation: orbit-counter 15s linear infinite;
            will-change: transform;
            backface-visibility: hidden;
          }
          @keyframes orbit-counter {
            from { transform: rotate(0deg);    }
            to   { transform: rotate(-360deg); }
          }
        `}</style>
      </section>
      <Suspense fallback={<div className="h-64 flex items-center justify-center bg-[#f8f5f0]">Loading Testimonials...</div>}>
        <TestimonialSection />
      </Suspense>

      {/* FOOTER */}
      <footer className="bg-primary-maroon pt-20 pb-10 px-6 md:px-12 text-primary-gold relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-20">
            <div>
              <div className="flex items-center gap-3 mb-8"><img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain rounded-full bg-primary-gold p-1" /><span className="text-3xl font-serif font-bold tracking-tighter uppercase text-white">DREAMS <span className="text-primary-gold">CATERING</span></span></div>
              <p className="text-lg text-white/70 max-w-md leading-relaxed mb-6">Weaving stories through flavors since 1995. Preserving the rich culinary traditions of South India.</p>
              <div className="flex items-center gap-4">
                <a href="https://wa.me/919655598550" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-gold transition-colors text-white">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-6 h-6 object-contain" />
                </a>
                <a href="https://www.instagram.com/dreams_cateringg/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-gold transition-colors text-white">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png" alt="Instagram" className="w-5 h-5 object-contain" />
                </a>
                <a href="https://www.facebook.com/dreamplannerseventmanagement/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-gold transition-colors text-white">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg" alt="Facebook" className="w-5 h-5 object-contain" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold mb-8 uppercase tracking-[0.2em] text-sm">Quick Links</h4>
              <ul className="space-y-4 font-sans opacity-80">
                <li><Link to="/about-us" className="hover:text-white transition-colors block">About Us</Link></li>

                <li><Link to="/gallery" className="hover:text-white transition-colors block">Gallery</Link></li>
                <li><Link to="/reviews" className="hover:text-white transition-colors block">Reviews</Link></li>

                <li><Link to="/contact" className="hover:text-white transition-colors block">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-8 uppercase tracking-[0.2em] text-sm">Contact Us</h4>
              <ul className="space-y-4 font-sans opacity-80 text-sm">
                <li className="leading-relaxed">
                  No.9 , Kulalar Street , Vaalipalayam, <br/>Tirupur-641602, India, 641602.
                </li>
                <li className="mt-2 font-bold text-primary-gold">
                  +91 96555 98550<br/>+91 96555 70404
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-10 flex flex-col md:flex-row justify-between items-center gap-2 md:gap-6 opacity-60 text-sm font-bold">
            <p className="text-center md:text-left">© 2026 Dreams Catering Services.</p>
            <p className="text-center md:text-right">Developed by <a href="https://www.gradixtech.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Gradix Technologies</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;