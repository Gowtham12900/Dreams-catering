import React, { useMemo } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Star, Utensils, Leaf } from 'lucide-react';

interface Service {
  title: string;
  desc: string;
  img: string;
}

interface ServiceCardProps {
  service: Service;
  index: number;
}

/**
 * Optimized ServiceCard with:
 * - React.memo for preventing unnecessary re-renders
 * - useMemo for expensive calculations
 * - Conditional 3D effects (desktop only)
 * - GPU-accelerated transforms
 */
const OptimizedServiceCard: React.FC<ServiceCardProps> = ({ service, index }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Memoize mobile detection
  const isMobile = useMemo(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }, []);

  // Memoize transforms
  const rotateX = useTransform(y, [-100, 100], [7, -7]);
  const rotateY = useTransform(x, [-100, 100], [-7, 7]);

  // Memoize icon selection
  const icon = useMemo(() => {
    const icons = [<Star size={20} key="star" />, <Utensils size={20} key="utensils" />, <Leaf size={20} key="leaf" />];
    return icons[index % icons.length];
  }, [index]);

  // Memoize mouse handlers
  const handleMouseMove = useMemo(() => {
    if (isMobile) return undefined;
    
    return (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      x.set(e.clientX - centerX);
      y.set(e.clientY - centerY);
    };
  }, [isMobile, x, y]);

  const handleMouseLeave = useMemo(() => {
    if (isMobile) return undefined;
    
    return () => {
      x.set(0);
      y.set(0);
    };
  }, [isMobile, x, y]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: index * 0.2, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.2 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ 
        rotateX: isMobile ? 0 : rotateX, 
        rotateY: isMobile ? 0 : rotateY, 
        transformPerspective: 1000,
        willChange: 'transform',
      }}
      className="group relative rounded-[20px] bg-white/95 shadow-lg border border-white/80 overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_10px_30px_rgba(212,175,55,0.3)] cursor-pointer"
    >
      {/* Top Image */}
      <div className="relative h-64 overflow-hidden">
        <img 
          src={service.img} 
          alt={service.title} 
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-maroon/90 via-primary-maroon/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        
        <div className="absolute top-4 right-4 w-10 h-10 bg-white/95 rounded-full flex items-center justify-center text-primary-maroon shadow-lg z-10">
          {icon}
        </div>
      </div>

      {/* Bottom Content */}
      <div className="p-8 relative bg-gradient-to-b from-white/90 to-white/95 flex flex-col h-[200px] justify-start z-10">
        <h3 className="text-2xl font-bold text-primary-maroon font-serif mb-2 transition-transform duration-500 transform group-hover:-translate-y-2">
          {service.title}
        </h3>
        <p className="text-secondary-brown/80 transition-transform duration-500 transform group-hover:-translate-y-2">
          {service.desc}
        </p>
      </div>
    </motion.div>
  );
};

// Memoize with custom comparison
export default React.memo(OptimizedServiceCard, (prevProps, nextProps) => {
  return (
    prevProps.service.title === nextProps.service.title &&
    prevProps.service.desc === nextProps.service.desc &&
    prevProps.service.img === nextProps.service.img &&
    prevProps.index === nextProps.index
  );
});
