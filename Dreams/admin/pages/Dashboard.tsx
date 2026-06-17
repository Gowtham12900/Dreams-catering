import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  ShoppingBag, 
  Calendar,
  Clock,
  ArrowUpRight,
  Image as ImageIcon
} from 'lucide-react';
import adminApi from '../services/api';

const StatCard = ({ title, value, icon, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-between h-full"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
        {icon}
      </div>
      <ArrowUpRight size={16} className="text-gray-300" />
    </div>
    <div>
      <h3 className="text-secondary-brown/50 text-xs font-bold uppercase tracking-widest mb-1">{title}</h3>
      <p className="text-3xl font-serif font-bold text-secondary-brown">{value}</p>
    </div>
  </motion.div>
);

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-600',
  confirmed: 'bg-green-100 text-green-600',
  rejected: 'bg-red-100 text-red-500',
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEnquiries: 0,
    totalMenuItems: 0,
    totalGallery: 0,
    pendingEnquiries: 0,
    confirmedEnquiries: 0,
    avgResponseHours: 0,
    recentBookings: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await adminApi.getDashboard();
        if (res.success) setStats(res.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#6B171F]">Overview</h1>
          <p className="text-secondary-brown/60 text-sm">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100">
          <Calendar size={18} className="text-[#D4AF37]" />
          <span className="text-sm font-bold text-[#6B171F]">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Enquiries" 
          value={loading ? '…' : stats.totalEnquiries} 
          icon={<Users size={24} className="text-blue-500" />} 
          color="bg-blue-100" 
        />
        <StatCard 
          title="Pending" 
          value={loading ? '…' : stats.pendingEnquiries} 
          icon={<Clock size={24} className="text-yellow-600" />} 
          color="bg-yellow-100" 
        />
        <StatCard 
          title="Menu Items" 
          value={loading ? '…' : stats.totalMenuItems} 
          icon={<ShoppingBag size={24} className="text-[#6B171F]" />} 
          color="bg-[#F8F5F0]" 
        />
        <StatCard 
          title="Gallery Photos" 
          value={loading ? '…' : stats.totalGallery} 
          icon={<ImageIcon size={24} className="text-green-600" />} 
          color="bg-green-100" 
        />
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xl font-serif font-bold text-[#6B171F]">Recent Enquiries</h3>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-t-4 border-[#6B171F]" />
            </div>
          ) : stats.recentBookings.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-secondary-brown/40 italic font-serif">No enquiries yet.</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#F8F5F0]">
                <tr>
                  <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Client Name</th>
                  <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Event Type</th>
                  <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Phone</th>
                  <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentBookings.map((item: any, i: number) => (
                  <tr key={item.id ?? i} className="hover:bg-[#F8F5F0]/50 transition-colors">
                    <td className="px-8 py-5 text-sm font-bold text-secondary-brown">{item.name}</td>
                    <td className="px-8 py-5 text-sm text-secondary-brown/70">{item.event_type || '—'}</td>
                    <td className="px-8 py-5 text-sm text-secondary-brown/70">{item.phone || '—'}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${STATUS_STYLES[item.status] || 'bg-gray-100 text-gray-500'}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
