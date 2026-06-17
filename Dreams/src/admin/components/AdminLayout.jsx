import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { Bell, User, LogOut, Menu } from 'lucide-react';
import { useContext, useState, useEffect } from 'react';
import { AdminAuthContext } from '../context/AdminAuthContext';
import api from '../services/api';

export default function AdminLayout() {
  const { logout } = useContext(AdminAuthContext);
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPendingBookings = async () => {
      try {
        const { data } = await api.get('/bookings', { params: { status: 'pending' } });
        if (data && data.data) {
          setPendingCount(data.data.length);
        }
      } catch (error) {
        console.error("Failed to fetch notifications", error);
      }
    };
    
    fetchPendingBookings();
    const intervalId = setInterval(fetchPendingBookings, 60000); // Poll every minute
    return () => clearInterval(intervalId);
  }, [location.pathname]); // Re-fetch when navigating just to keep it fresh

  const getPageTitles = () => {
    switch (location.pathname) {
      case '/admin/dashboard': return { title: 'Dashboard Overview', subtitle: 'Catering Management System' };
      case '/admin/menu': return { title: 'Menu Management', subtitle: 'Manage your catering items' };
      case '/admin/gallery': return { title: 'Gallery Hub', subtitle: 'Manage your portfolio images' };
      case '/admin/testimonials': return { title: 'Customer Reviews', subtitle: 'Manage client feedback' };
      case '/admin/enquiries': return { title: 'Enquiry Portal', subtitle: 'Manage customer requests' };
      default: return { title: 'Admin Portal', subtitle: 'Dreams Catering' };
    }
  };

  const { title, subtitle } = getPageTitles();

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen bg-[#F5F2EC] overflow-hidden font-sans text-[#2B2B2B]">
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden w-full">
        {/* Top Navbar */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 shadow-sm flex-shrink-0 transition-all duration-300 relative z-10 w-full">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Menu */}
            <button 
              onClick={toggleSidebar}
              className="md:hidden p-2 text-gray-500 hover:text-[#D4AF37] transition-colors rounded-lg hover:bg-gray-50"
              aria-label="Toggle menu"
            >
              <Menu size={24} />
            </button>
            
            <div>
              <h2 className="text-lg md:text-2xl font-serif font-bold text-[#2B2B2B]">{title}</h2>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5">{subtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6">
            
            <div className="flex items-center gap-2 md:gap-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-[#2B2B2B]">Super Admin</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Administrator</span>
              </div>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#5A4634] flex items-center justify-center text-[#D4AF37] border-2 border-[#D4AF37] shadow-sm">
                <User size={18} className="md:w-5 md:h-5" />
              </div>
            </div>

            <button 
              onClick={logout}
              className="p-2 text-gray-400 hover:text-[#E74C3C] transition-colors rounded-full hover:bg-red-50"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>
        
        <main className="flex-1 min-h-0 overflow-y-auto p-4 md:p-8 relative w-full" data-lenis-prevent>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
