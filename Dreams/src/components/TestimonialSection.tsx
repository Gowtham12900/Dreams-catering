import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  message: string;
  rating: number;
  show_on_website: number;
}

const TestimonialSection: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/testimonials');
        if (!isMounted) return;
        
        if (response.ok) {
          const data = await response.json();
          // Show only visible testimonials
          const visible = data.filter((t: Testimonial) => t.show_on_website === 1);
          setTestimonials(visible);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching testimonials:', error);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchTestimonials();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Memoize navigation handlers
  const nextTestimonial = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const prevTestimonial = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  const goToTestimonial = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Memoize current testimonial
  const currentTestimonial = useMemo(() => {
    return testimonials[currentIndex];
  }, [testimonials, currentIndex]);

  if (loading) return null;
  if (testimonials.length === 0 || !currentTestimonial) return null;

  return (
    <section className="py-24 md:pt-16 lg:pt-8 bg-[#F5F1E7] relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary-gold/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-maroon/5 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16 h-auto overflow-visible"
        >
          <p className="font-tamil font-black text-primary-gold text-lg md:text-xl mt-2 mb-5 leading-normal block overflow-visible">விருந்தினர் கருத்துக்கள்</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-maroon font-serif">Words from our Guests</h2>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="bg-white p-8 md:p-16 rounded-[3rem] shadow-2xl border border-white/50 relative"
            >
              <Quote className="absolute top-8 left-8 text-primary-gold/20 w-16 h-16 md:w-24 md:h-24 -z-10" />
              
              <div className="flex justify-center gap-1 text-primary-gold mb-8">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={24} 
                    fill={i < currentTestimonial.rating ? "currentColor" : "none"} 
                    strokeWidth={i < currentTestimonial.rating ? 0 : 2}
                  />
                ))}
              </div>

              <p className="text-2xl md:text-3xl font-serif text-secondary-brown italic text-center mb-10 leading-relaxed">
                "{currentTestimonial.message}"
              </p>

              <div className="text-center">
                <h4 className="text-xl font-bold text-primary-maroon uppercase tracking-widest mb-1">
                  {currentTestimonial.name}
                </h4>
                <div className="w-12 h-1 bg-primary-gold mx-auto rounded-full mt-4" />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-center gap-6 mt-12">
            <button 
              onClick={prevTestimonial}
              className="p-4 rounded-full bg-white shadow-lg text-primary-maroon hover:bg-primary-maroon hover:text-white transition-all duration-300"
              aria-label="Previous testimonial"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextTestimonial}
              className="p-4 rounded-full bg-white shadow-lg text-primary-maroon hover:bg-primary-maroon hover:text-white transition-all duration-300"
              aria-label="Next testimonial"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Progress Indicators */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToTestimonial(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "w-8 bg-primary-maroon" : "w-2 bg-primary-maroon/20"
                }`}
                aria-label={`Go to testimonial ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default React.memo(TestimonialSection);
