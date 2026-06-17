import React, { useState, useEffect } from 'react';
import PageLayout from '../components/PageLayout';
import { Heart, Download, Loader } from 'lucide-react';
import { motion } from 'framer-motion';

interface AnbuThanamImage {
  id: number;
  title: string;
  description: string;
  image_url: string;
  category: string;
  status: 'active' | 'inactive';
  created_at: string;
}

const AnbuThanam: React.FC = () => {
  const [images, setImages] = useState<AnbuThanamImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    'all',
    'Annadhanam',
    'Temple Donation',
    'Community Service',
    'Charity Event',
    'Food Distribution',
    'General'
  ];

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching from:', 'http://localhost:5000/api/anbu-thanam/images');
      const response = await fetch('http://localhost:5000/api/anbu-thanam/images');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Response received:', data);
      
      if (data.success && data.data) {
        console.log(`Found ${data.data.length} images`);
        setImages(data.data);
      } else {
        console.warn('Unexpected response format:', data);
        setImages([]);
      }
    } catch (error) {
      console.error('❌ Error fetching images:', error);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredImages = selectedCategory === 'all'
    ? images
    : images.filter(img => img.category === selectedCategory);

  return (
    <PageLayout title="அன்பு தானம் - Anbu Thanam">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-maroon mb-4">
            அன்பு தானம்
          </h1>
          <h2 className="text-2xl md:text-3xl text-primary-gold mb-6">
            Anbu Thanam - Free Food Donation
          </h2>
          <div className="relative bg-gradient-to-br from-white via-[#faf8f5] to-primary-gold/10 border border-primary-gold/40 rounded-3xl p-8 md:p-12 shadow-[0_20px_50px_rgba(212,175,55,0.15)] max-w-6xl mx-auto mb-12 overflow-hidden text-center group transition-all duration-500 hover:shadow-[0_20px_50px_rgba(212,175,55,0.25)]">
            
            {/* Decorative background elements inside the card */}
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-primary-gold/10 rounded-full blur-2xl group-hover:bg-primary-gold/20 transition-all duration-500"></div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary-maroon/5 rounded-full blur-2xl group-hover:bg-primary-maroon/10 transition-all duration-500"></div>

            <div className="relative z-10 text-lg md:text-xl text-secondary-brown/80 leading-relaxed space-y-6">
              <p className="text-3xl md:text-4xl font-bold font-tamil text-primary-maroon mb-6" style={{ fontFamily: "'Kavivanar', cursive", textShadow: "1px 1px 2px rgba(0,0,0,0.05)" }}>
                “அன்னத்தோடு அன்பையும் கலந்து பரிமாறிட”
              </p>
              <p className="font-tamil leading-loose">
                உங்கள் இல்ல திருமண & சுப நிகழ்ச்சியை ஒரு நினைவாக மட்டுமல்ல,<br />
                ஒரு <span className="font-sans font-bold text-primary-maroon bg-primary-maroon/5 px-2 py-1 rounded">Signature Culinary Experience</span> ஆக மாற்றுவதே எங்கள் நோக்கம்..!!
              </p>
              <p className="font-tamil leading-loose whitespace-normal lg:whitespace-nowrap text-[15px] sm:text-[16px] md:text-lg lg:text-xl">
                நளபாக சுவையில் 30 வருடங்களுக்கும் மேல் அனுபவம் வாய்ந்த எங்கள் சமையல் கலைஞர்கள்..!!
              </p>
              <p className="font-tamil leading-loose">
                அன்பின் இனிமையுடன் பரிமாறும் எங்கள் சப்ளையர் குழு<br />
                <span className="text-primary-gold font-bold text-xl block mt-3">- இவை இரண்டும் சேரும்போது உங்களுக்குக் கிடைப்பது</span>
              </p>
            </div>
          </div>
          <div className="h-1 w-24 bg-gradient-to-r from-primary-maroon via-primary-gold to-primary-maroon mx-auto mb-8"></div>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <Loader className="w-12 h-12 text-primary-gold animate-spin mx-auto mb-4" />
              <p className="text-secondary-brown text-lg">Loading images...</p>
            </div>
          </div>
        )}

        {/* Images Grid */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8"
          >
            {images.length > 0 ? (
              images.map((image, index) => (
                <div key={image.id} className="break-inside-avoid">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
                  >
                    {/* Image Container */}
                    <div className="relative overflow-hidden bg-gray-200">
                      <img
                        src={image.image_url}
                        alt={image.title}
                        className="w-full h-auto group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(e) => {
                        console.error('❌ Image failed to load:', image.image_url);
                        e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23e5e7eb" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="%23999"%3EImage not found%3C/text%3E%3C/svg%3E';
                      }}
                      onLoad={() => console.log('✅ Image loaded:', image.image_url)}
                    />
                    
                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100">
                      <a
                        href={image.image_url}
                        download
                        className="p-3 bg-primary-gold text-primary-maroon rounded-full hover:bg-white transition-all"
                        title="Download"
                      >
                        <Download size={20} />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <Heart className="w-16 h-16 text-primary-gold/30 mx-auto mb-4" />
                <p className="text-lg text-secondary-brown/60">
                  No images found for this category yet.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Footer Message */}
        {!loading && images.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-16 py-12 bg-secondary-beige/30 rounded-2xl"
          >
            <h3 className="text-2xl font-bold text-primary-maroon mb-4">
              Join Our Mission
            </h3>
            <p className="text-secondary-brown/80 max-w-2xl mx-auto mb-8">
              Every meal served with compassion makes a difference. If you'd like to contribute to our Annadhanam initiative or support our charity food services,
              please reach out to us.
            </p>
            <a
              href="/contact"
              className="inline-block px-8 py-4 bg-primary-maroon text-primary-gold font-bold rounded-full hover:bg-primary-maroon/90 transition-all shadow-lg"
            >
              Get Involved
            </a>
          </motion.div>
        )}
      </div>
    </PageLayout>
  );
};

export default AnbuThanam;
