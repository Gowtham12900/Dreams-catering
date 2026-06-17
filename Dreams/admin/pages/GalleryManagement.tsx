import { useState, useEffect, useRef } from 'react';
import { Trash2, Upload, X, Check, AlertCircle, ImagePlus } from 'lucide-react';
import adminApi from '../services/api';

const BASE_URL = 'http://localhost:5000';

interface GalleryImage {
  id: number;
  image_url: string;
  caption: string;
  category: string;
}

const GalleryManagement = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getGallery();
      setImages(data);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) { showToast('error', 'Please select an image'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', selectedFile);
      fd.append('caption', caption);
      fd.append('category', category || 'general');
      const res = await adminApi.uploadGalleryImage(fd);
      if (res.message === 'Image uploaded' || res.image) {
        showToast('success', 'Image uploaded successfully');
        setSelectedFile(null);
        setPreview(null);
        setCaption('');
        setCategory('');
        if (fileRef.current) fileRef.current.value = '';
        load();
      } else {
        throw new Error(res.message || 'Upload failed');
      }
    } catch (e: any) {
      showToast('error', e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remove this image from gallery?')) return;
    try {
      await adminApi.deleteGalleryImage(id);
      showToast('success', 'Image deleted');
      load();
    } catch (e: any) {
      showToast('error', e.message || 'Delete failed');
    }
  };

  const getImgSrc = (url: string) => url.startsWith('http') ? url : `${BASE_URL}${url}`;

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
        <h1 className="text-2xl font-serif font-bold text-[#6B171F]">Gallery Management</h1>
        <span className="text-sm text-secondary-brown/50 font-medium">{images.length} image{images.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Upload Card */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8">
        <h2 className="text-lg font-serif font-bold text-[#6B171F] mb-6 flex items-center gap-2">
          <ImagePlus size={20} /> Upload New Photo
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            {/* Drop zone */}
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-[#D4AF37]/40 rounded-2xl h-44 flex flex-col items-center justify-center cursor-pointer hover:border-[#D4AF37] hover:bg-[#F8F5F0] transition-all"
            >
              {preview ? (
                <img src={preview} alt="preview" className="h-full w-full object-cover rounded-2xl" />
              ) : (
                <>
                  <Upload size={32} className="text-[#D4AF37] mb-2" />
                  <p className="text-sm text-secondary-brown/60">Click to select an image</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </div>

          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <input type="text" placeholder="Caption (optional)" value={caption} onChange={e => setCaption(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
              <input type="text" placeholder="Category (e.g. Wedding, Birthday)" value={category} onChange={e => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D4AF37]" />
            </div>
            <div className="flex gap-3">
              {preview && (
                <button onClick={() => { setSelectedFile(null); setPreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                  className="flex items-center gap-1 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50">
                  <X size={14} /> Clear
                </button>
              )}
              <button onClick={handleUpload} disabled={uploading || !selectedFile}
                className="flex-1 flex items-center justify-center gap-2 bg-[#6B171F] text-[#D4AF37] px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#5c1619] transition-colors disabled:opacity-60">
                <Upload size={16} />
                {uploading ? 'Uploading…' : 'Upload Image'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8">
        <h2 className="text-lg font-serif font-bold text-[#6B171F] mb-6">All Gallery Images</h2>
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-[#6B171F]" />
          </div>
        ) : images.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-36 text-[#6B171F]/40">
            <p className="font-serif italic">No images uploaded yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map(img => (
              <div key={img.id} className="relative group rounded-2xl overflow-hidden bg-gray-100 aspect-square">
                <img
                  src={getImgSrc(img.image_url)}
                  alt={img.caption || 'Gallery'}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={e => { e.currentTarget.src = '/placeholder.jpg'; }}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                  {img.caption && <p className="text-white text-xs text-center font-medium">{img.caption}</p>}
                  {img.category && <span className="bg-[#D4AF37] text-[#6B171F] text-[10px] font-bold px-2 py-0.5 rounded-full">{img.category}</span>}
                  <button onClick={() => handleDelete(img.id)} className="mt-1 p-2 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GalleryManagement;
