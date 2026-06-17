import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  UtensilsCrossed,
  Image as ImageIcon,
  Star,
  MessageSquare,
  Plus,
  Upload,
  ArrowRight,
  Heart
} from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import { Link } from 'react-router-dom';

const STATUS_STYLES = {
  pending: 'bg-[#F4C430]/20 text-[#D4AF37]',
  confirmed: 'bg-[#4CAF50]/20 text-[#4CAF50]',
  rejected: 'bg-[#E74C3C]/20 text-[#E74C3C]',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/dashboard');
      setStats(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-[#D4AF37] border-r-transparent"></div>
    </div>
  );

  const totalEnquiries = stats?.totalEnquiries || 0;
  const pendingEnquiries = stats?.pendingEnquiries || 0;
  const successCount = totalEnquiries - pendingEnquiries;
  const conversionRate = totalEnquiries > 0 ? Math.round((successCount / totalEnquiries) * 100) : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2B2B2B]">Executive Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Real-time performance metrics</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <Link to="/admin/anbu-thanam" className="flex items-center gap-1 md:gap-2 bg-white px-3 py-2 md:px-4 md:py-2.5 rounded-[16px] shadow-sm border border-gray-100 hover:shadow-md transition-all text-xs md:text-sm font-bold text-[#2B2B2B] hover:scale-[1.02] active:scale-[0.98]">
            <Heart size={16} className="text-[#D4AF37]" />
            Anbu Thanam
          </Link>
          <Link to="/admin/gallery" className="flex items-center gap-1 md:gap-2 bg-white px-3 py-2 md:px-4 md:py-2.5 rounded-[16px] shadow-sm border border-gray-100 hover:shadow-md transition-all text-xs md:text-sm font-bold text-[#2B2B2B] hover:scale-[1.02] active:scale-[0.98]">
            <Upload size={16} className="text-[#D4AF37]" />
            Upload Gallery
          </Link>
          <Link to="/admin/testimonials" className="flex items-center gap-1 md:gap-2 bg-[#5A4634] text-white px-3 py-2 md:px-4 md:py-2.5 rounded-[16px] shadow-sm shadow-[#5A4634]/20 hover:shadow-lg transition-all text-xs md:text-sm font-bold hover:scale-[1.02] active:scale-[0.98]">
            <Star size={16} className="text-[#D4AF37]" />
            Testimonials
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Anbu Thanam" 
          value={stats?.totalAnbuThanam || 0} 
          icon={<Heart size={22} className="text-[#5A4634]" />} 
          color="bg-[#F5F2EC]" 
        />
        <StatCard 
          title="Gallery Assets" 
          value={stats?.totalGallery || 0} 
          icon={<ImageIcon size={22} className="text-[#D4AF37]" />} 
          color="bg-[#5A4634]/5" 
        />
        <StatCard 
          title="Testimonials" 
          value={stats?.totalTestimonials || 0} 
          icon={<Star size={22} className="text-[#5A4634]" />} 
          color="bg-[#F5F2EC]" 
        />
        <StatCard 
          title="Total Enquiries" 
          value={stats?.totalEnquiries || 0} 
          icon={<MessageSquare size={22} className="text-[#E74C3C]" />} 
          color="bg-[#E74C3C]/10" 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Table */}
        <div className="xl:col-span-2 bg-white rounded-[16px] shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
            <h3 className="text-xl font-serif font-bold text-[#2B2B2B]">Recent Submissions</h3>
            <Link 
              to="/admin/enquiries"
              className="text-xs font-bold text-[#D4AF37] hover:underline uppercase tracking-widest flex items-center gap-1"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F5F2EC]">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Client</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Event Type</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats?.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#5A4634]/10 flex items-center justify-center text-[#5A4634] font-bold text-sm">
                          {b.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#2B2B2B]">{b.name}</div>
                          <div className="text-xs text-gray-400 font-medium">{b.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">{b.event_type}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide capitalize ${STATUS_STYLES[b.status] || 'bg-gray-100 text-gray-500'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to="/admin/enquiries" className="inline-flex p-2 rounded-full hover:bg-[#D4AF37]/10 text-gray-400 hover:text-[#D4AF37] transition-colors">
                        <ArrowRight size={18} />
                      </Link>
                    </td>
                  </tr>
                ))}
                {(!stats?.recentBookings || stats?.recentBookings.length === 0) && (
                  <tr>
                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400 italic text-sm">
                      No recent submissions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Stats / Feedback */}
        <div className="space-y-6">
          <div className="bg-[#5A4634] rounded-[16px] p-6 shadow-lg relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-serif font-bold text-white">Enquiry Status</h3>
                <div className="p-2 bg-white/10 rounded-lg">
                  <TrendingUp size={20} className="text-[#D4AF37]" />
                </div>
              </div>
              
              <div className="mb-6">
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-white/70">Conversion Rate</span>
                  <span className="text-[#D4AF37] font-bold">{conversionRate}%</span>
                </div>
                <div className="w-full bg-black/20 h-2.5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${conversionRate}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="bg-[#D4AF37] h-full rounded-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 rounded-[12px] p-4 border border-white/5">
                  <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">Total</p>
                  <p className="text-2xl font-serif font-bold text-white">{totalEnquiries}</p>
                </div>
                <div className="bg-white/10 rounded-[12px] p-4 border border-white/5">
                  <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">Success</p>
                  <p className="text-2xl font-serif font-bold text-[#4CAF50]">{successCount}</p>
                </div>
              </div>
            </div>
            {/* Background Accent */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#D4AF37] opacity-5 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-white opacity-5 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Ensure TrendingUp is available in the component by adding this local import substitute or adding to the imports at top
import { TrendingUp } from 'lucide-react';
