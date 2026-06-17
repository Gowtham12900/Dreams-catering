import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Upload, Trash2, X, Plus, Filter, Grid, Layout } from 'lucide-react';
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { motion, AnimatePresence } from 'framer-motion';

export default function GalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/gallery');
      setImages(data.data || []);
    } catch (err) {
      toast.error('Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files.length) return;
    
    setUploading(true);
    const fd = new FormData();
    fd.append('image', files[0]);
    fd.append('category', selectedCategory === 'All' ? 'Food' : selectedCategory);
    
    try {
      const res = await api.post('/gallery', fd);
      setImages(prev => [res.data.image, ...prev]);
      toast.success('Image uploaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image from gallery?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      setImages(images.filter(i => i.id !== id));
      toast.success('Image removed');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const categories = ['All', 'Food', 'Event', 'Wedding', 'Corporate'];
  const filteredImages = images.filter(img => selectedCategory === 'All' || img.category === selectedCategory);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2B2B2B]">Gallery Hub</h1>
          <p className="text-gray-500 text-sm mt-1">Curate the photos shown in your website gallery.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <input type="file" id="upload" accept="image/*" onChange={handleUpload} className="hidden" />
          <label 
            htmlFor="upload" 
            className={`w-full md:w-auto justify-center bg-[#D4AF37] text-white px-4 py-2 md:px-6 md:py-2.5 text-sm md:text-base rounded-[16px] font-bold flex items-center gap-2 cursor-pointer hover:bg-[#c4a032] transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            {uploading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <Upload size={18} />}
            {uploading ? 'Uploading...' : 'Upload Image'}
          </label>
        </div>
      </div>

      {/* Categories */}
      <div className="flex items-center gap-4 bg-white p-3 rounded-[16px] border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
        <Filter size={16} className="text-gray-400 flex-shrink-0 ml-2" />
        <div className="flex gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat 
                  ? 'bg-[#5A4634] text-[#D4AF37] shadow-md' 
                  : 'bg-transparent text-gray-500 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="bg-white rounded-[16px] shadow-sm border border-gray-100 p-8">
        {loading && images.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#D4AF37] border-r-transparent" />
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Layout size={48} className="mb-4 opacity-20" />
            <p className="font-serif italic text-lg">No photos in this category yet.</p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode='popLayout'>
              {filteredImages.map((img, idx) => (
                <motion.div 
                  layout
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative group bg-white rounded-[16px] overflow-hidden shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden bg-gray-100 cursor-zoom-in" onClick={() => setLightboxIndex(idx)}>
                    <img 
                      src={img.image_url.startsWith('http') ? img.image_url : `http://localhost:5000${img.image_url}`} 
                      alt={img.caption || 'Gallery photo'} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={e => e.target.src = '/placeholder.jpg'}
                    />
                    
                    {/* Actions Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Grid className="text-white opacity-70" size={32} />
                    </div>
                  </div>
                  
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <span className="inline-block bg-[#D4AF37]/10 text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md mb-2">
                        {img.category || 'General'}
                      </span>
                      <p className="text-sm font-bold text-[#2B2B2B] truncate w-32">{img.caption || `IMG-${img.id}`}</p>
                    </div>
                    <button 
                      onClick={() => handleDelete(img.id)}
                      className="p-2.5 text-gray-400 hover:text-[#E74C3C] hover:bg-[#E74C3C]/10 rounded-xl transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={filteredImages.map(img => ({ 
          src: img.image_url.startsWith('http') ? img.image_url : `http://localhost:5000${img.image_url}`,
          title: img.caption || `IMG-${img.id}`,
          description: img.category
        }))}
      />
    </div>
  );
}
