import { useState, useEffect } from 'react';
import PageLayout from '../components/PageLayout';

interface GalleryImage {
  id: number;
  image_url: string;
  caption?: string;
  category: string;
  created_at: string;
}

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch('http://localhost:5000/api/gallery')
      .then(res => res.json())
      .then(data => { setImages(data.images || []); setLoading(false); })
      .catch(() => { setError('Failed to load gallery'); setLoading(false); });
  }, []);

  const categories = ['all', ...new Set(images.map(img => img.category).filter(Boolean))];
  const filtered = filter === 'all' ? images : images.filter(img => img.category === filter);

  let content;
  if (loading) {
    content = <div className="gallery-loading p-12 text-center text-xl font-serif text-[#7b1e22]">Loading gallery...</div>;
  } else if (error) {
    content = <div className="gallery-error p-12 text-center text-xl font-serif text-red-600">{error}</div>;
  } else if (!filtered.length) {
    content = <div className="gallery-empty p-12 text-center text-xl font-serif text-[#7b1e22]">No images yet.</div>;
  } else {
    content = (
      <section className="gallery-section pt-4 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="gallery-filters flex flex-wrap gap-2 md:gap-4 justify-center items-center mb-10">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`filter-btn px-6 py-2 rounded-full font-bold transition-all shadow-sm ${
                filter === cat 
                  ? 'bg-[#7b1e22] text-white shadow-md scale-105 active' 
                  : 'bg-white text-[#7b1e22] border border-[#7b1e22]/20 hover:bg-[#7b1e22]/10'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 md:gap-6 space-y-4 md:space-y-6">
          {filtered.map((img) => {
            return (
              <div key={img.id} className="gallery-item relative group overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-shadow break-inside-avoid">
                <img
                  src={img.image_url.startsWith('http') ? img.image_url : `http://localhost:5000${img.image_url}`}
                  alt={img.caption || 'Gallery image'}
                  onError={e => { e.currentTarget.src = '/placeholder.jpg'; }}
                  loading="lazy"
                  className="w-full h-auto block transform group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  {img.category && (
                    <span className="text-primary-gold text-[10px] font-bold uppercase tracking-widest mb-1 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-100">
                      {img.category}
                    </span>
                  )}
                  {img.caption && (
                    <p className="gallery-caption text-white font-serif text-lg opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-150">
                      {img.caption}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <PageLayout title="Event Gallery">
      <div className="w-full bg-[#f8f5f0] min-h-screen pt-4">
        {content}
      </div>
    </PageLayout>
  );
}
