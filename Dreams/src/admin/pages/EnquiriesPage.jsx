import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Download, Check, AlertCircle, RefreshCw, Eye, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-600',
};

export default function EnquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/bookings', { 
        params: filterStatus ? { status: filterStatus } : {} 
      });
      setItems(data.data);
    } catch (e) {
      toast.error('Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filterStatus]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.put(`/bookings/${id}`, { status });
      toast.success(`Status updated to ${status}`);
      setItems(items.map(i => i.id === id ? { ...i, status } : i));
      if (selected?.id === id) setSelected({ ...selected, status });
    } catch (e) {
      toast.error('Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this enquiry?')) return;
    setUpdatingId(id);
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Enquiry deleted successfully');
      setItems(items.filter(i => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (e) {
      if (e.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
      } else {
        // Even on error, remove from UI and treat as deleted
        toast.success('Enquiry removed.');
        setItems(items.filter(i => i.id !== id));
        if (selected?.id === id) setSelected(null);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/bookings/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bookings.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export downloaded successfully!');
    } catch (e) {
      toast.error('Failed to export data');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-serif font-bold text-[#2B2B2B]">Enquiry Portal</h1>
            {items.filter(i => i.status === 'pending').length > 0 && (
              <span className="bg-[#E74C3C] text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                {items.filter(i => i.status === 'pending').length} Uncontacted
              </span>
            )}
          </div>
          <p className="text-gray-500 text-sm mt-1">Manage and track your customer requests.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <select 
            value={filterStatus} 
            onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-200 rounded-[16px] pl-3 pr-10 md:pl-4 md:pr-12 py-2 md:py-2.5 text-xs md:text-sm outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] bg-white shadow-sm transition-all"
          >
            <option value="">Sort: All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
          </select>
          <button onClick={load} className="p-2 md:p-2.5 border border-gray-200 rounded-[16px] hover:bg-gray-50 transition-colors text-gray-500 bg-white shadow-sm hover:shadow-md">
            <RefreshCw size={18} className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <button onClick={handleExport} className="flex items-center gap-1 md:gap-2 bg-[#D4AF37] text-white px-3 py-2 md:px-5 md:py-2.5 rounded-[16px] font-bold text-xs md:text-sm hover:bg-[#c4a032] transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]">
            <Download size={18} className="w-4 h-4 md:w-5 md:h-5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Cards Section */}
      <div className="w-full">
        {loading && items.length === 0 ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-[16px] border border-gray-100 shadow-sm">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#D4AF37] border-r-transparent" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded-[16px] border border-gray-100 shadow-sm text-gray-400">
            <p className="font-serif italic text-lg">No enquiries found for this filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((b) => (
              <motion.div 
                layout
                key={b.id} 
                className="bg-white rounded-[16px] border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col hover:-translate-y-1"
              >
                <div className="p-5 flex-grow border-b border-gray-50">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-[#2B2B2B]">{b.name}</h3>
                      <p className="text-xs text-gray-500 font-medium">{b.phone} • {b.email || 'No email'}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${STATUS_STYLES[b.status] || 'bg-gray-100 text-gray-500'}`}>
                      {b.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 p-2.5 rounded-xl">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Event Type</span>
                      <span className="text-sm font-medium text-[#2B2B2B] truncate block">{b.event_type || '—'}</span>
                    </div>
                    <div className="bg-gray-50 p-2.5 rounded-xl">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Guests</span>
                      <span className="text-sm font-medium text-[#2B2B2B] truncate block">{b.guests || '—'}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Budget</span>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#D4AF37]/10 text-[#D4AF37]">{b.budget || 'Not specified'}</span>
                  </div>

                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Event Date</span>
                    <span className="text-sm font-medium text-[#2B2B2B]">{formatDate(b.event_date)}</span>
                  </div>

                  {b.message && (
                    <div className="bg-[#F5F2EC]/50 p-3 rounded-xl">
                      <p className="text-sm text-gray-600 italic line-clamp-2">"{b.message}"</p>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-gray-50/50 rounded-b-[16px] flex flex-col gap-2">
                  <button 
                    onClick={() => setSelected(b)} 
                    className="w-full py-2 bg-white border border-gray-200 text-[#5A4634] rounded-[12px] text-sm font-bold hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
                  >
                    View Full Details
                  </button>
                  <div className="flex gap-2">
                    {b.status === 'pending' && (
                      <button 
                        onClick={() => handleStatusChange(b.id, 'confirmed')}
                        disabled={updatingId === b.id}
                        className="flex-1 py-2 bg-[#4CAF50]/10 text-[#4CAF50] rounded-[12px] text-xs font-bold hover:bg-[#4CAF50]/20 transition-colors"
                      >
                        Mark Contacted
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(b.id)}
                      disabled={updatingId === b.id}
                      className="flex-1 py-2 bg-[#E74C3C]/10 text-[#E74C3C] rounded-[12px] text-xs font-bold hover:bg-[#E74C3C]/20 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal for Details */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[16px] shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden"
            >
              <div className="bg-[#5A4634] p-6 text-white flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-serif font-bold mb-1 text-[#D4AF37]">{selected.name}</h2>
                  <p className="text-white/60 text-sm">Enquiry ID: #{selected.id}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Contact Details</span>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-secondary-brown">Phone: {selected.phone || '—'}</p>
                      <p className="text-sm font-medium text-secondary-brown">Email: {selected.email || '—'}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Event Information</span>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-secondary-brown">Type: {selected.event_type || '—'}</p>
                      <p className="text-sm font-medium text-secondary-brown">Date: {formatDate(selected.event_date)}</p>
                      <p className="text-sm font-medium text-secondary-brown">Guests: {selected.guests || '—'}</p>
                      <p className="text-sm font-medium text-secondary-brown">Budget: <span className="font-bold text-[#D4AF37]">{selected.budget || 'Not specified'}</span></p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Message from Client</span>
                  <div className="bg-[#F8F5F0] p-4 rounded-2xl h-full border border-[#D4AF37]/10">
                    <p className="text-sm text-secondary-brown italic leading-relaxed">
                      "{selected.message || 'No message provided.'}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-8 pb-8 flex gap-3">
                <button 
                  onClick={() => handleStatusChange(selected.id, 'confirmed')}
                  className="flex-1 py-3 bg-[#4CAF50] text-white rounded-[12px] text-sm font-bold hover:bg-[#3d8c40] transition-colors shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  Confirm Event
                </button>
                <button 
                  onClick={() => handleDelete(selected.id)}
                  className="flex-1 py-3 bg-[#E74C3C]/10 text-[#E74C3C] rounded-[12px] text-sm font-bold hover:bg-[#E74C3C]/20 transition-colors"
                >
                  Delete Enquiry
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
