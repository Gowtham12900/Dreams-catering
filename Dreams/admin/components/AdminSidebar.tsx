import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  Image as ImageIcon, 
  MessageSquare, 
  Settings, 
  LogOut,
  ChevronRight,
  Star
} from 'lucide-react';

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Menu', path: '/admin/dashboard/menu', icon: <UtensilsCrossed size={20} /> },
    { name: 'Gallery', path: '/admin/dashboard/gallery', icon: <ImageIcon size={20} /> },
    { name: 'Testimonials', path: '/admin/dashboard/testimonials', icon: <Star size={20} /> },
    { name: 'Enquiries', path: '/admin/dashboard/enquiries', icon: <MessageSquare size={20} /> },
    { name: 'Settings', path: '/admin/dashboard/settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className="w-64 bg-[#6B171F] text-white flex flex-col shadow-2xl h-full">
      <div className="p-6 border-b border-white/10 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#D4AF37] rounded-full flex items-center justify-center text-[#6B171F]">
          <Settings size={24} />
        </div>
        <div>
          <h1 className="font-serif font-bold text-lg leading-tight uppercase tracking-tighter">
            Admin <span className="text-[#D4AF37]">Portal</span>
          </h1>
        </div>
      </div>

      <nav className="flex-grow py-6 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'bg-[#D4AF37] text-[#6B171F] font-bold shadow-lg shadow-[#D4AF37]/20 translate-x-1' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="flex-grow">{item.name}</span>
              {isActive && <ChevronRight size={16} />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white/70 hover:bg-red-500/20 hover:text-red-400 transition-all duration-300"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
