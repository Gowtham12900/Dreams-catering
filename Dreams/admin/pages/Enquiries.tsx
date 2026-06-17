import { useState, useEffect } from 'react';
import { Check, AlertCircle, Download, RefreshCw } from 'lucide-react';
import adminApi from '../services/api';

interface Booking {
  id: number;
  name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date: string;
  guests: number;
  budget: string;
  message: string;
  status: 'pending' | 'confirmed' | 'rejected';
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-600',
};

const Enquiries = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getBookings(filterStatus ? { status: filterStatus } : undefined);
      setBookings(data);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filterStatus]);

  const handleStatusChange = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      await adminApi.updateBookingStatus(id, status);
      showToast('success', `Status updated to ${status}`);
      load();
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: status as any } : null);
    } catch (e: any) {
      showToast('error', e.message || 'Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExport = async () => {
    try {
      const res = await adminApi.exportBookings();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bookings.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      showToast('error', 'Export failed');
    }
  };

  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-lg text-white text-sm font-bold ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-2xl font-serif font-bold text-[#6B171F]">Booking Enquiries</h1>
        <div className="flex items-center gap-3">
          {/* Filter */}
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#D4AF37] bg-white">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
          </select>
          <button onClick={load} className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-secondary-brown">
            <RefreshCw size={16} />
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 bg-[#D4AF37] text-[#6B171F] px-4 py-2 rounded-xl font-bold text-sm hover:bg-[#c4a032] transition-colors">
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#6B171F]" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-[#6B171F]/40">
            <p className="font-serif italic">No enquiries found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F8F5F0]">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">#</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Client</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Event</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Budget</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Received</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map((b, i) => (
                  <tr key={b.id} className="hover:bg-[#F8F5F0]/50 transition-colors cursor-pointer" onClick={() => setSelected(selected?.id === b.id ? null : b)}>
                    <td className="px-6 py-4 text-xs text-secondary-brown/40 font-mono">{i + 1}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-sm text-secondary-brown">{b.name}</div>
                      <div className="text-xs text-secondary-brown/50">{b.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/70">{b.event_type || '—'}</td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/70"><span className="bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-1 rounded font-semibold text-xs">{b.budget || '—'}</span></td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/70">{formatDate(b.event_date)}</td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/60">{formatDate(b.created_at)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${STATUS_STYLES[b.status] || 'bg-gray-100 text-gray-500'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                      <select
                        value={b.status}
                        onChange={e => handleStatusChange(b.id, e.target.value)}
                        disabled={updatingId === b.id}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-[#D4AF37] bg-white disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Panel */}
      {selected && (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-serif font-bold text-[#6B171F] mb-4">Enquiry Details — {selected.name}</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Phone</span><span className="text-secondary-brown">{selected.phone || '—'}</span></div>
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Email</span><span className="text-secondary-brown">{selected.email || '—'}</span></div>
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Event Type</span><span className="text-secondary-brown">{selected.event_type || '—'}</span></div>
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Event Date</span><span className="text-secondary-brown">{formatDate(selected.event_date)}</span></div>
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Guests</span><span className="text-secondary-brown">{selected.guests || '—'}</span></div>
            <div><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Budget</span><span className="text-secondary-brown font-bold text-[#D4AF37]">{selected.budget || 'Not specified'}</span></div>
            <div className="md:col-span-2"><span className="text-secondary-brown/50 font-bold uppercase text-[10px] tracking-widest block mb-0.5">Message</span><p className="text-secondary-brown bg-[#F8F5F0] p-4 rounded-xl">{selected.message || '—'}</p></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Enquiries;
