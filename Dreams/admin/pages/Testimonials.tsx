import { useState, useEffect } from 'react';
import { Star, Plus, Trash2, Check, AlertCircle, Eye, EyeOff, X } from 'lucide-react';
import adminApi from '../services/api';

interface Testimonial {
  id: number;
  client_name: string;
  review: string;
  rating: number;
  event_type: string;
  is_approved: number;
}

const EMPTY_FORM = { client_name: '', review: '', rating: 5, event_type: '', is_approved: false };

const Testimonials = () => {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getTestimonials();
      setItems(data);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.client_name || !form.review) {
      showToast('error', 'Name and review are required');
      return;
    }
    setSaving(true);
    try {
      await adminApi.createTestimonial({
        client_name: form.client_name,
        review: form.review,
        rating: Number(form.rating),
        event_type: form.event_type,
        is_approved: form.is_approved,
      });
      showToast('success', 'Testimonial added');
      setShowForm(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e: any) {
      showToast('error', e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleApproval = async (item: Testimonial) => {
    try {
      await adminApi.toggleTestimonialApproval(item.id, !item.is_approved);
      showToast('success', item.is_approved ? 'Hidden from website' : 'Now visible on website');
      load();
    } catch (e: any) {
      showToast('error', e.message || 'Update failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await adminApi.deleteTestimonial(id);
      showToast('success', 'Testimonial deleted');
      load();
    } catch (e: any) {
      showToast('error', e.message || 'Delete failed');
    }
  };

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
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-serif font-bold text-[#6B171F]">Testimonials</h1>
        <button onClick={() => { setForm(EMPTY_FORM); setShowForm(true); }}
          className="flex items-center gap-2 bg-[#D4AF37] text-[#6B171F] px-6 py-2 rounded-xl font-bold hover:bg-[#c4a032] transition-colors shadow-lg shadow-[#D4AF37]/20">
          <Plus size={18} /> Add Testimonial
        </button>
      </div>

      {/* Cards */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#6B171F]" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-[#6B171F]/40">
            <p className="font-serif italic">No testimonials yet. Add one above.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {items.map(item => (
              <div key={item.id} className="p-6 flex flex-col md:flex-row md:items-start gap-4 hover:bg-[#F8F5F0]/40 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-secondary-brown">{item.client_name}</h3>
                    {item.event_type && (
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-[#F8F5F0] text-secondary-brown/60 px-2 py-0.5 rounded-full">{item.event_type}</span>
                    )}
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${item.is_approved ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                      {item.is_approved ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} size={14} fill={s <= item.rating ? '#D4AF37' : 'none'} stroke={s <= item.rating ? '#D4AF37' : '#ccc'} />
                    ))}
                  </div>
                  <p className="text-sm text-secondary-brown/70 italic">"{item.review}"</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleToggleApproval(item)}
                    title={item.is_approved ? 'Hide from website' : 'Publish to website'}
                    className={`p-2 rounded-xl transition-colors ${item.is_approved ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                    {item.is_approved ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg p-8 space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-serif font-bold text-[#6B171F]">Add Testimonial</h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-gray-100"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <input type="text" placeholder="Client Name *" value={form.client_name} onChange={e => setForm({ ...form, client_name: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
              <textarea placeholder="Review *" value={form.review} onChange={e => setForm({ ...form, review: e.target.value })} rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-secondary-brown/60 uppercase tracking-widest mb-1 block">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })}>
                        <Star size={22} fill={s <= form.rating ? '#D4AF37' : 'none'} stroke={s <= form.rating ? '#D4AF37' : '#ccc'} />
                      </button>
                    ))}
                  </div>
                </div>
                <input type="text" placeholder="Event Type" value={form.event_type} onChange={e => setForm({ ...form, event_type: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_approved} onChange={e => setForm({ ...form, is_approved: e.target.checked })} className="w-4 h-4 accent-[#6B171F]" />
                <span className="text-sm font-medium text-secondary-brown">Publish immediately (visible on website)</span>
              </label>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowForm(false)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-[#6B171F] text-[#D4AF37] rounded-xl text-sm font-bold hover:bg-[#5c1619] disabled:opacity-60">
                {saving ? 'Saving…' : 'Add Testimonial'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Testimonials;
