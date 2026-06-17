import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Star, Plus, Trash2, Eye, EyeOff, X, Check, Play, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TestimonialsPage() {
  const [activeTab, setActiveTab] = useState('message'); // 'message' or 'video'
  
  const [messageItems, setMessageItems] = useState([]);
  const [videoItems, setVideoItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ 
    client_name: '', review: '', rating: 5, event_type: '', instagram_url: '', is_approved: false 
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      if (activeTab === 'message') {
        const { data } = await api.get('/testimonials');
        setMessageItems(data.data);
      } else {
        const { data } = await api.get('/video-reviews');
        setVideoItems(data.data);
      }
    } catch (e) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [activeTab]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === 'message') {
        if (!form.client_name || !form.review) {
          toast.error('Name and review are required');
          setSaving(false);
          return;
        }
        await api.post('/testimonials', {
          client_name: form.client_name,
          review: form.review,
          rating: form.rating,
          event_type: form.event_type,
          is_approved: form.is_approved ? 1 : 0
        });
      } else {
        if (!form.client_name || !form.instagram_url) {
          toast.error('Name and Instagram URL are required');
          setSaving(false);
          return;
        }
        await api.post('/video-reviews', {
          customer_name: form.client_name,
          event_type: form.event_type,
          review_text: form.review,
          instagram_url: form.instagram_url,
          is_approved: form.is_approved ? 1 : 0
        });
      }
      toast.success(activeTab === 'message' ? 'Testimonial added' : 'Video review added');
      setShowForm(false);
      setForm({ client_name: '', review: '', rating: 5, event_type: '', instagram_url: '', is_approved: false });
      load();
    } catch (e) {
      toast.error('Failed to save review');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleApproval = async (item) => {
    try {
      if (activeTab === 'message') {
        await api.patch(`/testimonials/${item.id}/approve`, { is_approved: !item.is_approved });
        setMessageItems(messageItems.map(i => i.id === item.id ? { ...i, is_approved: !item.is_approved ? 1 : 0 } : i));
      } else {
        await api.patch(`/video-reviews/${item.id}/approve`, { is_approved: !item.is_approved });
        setVideoItems(videoItems.map(i => i.id === item.id ? { ...i, is_approved: !item.is_approved ? 1 : 0 } : i));
      }
      toast.success(item.is_approved ? 'Hidden from website' : 'Published to website');
    } catch (e) {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      if (activeTab === 'message') {
        await api.delete(`/testimonials/${id}`);
        setMessageItems(messageItems.filter(i => i.id !== id));
      } else {
        await api.delete(`/video-reviews/${id}`);
        setVideoItems(videoItems.filter(i => i.id !== id));
      }
      toast.success('Deleted');
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  const items = activeTab === 'message' ? messageItems : videoItems;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2B2B2B]">Customer Reviews</h1>
          <p className="text-gray-500 text-sm mt-1">Manage feedback displayed on your website.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 bg-[#D4AF37] text-white w-full md:w-auto px-4 py-2 md:px-6 md:py-2.5 text-sm md:text-base rounded-[16px] font-bold hover:bg-[#c4a032] transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus size={18} /> Add {activeTab === 'message' ? 'Testimonial' : 'Video Review'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-white rounded-[16px] p-1 shadow-sm border border-gray-100 w-fit">
        <button
          onClick={() => setActiveTab('message')}
          className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-[12px] font-bold text-xs sm:text-sm transition-all ${
            activeTab === 'message' 
              ? 'bg-[#6B171F] text-white shadow-md' 
              : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <MessageSquare size={16} className="w-4 h-4 sm:w-5 sm:h-5" /> Text Reviews
        </button>
        <button
          onClick={() => setActiveTab('video')}
          className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-[12px] font-bold text-xs sm:text-sm transition-all ${
            activeTab === 'video' 
              ? 'bg-[#6B171F] text-white shadow-md' 
              : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Play size={16} className="w-4 h-4 sm:w-5 sm:h-5" /> Video Reviews
        </button>
      </div>

      {/* Grid List */}
      <div className="w-full">
        {loading && items.length === 0 ? (
          <div className="flex justify-center items-center h-64 bg-white rounded-[16px] border border-gray-100 shadow-sm">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#D4AF37] border-r-transparent" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded-[16px] border border-gray-100 shadow-sm text-gray-400">
            <p className="font-serif italic text-lg">No {activeTab === 'message' ? 'testimonials' : 'video reviews'} yet. Add your first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => (
              <motion.div 
                layout
                key={item.id} 
                className="bg-white rounded-[16px] p-6 shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300 flex flex-col group relative overflow-hidden"
              >
                {activeTab === 'video' && (
                  <div className="absolute top-0 right-0 p-3 text-gray-300 opacity-50 group-hover:opacity-100 transition-opacity">
                    <Play size={40} className="text-[#6B171F]/10" />
                  </div>
                )}
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#5A4634]/10 text-[#5A4634] flex items-center justify-center font-serif font-bold text-lg">
                      {(item.client_name || item.customer_name)?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#2B2B2B] text-base">{item.client_name || item.customer_name}</h3>
                      {activeTab === 'message' && (
                        <div className="flex gap-1 mt-0.5">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star key={s} size={12} fill={s <= item.rating ? '#D4AF37' : 'none'} stroke={s <= item.rating ? '#D4AF37' : '#ccc'} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 transition-opacity">
                    <button onClick={() => handleToggleApproval(item)}
                      title={item.is_approved ? 'Hide from website' : 'Publish to website'}
                      className={`p-2 rounded-lg transition-all ${item.is_approved ? 'text-[#F4C430] hover:bg-[#F4C430]/10' : 'text-[#4CAF50] hover:bg-[#4CAF50]/10'}`}>
                      {item.is_approved ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-gray-400 hover:text-[#E74C3C] hover:bg-[#E74C3C]/10 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {activeTab === 'video' ? (
                  <div className="mb-6 flex-grow relative z-10">
                    {item.review_text && <p className="text-gray-600 italic text-sm leading-relaxed mb-3">"{item.review_text}"</p>}
                    <a href={item.instagram_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#6B171F] uppercase tracking-wider hover:underline flex items-center gap-1 mt-2">
                      <Play size={12} /> View Reel
                    </a>
                  </div>
                ) : (
                  <p className="text-gray-600 italic text-sm leading-relaxed mb-6 flex-grow relative z-10">
                    "{item.review}"
                  </p>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto relative z-10">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${item.is_approved ? 'bg-[#4CAF50]' : 'bg-[#F4C430]'}`}></span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      {item.is_approved ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  {item.event_type && (
                    <span className="text-[10px] font-bold text-gray-400 px-2 py-1 rounded-md bg-gray-50 border border-gray-100">
                      {item.event_type}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Form */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[16px] shadow-2xl w-full max-w-lg relative z-10 overflow-hidden"
            >
              <div className="bg-[#5A4634] p-6 text-white flex justify-between items-center">
                <h2 className="text-xl font-serif font-bold text-[#D4AF37]">
                  Add {activeTab === 'message' ? 'Testimonial' : 'Video Review'}
                </h2>
                <button onClick={() => setShowForm(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Client Name *</label>
                  <input required type="text" value={form.client_name} onChange={e => setForm({ ...form, client_name: e.target.value })}
                    className="w-full border border-gray-100 bg-[#F8F5F0]/50 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] transition-colors" />
                </div>

                {activeTab === 'video' && (
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Instagram Reel URL *</label>
                    <input required type="url" placeholder="https://www.instagram.com/reel/..." value={form.instagram_url} onChange={e => setForm({ ...form, instagram_url: e.target.value })}
                      className="w-full border border-gray-100 bg-[#F8F5F0]/50 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] transition-colors" />
                  </div>
                )}

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">
                    {activeTab === 'video' ? 'Short Review Quote (Optional)' : 'Review Content *'}
                  </label>
                  <textarea required={activeTab === 'message'} value={form.review} onChange={e => setForm({ ...form, review: e.target.value })} rows={4}
                    className="w-full border border-gray-100 bg-[#F8F5F0]/50 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] transition-colors resize-none" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {activeTab === 'message' && (
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Rating</label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })}>
                            <Star size={24} fill={s <= form.rating ? '#D4AF37' : 'none'} stroke={s <= form.rating ? '#D4AF37' : '#ccc'} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className={activeTab === 'video' ? 'col-span-2' : ''}>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-secondary-brown/40 block mb-2">Event Type</label>
                    <input type="text" placeholder="e.g. Wedding" value={form.event_type} onChange={e => setForm({ ...form, event_type: e.target.value })}
                      className="w-full border border-gray-100 bg-[#F8F5F0]/50 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] transition-colors" />
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer group pt-2">
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${form.is_approved ? 'bg-[#6B171F] border-[#6B171F]' : 'border-gray-200 group-hover:border-[#6B171F]'}`}>
                    {form.is_approved && <Check size={14} className="text-white" />}
                  </div>
                  <input type="checkbox" className="hidden" checked={form.is_approved} onChange={e => setForm({ ...form, is_approved: e.target.checked })} />
                  <span className="text-sm font-medium text-secondary-brown">Publish immediately on website</span>
                </label>
                
                <div className="flex gap-3 pt-6">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-[12px] font-bold hover:bg-gray-100 transition-colors text-sm">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-3 bg-[#D4AF37] text-white rounded-[12px] font-bold hover:bg-[#c4a032] transition-all disabled:opacity-60 shadow-md text-sm">
                    {saving ? 'Adding...' : 'Add ' + (activeTab === 'message' ? 'Testimonial' : 'Video Review')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
