import React, { useState, useEffect, useRef, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import { Star, Quote, Play, User, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ─────────────────────────────────────────────────────────────────

interface MessageReview {
  id: number;
  name: string;
  message: string;
  rating: number;
  event_type: string | null;
  created_at: string;
}

interface VideoReview {
  id: number;
  customer_name: string;
  event_type: string | null;
  review_text: string | null;
  instagram_url: string;
  profile_image: string | null;
  is_approved: number;
}

type ActiveTab = 'video' | 'message';

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Converts a standard Instagram post/reel URL into an embed URL.
 * e.g. https://www.instagram.com/reel/ABC123/ → https://www.instagram.com/reel/ABC123/embed
 */
function toInstagramEmbed(url: string): string {
  try {
    const parsed = new URL(url);
    const cleanPath = parsed.origin + parsed.pathname.replace(/\/$/, '');
    return `${cleanPath}/embed`;
  } catch {
    const clean = url.split('?')[0].replace(/\/$/, '');
    return `${clean}/embed`;
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Sub-components ────────────────────────────────────────────────────────

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex gap-1" aria-label={`${rating} out of 5 stars`}>
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={18}
        className="text-primary-gold"
        fill={i < rating ? 'currentColor' : 'none'}
        strokeWidth={i < rating ? 0 : 1.5}
      />
    ))}
  </div>
);

const Spinner: React.FC = () => (
  <div className="flex justify-center items-center h-64">
    <div
      className="w-14 h-14 rounded-full border-4 border-primary-gold/20 border-t-primary-maroon animate-spin"
      aria-label="Loading"
    />
  </div>
);

const EmptyState: React.FC<{ label: string }> = ({ label }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center py-24 col-span-full"
  >
    <div className="w-20 h-20 rounded-full bg-primary-maroon/10 flex items-center justify-center mx-auto mb-6">
      <Quote size={32} className="text-primary-maroon/40" />
    </div>
    <p className="text-xl font-serif text-secondary-brown/60 italic">{label}</p>
  </motion.div>
);

// ─── Video Review Card ─────────────────────────────────────────────────────

const VideoReviewCard: React.FC<{ review: VideoReview; index: number }> = React.memo(
  ({ review, index }) => {
    const [loaded, setLoaded] = useState(false);
    const [inView, setInView] = useState(false);
    const iframeRef = useRef<HTMLDivElement>(null);

    // Lazy-load: only mount iframe when the card enters the viewport
    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        },
        { rootMargin: '200px' }
      );
      if (iframeRef.current) observer.observe(iframeRef.current);
      return () => observer.disconnect();
    }, []);

    return (
      <motion.article
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08, duration: 0.5, ease: 'easeOut' }}
        className="group bg-white rounded-[2rem] shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-400"
        aria-label={`Video review by ${review.customer_name}`}
      >
        {/* Instagram Embed */}
        <div
          ref={iframeRef}
          className="relative w-full bg-gray-50 overflow-hidden"
          style={{ paddingBottom: '125%' /* Instagram reel aspect ratio ~4:5 */ }}
        >
          {!loaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary-maroon/5 to-primary-gold/5">
              <div className="w-16 h-16 rounded-full bg-primary-maroon/10 flex items-center justify-center">
                <Play size={28} className="text-primary-maroon ml-1" />
              </div>
              <p className="text-xs text-secondary-brown/50 uppercase tracking-widest font-bold">
                Instagram Reel
              </p>
            </div>
          )}
          {inView && (
            <iframe
              src={toInstagramEmbed(review.instagram_url)}
              title={`Instagram reel by ${review.customer_name}`}
              allow="encrypted-media"
              scrolling="no"
              frameBorder="0"
              allowFullScreen
              onLoad={() => setLoaded(true)}
              className="absolute inset-0 w-full h-full"
              style={{ border: 'none' }}
              loading="lazy"
            />
          )}
        </div>

        {/* Card Info */}
        <div className="p-6">
          {/* Customer meta */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary-maroon/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {review.profile_image ? (
                <img
                  src={review.profile_image}
                  alt={review.customer_name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <User size={18} className="text-primary-maroon" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-secondary-brown text-sm truncate leading-tight">
                {review.customer_name}
              </p>
              {review.event_type && (
                <p className="text-primary-gold text-[11px] uppercase tracking-widest font-bold leading-tight">
                  {review.event_type}
                </p>
              )}
            </div>
          </div>

          {/* Review text */}
          {review.review_text && (
            <p className="text-secondary-brown/70 text-sm italic leading-relaxed line-clamp-3">
              "{review.review_text}"
            </p>
          )}

          {/* Instagram link */}
          <a
            href={review.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary-maroon hover:text-primary-gold transition-colors duration-200"
          >
            <Play size={12} />
            Watch on Instagram
          </a>
        </div>
      </motion.article>
    );
  }
);

// ─── Message Review Card ───────────────────────────────────────────────────

const MessageReviewCard: React.FC<{ review: MessageReview; index: number }> = React.memo(
  ({ review, index }) => (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.45, ease: 'easeOut' }}
      className="group bg-white p-8 rounded-[2rem] shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-400 relative overflow-hidden"
      aria-label={`Review by ${review.name}`}
    >
      {/* Decorative quote icon */}
      <Quote
        className="absolute top-5 right-5 text-primary-gold/10 transition-transform duration-400 group-hover:scale-110"
        size={52}
      />

      {/* Stars */}
      <div className="mb-5">
        <StarRating rating={review.rating} />
      </div>

      {/* Message */}
      <blockquote className="text-secondary-brown/80 italic leading-relaxed mb-6 text-base font-serif relative z-10">
        "{review.message}"
      </blockquote>

      {/* Footer meta */}
      <div className="border-t border-gray-100 pt-5 flex items-end justify-between gap-3">
        <div>
          <h4 className="font-bold text-primary-maroon uppercase tracking-widest text-sm leading-tight">
            {review.name}
          </h4>
          {review.event_type && (
            <p className="text-primary-gold text-[11px] uppercase tracking-wider font-bold mt-1">
              {review.event_type}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-secondary-brown/40 text-xs font-sans flex-shrink-0">
          <Calendar size={12} />
          <span>{formatDate(review.created_at)}</span>
        </div>
      </div>
    </motion.article>
  )
);

// ─── Toggle Navigation ─────────────────────────────────────────────────────

interface ToggleNavProps {
  active: ActiveTab;
  onChange: (tab: ActiveTab) => void;
}

const ToggleNav: React.FC<ToggleNavProps> = ({ active, onChange }) => (
  <div
    role="tablist"
    aria-label="Review type selector"
    className="flex items-center gap-1 sm:gap-2 p-1 sm:p-1.5 rounded-full shadow-lg border border-gray-100"
    style={{ background: 'rgba(255,255,255,0.98)' }}
  >
    {(
      [
        { id: 'video', label: 'Video Reviews' },
        { id: 'message', label: 'Message Reviews' },
      ] as { id: ActiveTab; label: string }[]
    ).map(({ id, label }) => (
      <button
        key={id}
        role="tab"
        aria-selected={active === id}
        id={`tab-${id}`}
        onClick={() => onChange(id)}
        className={`
          relative px-3 py-2.5 sm:px-7 sm:py-3 rounded-full font-bold text-[10px] sm:text-sm uppercase tracking-wide sm:tracking-wider
          transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary-gold whitespace-nowrap min-w-[130px] sm:min-w-[160px]
          ${
            active === id
              ? 'bg-primary-maroon text-primary-gold shadow-md scale-[1.03]'
              : 'text-secondary-brown/60 hover:text-primary-maroon hover:bg-primary-maroon/5'
          }
        `}
      >
        {active === id && (
          <motion.span
            layoutId="tab-highlight"
            className="absolute inset-0 rounded-full bg-primary-maroon"
            style={{ zIndex: -1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          />
        )}
        <span className="relative z-10 flex items-center justify-center gap-1.5">{label}</span>
      </button>
    ))}
  </div>
);

// ─── Main Reviews Page ─────────────────────────────────────────────────────

const Reviews: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('video');
  const [videoReviews, setVideoReviews] = useState<VideoReview[]>([]);
  const [messageReviews, setMessageReviews] = useState<MessageReview[]>([]);
  const [loadingVideo, setLoadingVideo] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageFetched, setMessageFetched] = useState(false);

  // Fetch video reviews on mount (default tab)
  useEffect(() => {
    let cancelled = false;
    setLoadingVideo(true);
    fetch('http://localhost:5000/api/reviews/video')
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setVideoReviews(data.success ? data.data : []);
        }
      })
      .catch((err) => console.error('Video reviews fetch error:', err))
      .finally(() => { if (!cancelled) setLoadingVideo(false); });
    return () => { cancelled = true; };
  }, []);

  // Fetch message reviews only once, lazily, when user first clicks the tab
  const fetchMessageReviews = useCallback(() => {
    if (messageFetched) return;
    setLoadingMessages(true);
    fetch('http://localhost:5000/api/reviews/messages')
      .then((r) => r.json())
      .then((data) => {
        setMessageReviews(data.success ? data.data : []);
        setMessageFetched(true);
      })
      .catch((err) => console.error('Message reviews fetch error:', err))
      .finally(() => setLoadingMessages(false));
  }, [messageFetched]);

  const handleTabChange = useCallback(
    (tab: ActiveTab) => {
      setActiveTab(tab);
      if (tab === 'message') fetchMessageReviews();
    },
    [fetchMessageReviews]
  );

  // Animation config shared for both panels
  const panelVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: 'easeOut' } },
    exit: { opacity: 0, y: -12, transition: { duration: 0.22, ease: 'easeIn' } },
  };

  return (
    <PageLayout title="Guest Reviews">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-20">

        {/* ── Toggle Navigation ── */}
        <div className="flex justify-center mb-12">
          <ToggleNav active={activeTab} onChange={handleTabChange} />
        </div>

        {/* ── Tab Panels ── */}
        <AnimatePresence mode="wait" initial={false}>

          {/* VIDEO REVIEWS PANEL */}
          {activeTab === 'video' && (
            <motion.section
              key="video"
              role="tabpanel"
              aria-labelledby="tab-video"
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Header */}
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-maroon mb-3">
                  Video Reviews
                </h2>
                <p className="text-secondary-brown/60 italic max-w-xl mx-auto">
                  Real moments, real joy — watch what our guests have to say.
                </p>
                <div className="w-16 h-1 bg-primary-gold rounded-full mx-auto mt-4" />
              </div>

              {loadingVideo ? (
                <Spinner />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {videoReviews.length > 0 ? (
                    videoReviews.map((review, i) => (
                      <VideoReviewCard key={review.id} review={review} index={i} />
                    ))
                  ) : (
                    <EmptyState label="No video reviews yet. Check back soon!" />
                  )}
                </div>
              )}
            </motion.section>
          )}

          {/* MESSAGE REVIEWS PANEL */}
          {activeTab === 'message' && (
            <motion.section
              key="message"
              role="tabpanel"
              aria-labelledby="tab-message"
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Header */}
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-maroon mb-3">
                  Guest Messages
                </h2>
                <p className="text-secondary-brown/60 italic max-w-xl mx-auto">
                  Heartfelt words from the families we've had the honour to serve.
                </p>
                <div className="w-16 h-1 bg-primary-gold rounded-full mx-auto mt-4" />
              </div>

              {loadingMessages ? (
                <Spinner />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  {messageReviews.length > 0 ? (
                    messageReviews.map((review, i) => (
                      <MessageReviewCard key={review.id} review={review} index={i} />
                    ))
                  ) : (
                    <EmptyState label="No message reviews yet. Be the first to share your experience!" />
                  )}
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </PageLayout>
  );
};

export default Reviews;
