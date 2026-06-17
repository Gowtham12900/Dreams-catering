import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';

const AdminHeader = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/admin/dashboard') return 'Dashboard';
    if (path.includes('/menu')) return 'Menu Management';
    if (path.includes('/gallery')) return 'Gallery Management';
    if (path.includes('/testimonials')) return 'Testimonials';
    if (path.includes('/enquiries')) return 'Enquiries';
    if (path.includes('/settings')) return 'Settings';
    return 'Admin';
  };

  return (
    <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm relative z-10">
      <div className="flex items-center gap-4">
        <button className="lg:hidden text-[#6B171F]">
          <Menu size={24} />
        </button>
        <h2 className="text-xl font-serif font-bold text-[#6B171F]">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end mr-2">
          <span className="text-sm font-bold text-[#6B171F]">Administrator</span>
          <span className="text-[10px] uppercase tracking-widest text-[#D4AF37]">Dreams Catering</span>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#F5F1E7] border-2 border-[#D4AF37] overflow-hidden">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="Admin Avatar" />
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
