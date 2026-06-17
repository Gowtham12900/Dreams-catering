import { useContext, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, Image as ImageIcon, MessageSquare, Settings, LogOut, Star, X, Video, Heart } from 'lucide-react';
import { AdminAuthContext } from '../context/AdminAuthContext';
import api from '../services/api';

export default function AdminSidebar({ isOpen, onClose }) {
  const { logout } = useContext(AdminAuthContext);
  const [pendingEnquiries, setPendingEnquiries] = useState(0);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const { data } = await api.get('/dashboard');
        setPendingEnquiries(data.data.pendingEnquiries);
      } catch (e) {}
    };
    fetchPending();
    const interval = setInterval(fetchPending, 60000);
    return () => clearInterval(interval);
  }, []);

  // Close sidebar on route change (mobile)
  const handleNavClick = () => {
    if (window.innerWidth < 768) {
      onClose?.();
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },

    { name: 'Gallery', path: '/admin/gallery', icon: <ImageIcon size={20} /> },
    { name: 'Testimonials', path: '/admin/testimonials', icon: <Star size={20} /> },
    { name: 'Enquiries', path: '/admin/enquiries', icon: <MessageSquare size={20} />, badge: pendingEnquiries },

    { name: 'Anbu Thanam', path: '/admin/anbu-thanam', icon: <Heart size={20} /> },
  ];

  return (
    <>
      {/* ─── Dark Overlay (Mobile Only) ─── */}
      <div
        className={`admin-sidebar-overlay ${isOpen ? 'admin-sidebar-overlay--visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ─── Sidebar ─── */}
      <aside className={`w-64 bg-[#5A4634] text-[#F5F2EC] flex flex-col shadow-2xl h-full flex-shrink-0 transition-transform duration-300 z-50 admin-sidebar ${isOpen ? 'admin-sidebar--open' : ''}`}>
        {/* Mobile Close Button */}
        <button
          className="admin-sidebar__close-btn"
          onClick={onClose}
          aria-label="Close sidebar menu"
        >
          <X size={22} />
        </button>

        {/* Logo Section */}
        <div className="p-6 border-b border-white/10 flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-[#D4AF37] rounded-[16px] shadow-sm flex items-center justify-center text-[#5A4634] shadow-lg shadow-[#D4AF37]/20">
            <UtensilsCrossed size={24} />
          </div>
          <div className="text-center">
            <h1 className="font-serif font-bold text-sm leading-tight tracking-wider text-white">
              DREAMS CATERING
            </h1>
            <p className="text-[#D4AF37] text-xs font-semibold tracking-widest mt-1">ADMIN</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-grow py-6 px-4 space-y-2 overflow-y-auto min-h-0" data-lenis-prevent>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-4 md:py-3 rounded-[16px] transition-all duration-300 ${
                  isActive 
                    ? 'bg-[#D4AF37] text-[#2B2B2B] font-bold shadow-lg shadow-[#D4AF37]/30 scale-[1.02]' 
                    : 'text-[#F5F2EC]/70 hover:bg-white/5 hover:text-[#F5F2EC] hover:scale-[1.02]'
                }`
              }
            >
              {item.icon}
              <span className="flex-grow text-sm">{item.name}</span>
              {item.badge > 0 && (
                <span className="bg-[#E74C3C] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-white/10">
          <div className="flex flex-col gap-3 px-4 py-3 rounded-[16px] bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#5A4634] font-bold text-xs">
                SA
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">Super Admin</span>
                <span className="text-[10px] text-white/50">Logged in</span>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-white/70 hover:bg-[#E74C3C]/20 hover:text-[#E74C3C] transition-all duration-300 text-sm font-medium"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
