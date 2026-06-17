import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, X, Check, AlertCircle } from 'lucide-react';
import adminApi from '../services/api';

const BASE_URL = 'http://localhost:5000';

interface MenuItem {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  is_active: number;
}

const EMPTY_FORM = { title: '', description: '', price: '', category: '', is_active: true };

const MenuManagement = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getMenu();
      setItems(data);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({
      title: item.title,
      description: item.description || '',
      price: item.price,
      category: item.category || '',
      is_active: !!item.is_active,
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.category) {
      showToast('error', 'Title and Category are required');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('price', String(form.price || 0));
      fd.append('category', form.category);
      fd.append('is_active', form.is_active ? 'true' : 'false');
      if (imageFile) fd.append('image', imageFile);

      if (editItem) {
        await adminApi.updateMenuItem(editItem.id, fd);
        showToast('success', 'Item updated successfully');
      } else {
        await adminApi.createMenuItem(fd);
        showToast('success', 'Item added successfully');
      }
      setShowForm(false);
      load();
    } catch (e: any) {
      showToast('error', e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await adminApi.deleteMenuItem(id);
      showToast('success', 'Item deleted');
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
        <h1 className="text-2xl font-serif font-bold text-[#6B171F]">Menu Management</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#D4AF37] text-[#6B171F] px-6 py-2 rounded-xl font-bold hover:bg-[#c4a032] transition-colors shadow-lg shadow-[#D4AF37]/20">
          <Plus size={18} /> Add New Item
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#6B171F]" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-[#6B171F]/40">
            <p className="text-lg font-serif italic">No menu items yet. Add one above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F8F5F0]">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Image</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Title</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Category</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Price</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-brown/50">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-[#F8F5F0]/50 transition-colors">
                    <td className="px-6 py-4">
                      {item.image_url ? (
                        <img src={item.image_url.startsWith('http') ? item.image_url : `${BASE_URL}${item.image_url}`} alt={item.title} className="w-12 h-12 rounded-xl object-cover" onError={e => { e.currentTarget.style.display = 'none'; }} />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#F8F5F0] flex items-center justify-center text-xs text-gray-400">No img</div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-sm text-secondary-brown">{item.title}</td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/70">{item.category}</td>
                    <td className="px-6 py-4 text-sm text-secondary-brown/70">₹{Number(item.price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${item.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                        {item.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(item)} className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-8 space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-serif font-bold text-[#6B171F]">{editItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-gray-100"><X size={20} /></button>
            </div>

            <div className="space-y-4">
              <input type="text" placeholder="Title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
              <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37] resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Price (₹)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
                <input type="text" placeholder="Category *" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
              </div>
              <div className="flex items-center gap-3">
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="text-sm text-gray-600 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#F8F5F0] file:text-[#6B171F]" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 accent-[#6B171F]" />
                <span className="text-sm font-medium text-secondary-brown">Active (visible on website)</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowForm(false)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-[#6B171F] text-[#D4AF37] rounded-xl text-sm font-bold hover:bg-[#5c1619] transition-colors disabled:opacity-60">
                {saving ? 'Saving…' : editItem ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
