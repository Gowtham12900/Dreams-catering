import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Instagram, Facebook } from 'lucide-react';
import ShinyText from './ShinyText';
import StaggeredMenu, { type StaggeredMenuHandle } from './StaggeredMenu';
import ShinyButton from './ShinyButton';

interface PageLayoutProps {
  children: React.ReactNode;
  title: string;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, title }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef<StaggeredMenuHandle>(null);
  const navigate = useNavigate();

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

  return (
    <div className="relative bg-white min-h-screen font-sans flex flex-col">
      <div className="kolam-pattern fixed inset-0 z-0 pointer-events-none opacity-5" />
      
      {/* ═══ MINIMAL NAVBAR ═══ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 shadow-md border-b border-gray-100' : 'bg-white shadow-sm border-b border-gray-200'} px-4 md:px-12 py-2 md:py-3`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 cursor-pointer">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-full bg-primary-maroon" />
            <span className="text-2xl font-serif font-bold text-primary-maroon tracking-tighter uppercase">DREAMS <span className="text-primary-gold">CATERING</span></span>
          </Link>

          {/* Navigation Items & Actions — Right Aligned */}
          <div className="flex items-center gap-6 md:gap-8 ml-auto">
            {/* Main Items — Desktop Only */}
            <div className="hidden xl:flex items-center gap-6 mr-4 text-sm">
              <Link to="/" className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold whitespace-nowrap">
                Home
              </Link>
              <Link to="/about-us" className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold whitespace-nowrap">
                About
              </Link>
              <Link to="/gallery" className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold whitespace-nowrap">
                Gallery
              </Link>
              <Link to="/reviews" className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold whitespace-nowrap">
                Reviews
              </Link>
              <Link to="/contact" className="font-sans text-secondary-brown hover:text-primary-maroon transition-colors duration-300 font-bold whitespace-nowrap">
                Contact
              </Link>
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
        displayItemNumbering={false}
        displaySocials={true}
        socialItems={[
          { label: 'Instagram', link: 'https://www.instagram.com/dreams_cateringg/', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png" alt="Instagram" className="w-6 h-6 object-contain" /> },
          { label: 'Facebook', link: 'https://www.facebook.com/dreamplannerseventmanagement/', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg" alt="Facebook" className="w-6 h-6 object-contain" /> },
        ]}
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'About', onClick: () => navigate('/about-us') },

          { label: 'Gallery', onClick: () => navigate('/gallery') },
          { label: 'Reviews', onClick: () => navigate('/reviews') },

          { label: 'Contact', onClick: () => navigate('/contact') },
        ]}
      />

      {/* HERO SECTION FOR PAGES */}
      <div className="pt-24 pb-6 md:pt-28 md:pb-8 bg-primary-maroon text-center relative z-10 overflow-hidden">
         <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')]" />
         <h1 className="text-3xl md:text-4xl font-bold font-serif relative z-10 tracking-wide">
           <ShinyText 
             text={title} 
             color="#d4af37" 
             shineColor="#ffffff" 
             speed={3} 
             spread={100} 
             direction="left"
           />
         </h1>
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-grow relative z-10">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="bg-primary-maroon pt-16 pb-8 px-6 md:px-12 text-primary-gold relative z-10 overflow-hidden mt-auto">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-6"><img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-full bg-primary-gold p-1" /><span className="text-2xl font-serif font-bold tracking-tighter uppercase text-white">DREAMS <span className="text-primary-gold">CATERING</span></span></div>
              <p className="text-sm text-white/70 max-w-md leading-relaxed mb-6">Weaving stories through flavors since 1995. Preserving the rich culinary traditions of South India.</p>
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
              <h4 className="text-white font-bold mb-6 uppercase tracking-[0.2em] text-sm">Quick Links</h4>
              <ul className="space-y-3 font-sans opacity-80 text-sm">
                <li><Link to="/about-us" className="hover:text-white transition-colors block">About Us</Link></li>

                <li><Link to="/gallery" className="hover:text-white transition-colors block">Gallery</Link></li>
                <li><Link to="/reviews" className="hover:text-white transition-colors block">Reviews</Link></li>

                <li><Link to="/contact" className="hover:text-white transition-colors block">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6 uppercase tracking-[0.2em] text-sm">Contact Us</h4>
              <ul className="space-y-3 font-sans opacity-80 text-sm">
                <li className="leading-relaxed">
                  No.9 , Kulalar Street , Vaalipalayam, <br/>Tirupur-641602, India, 641602.
                </li>
                <li className="mt-2 font-bold text-primary-gold">
                  +91 96555 98550<br/>+91 96555 70404
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-2 md:gap-4 opacity-60 text-xs font-bold">
            <p className="text-center md:text-left">© 2026 Dreams Catering Services.</p>
            <p className="text-center md:text-right">Developed by <a href="https://www.gradixtech.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Gradix Technologies</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PageLayout;
