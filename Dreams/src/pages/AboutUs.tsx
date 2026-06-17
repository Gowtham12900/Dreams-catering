import React from 'react';
import PageLayout from '../components/PageLayout';
import { motion } from 'framer-motion';
import { Heart, Flame, Leaf, Utensils, Award, Users, CalendarDays, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

/* ── Animation Variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] },
  }),
};

const fadeIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: 'easeOut' } },
};

/* ── Data ── */
const milestones = [
  { year: '1995', title: 'The Beginning', desc: 'Started as a small family kitchen in Chennai, serving authentic home-style meals for local functions.' },
  { year: '2003', title: 'Growing Roots', desc: 'Expanded to a full-scale catering service, serving over 200 weddings per year across Tamil Nadu.' },
  { year: '2010', title: 'Heritage Kitchen', desc: 'Opened our own wood-fire heritage kitchen, preserving the art of traditional firewood cooking.' },
  { year: '2018', title: 'Premium Events', desc: 'Became the go-to caterer for premium weddings, corporate galas, and luxury private parties.' },
  { year: '2024', title: 'The Legacy Lives On', desc: 'Now a multi-generational brand, trusted by 10,000+ families, blending tradition with modern excellence.' },
];

const values = [
  { icon: <Heart size={28} />, title: 'Tradition First', desc: 'Every recipe is a family heirloom, cooked exactly as it was generations ago.' },
  { icon: <Flame size={28} />, title: 'Wood-Fire Cooking', desc: 'We use traditional firewood and brass vessels for an irreplaceable smoky depth of flavor.' },
  { icon: <Leaf size={28} />, title: 'Pure Ingredients', desc: 'Hand-pounded spices, cold-pressed oils, and organic produce — no shortcuts, ever.' },
  { icon: <Utensils size={28} />, title: 'Artisan Craft', desc: 'Our cooks are artisans, trained in Chettinad, Tanjore, and Kumbakonam culinary traditions.' },
];

const stats = [
  { value: '30+', label: 'Years of Heritage', icon: <CalendarDays size={24} /> },
  { value: '10,000+', label: 'Happy Families', icon: <Users size={24} /> },
  { value: '500+', label: 'Grand Weddings', icon: <Award size={24} /> },
  { value: '12+', label: 'Cities Served', icon: <MapPin size={24} /> },
];

const AboutUs: React.FC = () => {
  return (
    <PageLayout title="About Us">

      {/* ═══════════════════════════════════════════════
          SECTION 1 — OUR STORY (Image + Text Grid)
      ═══════════════════════════════════════════════ */}
      <section className="py-10 md:py-16 px-6 md:px-12 bg-white relative overflow-hidden">
        {/* Subtle kolam watermark */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: 'url("/kolam1.png")',
            backgroundRepeat: 'repeat',
            backgroundSize: '400px auto',
            backgroundPosition: 'center',
            opacity: 0.06,
            filter: 'sepia(50%) brightness(0.9)',
          }}
        />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 lg:gap-24 items-center relative z-10">
          {/* LEFT — Image */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: { opacity: 0, x: -80, scale: 0.95 },
              visible: { opacity: 1, x: 0, scale: 1, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
            }}
            className="relative"
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.4 }}
              className="rounded-[2.5rem] overflow-hidden shadow-2xl hover:shadow-[0_25px_60px_-12px_rgba(107,23,31,0.25)] transition-shadow duration-300 border-8 border-white/60 bg-white/30"
            >
              <img
                src="trationalkiction2.png"
                alt="Our Heritage Kitchen"
                className="w-full aspect-[4/3] object-cover"
              />
            </motion.div>

            {/* Floating badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
              viewport={{ once: true }}
              className="absolute -bottom-6 -right-4 md:right-6 bg-primary-maroon text-white px-6 py-4 rounded-2xl shadow-xl border-2 border-primary-gold/40"
            >
              <p className="text-3xl font-serif font-bold text-primary-gold">30+</p>
              <p className="text-xs font-bold uppercase tracking-widest opacity-80">Years Legacy</p>
            </motion.div>
          </motion.div>

          {/* RIGHT — Story Text */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col justify-center"
          >
            <motion.p variants={fadeUp} custom={0} className="font-tamil font-black text-primary-gold text-xl md:text-2xl mb-4 tracking-wide">
              எங்கள் கதை
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-4xl md:text-5xl lg:text-6xl font-bold text-secondary-brown mb-8 leading-[1.1] font-serif">
              A Legacy Born in{' '}
              <span className="text-primary-maroon italic">Grandma's Kitchen</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-lg md:text-xl text-secondary-brown/75 leading-relaxed mb-6 text-justify">
              Dreams Catering didn't start in a commercial kitchen — it started on a cool banana leaf spread
              across a humble wooden floor in Chennai. In 1995, our founder's grandmother insisted that the
              food for a family wedding had to be cooked with <em>love, firewood, and patience</em>.
            </motion.p>
            <motion.p variants={fadeUp} custom={3} className="text-lg md:text-xl text-secondary-brown/75 leading-relaxed mb-10 text-justify">
              That single feast fed 300 guests and left every one of them asking for the caterer's name.
              There was no caterer — just a family. And that family became <strong>Dreams Catering</strong>.
            </motion.p>

          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 1.5 — OUR FOUNDERS
      ═══════════════════════════════════════════════ */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
            <motion.h2 variants={fadeUp} custom={0} className="text-4xl md:text-5xl font-bold text-primary-maroon font-serif mb-4">
              Meet Our Founders
            </motion.h2>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: '96px' }}
              transition={{ duration: 1, ease: 'easeOut' }}
              viewport={{ once: true }}
              className="h-[3px] bg-primary-gold mx-auto rounded-full mb-6"
            />
          </motion.div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-10 md:gap-16 max-w-4xl mx-auto">
            {/* Founder 1 */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={0}
              whileHover={{ y: -10 }}
              className="w-full max-w-[360px] group bg-[#faf8f5] rounded-2xl p-5 md:p-6 shadow-lg border border-primary-gold/20 text-center transition-all duration-300 hover:shadow-[0_20px_40px_rgba(107,23,31,0.15)]"
            >
              <div className="w-full aspect-[4/5] mx-auto rounded-xl overflow-hidden mb-6 border-4 border-white shadow-[0_0_20px_rgba(212,175,55,0.3)] group-hover:shadow-[0_0_30px_rgba(212,175,55,0.6)] transition-all duration-300">
                <img src="/assets/founder-nandhakumar.jpg" alt="Mr. Nandhakumar - Founder" className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <h3 className="text-3xl font-serif font-bold text-primary-maroon mb-2">Mr. Nandhakumar</h3>
              <p className="text-primary-gold font-bold text-sm uppercase tracking-widest">Founder</p>
            </motion.div>

            {/* Founder 2 */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={1}
              whileHover={{ y: -10 }}
              className="w-full max-w-[360px] group bg-[#faf8f5] rounded-2xl p-5 md:p-6 shadow-lg border border-primary-gold/20 text-center transition-all duration-300 hover:shadow-[0_20px_40px_rgba(107,23,31,0.15)]"
            >
              <div className="w-full aspect-[4/5] mx-auto rounded-xl overflow-hidden mb-6 border-4 border-white shadow-[0_0_20px_rgba(212,175,55,0.3)] group-hover:shadow-[0_0_30px_rgba(212,175,55,0.6)] transition-all duration-300">
                <img src="/assets/founder-rubarani.jpg" alt="Mrs. Rubarani - Co-Founder" className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <h3 className="text-3xl font-serif font-bold text-primary-maroon mb-2">Mrs. Rubarani</h3>
              <p className="text-primary-gold font-bold text-sm uppercase tracking-widest">Founder</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 1.5 — WHY DREAM'S CATERING
      ═══════════════════════════════════════════════ */}
      <section className="py-20 bg-white relative overflow-hidden border-t border-secondary-brown/5">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            
            {/* Left: Why Dream's Catering */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-secondary-beige/40 p-8 md:p-12 rounded-3xl border border-primary-gold/20 shadow-xl"
            >
              <div className="mb-6">
                <span className="inline-block px-4 py-1 bg-primary-gold/10 text-primary-gold font-bold uppercase tracking-widest text-xs rounded-full mb-3">
                  ⭐ An Exceptional Premium Dining Experience
                </span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-maroon mb-2 flex items-center gap-2">
                  🌿 Why Dream’s Catering?
                </h2>
                <p className="text-secondary-brown/70 italic text-lg font-serif">Elegance. Authenticity. Excellence.</p>
              </div>

              <div className="space-y-6 mt-8">
                {[
                  { title: "Handcrafted Menus", desc: "உங்கள் Event style மற்றும் Taste-க்கு ஏற்ற தனிப்பட்ட மெனு வடிவமைப்பு" },
                  { title: "Premium-Quality Ingredients", desc: "சுத்தம், தரம், சுவை— இதற்கு நாங்கள் முழு கியாரண்டி" },
                  { title: "Signature Dishes", desc: "பாரம்பரிய சுவையில் & நவீன உணவு வகைகளை விருந்தில் இணைத்து பரிமாறுவது" },
                  { title: "Elite Service Standard", desc: "நேர்த்தி, மரியாதை, அனுபவம்—ஒவ்வொரு உணவு பரிமாறலிலும்" },
                  { title: "Complete Hospitality Care", desc: "நீங்கள் உறவினர்களை கவனியுங்கள்; விருந்தினர்களை நாங்கள் கவனிக்கிறோம்" }
                ].map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * idx }}
                    className="flex items-start gap-4"
                  >
                    <div className="mt-1 min-w-[24px] text-primary-gold">✔️</div>
                    <div>
                      <h4 className="font-bold text-primary-maroon text-lg leading-tight">{item.title}</h4>
                      <p className="text-secondary-brown/80 font-tamil text-sm md:text-base mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: The Dream's Experience */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative bg-secondary-beige/40 p-8 md:p-12 rounded-3xl border border-primary-gold/20 shadow-xl h-full flex flex-col justify-center"
            >
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary-gold/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-maroon/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 space-y-8">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-secondary-brown flex items-center gap-3">
                  <span className="text-primary-gold">🌟</span> The Dream’s Experience
                </h2>
                
                <div className="space-y-6 text-lg md:text-xl text-secondary-brown/80 font-tamil leading-relaxed text-justify">
                  <p>
                    உணவு என்பது ஒரு விருந்து மட்டுமல்ல—<br/>
                    உணர்வுகளை உயிர்ப்பிக்கும் முக்கிய தருணம்.
                  </p>
                  
                  <div className="p-6 bg-white border-l-4 border-primary-gold shadow-lg rounded-r-xl">
                    <p className="font-bold text-primary-maroon mb-2">Dream’S Catering-இல், விருந்தினர்களின் ஒவ்வொரு இலையிலும்:</p>
                    <p className="text-secondary-brown">சுவை, வித்தியாசமான மெனு, சுத்தம், அன்பான உபசரிப்பு - இந்த நான்கும் இணைந்திருக்கும்.</p>
                  </div>

                  <p className="font-medium">
                    உங்கள் திருமண நாள் வித விதமான<br/>
                    உணவாலும், சுவையாலும்<br/>
                    ஒரு <span className="font-serif font-bold text-primary-maroon text-2xl italic px-2">Classy Culinary Celebration</span> ஆக உயர்த்துவது—<br/>
                    <span className="text-primary-gold font-bold mt-2 inline-block">அதுவே Dream’s Catering இன் வாக்குறுதி.</span>
                  </p>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 2 — OUR VALUES (4 Cards Grid)
      ═══════════════════════════════════════════════ */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-[#faf8f5] relative overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(212,175,55,0.15)_0%,transparent_70%)] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
            <motion.h2 variants={fadeUp} custom={0} className="text-4xl md:text-5xl font-bold text-primary-maroon font-serif mb-4">
              What We Stand For
            </motion.h2>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: '96px' }}
              transition={{ duration: 1, ease: 'easeOut' }}
              viewport={{ once: true }}
              className="h-[3px] bg-primary-gold mx-auto rounded-full mb-6"
            />
            <motion.p variants={fadeUp} custom={1} className="text-secondary-brown/70 italic max-w-2xl mx-auto text-lg">
              Our food is not just a meal — it's a ceremony. These are the pillars we will never compromise on.
            </motion.p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -8 }}
                className="bg-white rounded-[1.5rem] p-8 shadow-md hover:shadow-[0_12px_40px_rgba(212,175,55,0.2)] border border-white/80 text-center transition-all duration-300 group cursor-default"
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary-maroon/10 flex items-center justify-center text-primary-maroon group-hover:bg-primary-maroon group-hover:text-primary-gold transition-colors duration-400">
                  {v.icon}
                </div>
                <h3 className="text-xl font-serif font-bold text-secondary-brown mb-3">{v.title}</h3>
                <p className="text-secondary-brown/70 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 3 — OUR JOURNEY (Vertical Timeline)
      ═══════════════════════════════════════════════ */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-white relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none z-0 opacity-[0.04]"
          style={{
            backgroundImage: 'url("/assets/kolam-bg.png")',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />

        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-20">
            <motion.h2 variants={fadeUp} custom={0} className="text-4xl md:text-5xl font-bold text-primary-maroon font-serif mb-4">
              Our Journey
            </motion.h2>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: '96px' }}
              transition={{ duration: 1, ease: 'easeOut' }}
              viewport={{ once: true }}
              className="h-[3px] bg-primary-gold mx-auto rounded-full mb-6"
            />
            <motion.p variants={fadeUp} custom={1} className="text-secondary-brown/70 italic max-w-2xl mx-auto text-lg">
              Three decades of crafting memories, one feast at a time.
            </motion.p>
          </motion.div>

          <div className="relative">
            {/* Animated vertical gold line */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-gray-100 hidden md:block rounded-full">
              <motion.div
                initial={{ height: 0 }}
                whileInView={{ height: '100%' }}
                transition={{ duration: 2.5, ease: 'easeInOut' }}
                viewport={{ once: true }}
                className="w-full bg-primary-gold rounded-full shadow-[0_0_15px_rgba(212,175,55,0.8)]"
              />
            </div>

            <div className="flex flex-col gap-16 md:gap-24">
              {milestones.map((m, i) => {
                const isLeft = i % 2 === 0;
                return (
                  <div key={i} className="relative w-full md:grid md:grid-cols-[1fr_80px_1fr] items-center group">
                    {/* Left column */}
                    <div className="hidden md:flex justify-end pr-8 lg:pr-12 w-full">
                      {isLeft && (
                        <motion.div
                          initial={{ opacity: 0, x: -60 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.6, delay: 0.2 }}
                          viewport={{ once: true }}
                          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl w-full max-w-md text-right"
                        >
                          <p className="text-primary-gold font-bold text-sm uppercase tracking-widest mb-2">{m.year}</p>
                          <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3">{m.title}</h3>
                          <p className="text-sm text-secondary-brown/80 leading-relaxed">{m.desc}</p>
                        </motion.div>
                      )}
                    </div>

                    {/* Center node */}
                    <div className="hidden md:flex justify-center items-center z-10 relative">
                      <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        viewport={{ once: true }}
                        className="w-14 h-14 rounded-full bg-primary-maroon border-4 border-white flex items-center justify-center text-primary-gold font-serif text-sm font-bold shadow-[0_0_20px_rgba(107,23,31,0.3)] group-hover:shadow-[0_0_30px_rgba(212,175,55,0.8)] transition-all duration-300"
                      >
                        {m.year.slice(-2)}
                      </motion.div>
                    </div>

                    {/* Right column */}
                    <div className="hidden md:flex justify-start pl-8 lg:pl-12 w-full">
                      {!isLeft && (
                        <motion.div
                          initial={{ opacity: 0, x: 60 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.6, delay: 0.2 }}
                          viewport={{ once: true }}
                          className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl w-full max-w-md text-left"
                        >
                          <p className="text-primary-gold font-bold text-sm uppercase tracking-widest mb-2">{m.year}</p>
                          <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3">{m.title}</h3>
                          <p className="text-sm text-secondary-brown/80 leading-relaxed">{m.desc}</p>
                        </motion.div>
                      )}
                    </div>

                    {/* Mobile stacked view */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      viewport={{ once: true }}
                      className="md:hidden flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-lg border border-gray-100 w-full relative mt-8"
                    >
                      <div className="w-14 h-14 rounded-full bg-primary-maroon border-4 border-white flex items-center justify-center text-primary-gold font-serif text-sm font-bold shadow-[0_0_20px_rgba(107,23,31,0.3)] absolute -top-7 z-10">
                        {m.year.slice(-2)}
                      </div>
                      <p className="text-primary-gold font-bold text-sm uppercase tracking-widest mb-2 mt-4">{m.year}</p>
                      <h3 className="text-2xl font-serif text-secondary-brown font-bold mb-3">{m.title}</h3>
                      <p className="text-sm text-secondary-brown/80 leading-relaxed">{m.desc}</p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 4 — STATS BAR
      ═══════════════════════════════════════════════ */}
      <section className="py-16 md:py-20 px-6 md:px-12 bg-primary-maroon relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')]" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="text-center"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center text-primary-gold">
                  {s.icon}
                </div>
                <h3 className="text-4xl md:text-5xl font-bold text-primary-gold font-serif mb-2">{s.value}</h3>
                <p className="text-white/70 font-bold uppercase tracking-wider text-xs md:text-sm">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 5 — MISSION & VISION (Two Column)
      ═══════════════════════════════════════════════ */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-[#faf8f5] relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Mission */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              whileHover={{ y: -6 }}
              className="bg-white rounded-[2rem] p-10 md:p-12 shadow-lg border border-gray-100 relative overflow-hidden group transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-gold/10 rounded-bl-full transition-transform duration-500 group-hover:scale-[2]" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-full bg-primary-maroon/10 flex items-center justify-center text-primary-maroon mb-6">
                  <Heart size={28} />
                </div>
                <h3 className="text-3xl font-serif font-bold text-primary-maroon mb-4">Our Mission</h3>
                <p className="text-secondary-brown/75 leading-relaxed text-lg text-justify">
                  To serve every meal as if it were for our own family — with love, with the finest ingredients,
                  and with an unwavering commitment to the culinary traditions that have defined South Indian heritage
                  for centuries. We don't just cater events; we create memories that linger long after the last morsel.
                </p>
              </div>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              whileHover={{ y: -6 }}
              className="bg-white rounded-[2rem] p-10 md:p-12 shadow-lg border border-gray-100 relative overflow-hidden group transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-maroon/10 rounded-bl-full transition-transform duration-500 group-hover:scale-[2]" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-full bg-primary-gold/10 flex items-center justify-center text-primary-gold mb-6">
                  <Award size={28} />
                </div>
                <h3 className="text-3xl font-serif font-bold text-primary-maroon mb-4">Our Vision</h3>
                <p className="text-secondary-brown/75 leading-relaxed text-lg text-justify">
                  To become India's most trusted heritage catering brand — where every celebration, from an intimate
                  housewarming to a grand wedding of a thousand, is served with the same royal authenticity.
                  We envision a future where tradition and excellence are inseparable.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>



      {/* ═══════════════════════════════════════════════
          SECTION 6 — CTA BANNER
      ═══════════════════════════════════════════════ */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.p variants={fadeUp} custom={0} className="font-tamil font-black text-primary-gold text-xl mb-4">
              Let the Feast Begin
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-maroon font-serif mb-8 leading-[1.1]">
              Ready to Create Your{' '}
              <span className="italic">Royal Feast?</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-lg md:text-xl text-secondary-brown/70 mb-10 max-w-2xl mx-auto leading-relaxed">
              Whether it's an intimate gathering or a grand celebration, our team is ready to craft a culinary experience
              that your guests will remember forever.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-primary-maroon text-primary-gold px-10 py-4 rounded-full font-bold text-lg border border-primary-gold/30 hover:bg-primary-maroon/90 shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.6)]"
              >
                Get in Touch
              </Link>
              <Link
                to="/gallery"
                className="border-2 border-primary-maroon text-primary-maroon px-10 py-4 rounded-full font-bold text-lg hover:bg-primary-maroon hover:text-primary-gold transition-all duration-300"
              >
                Gallery
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

    </PageLayout>
  );
};

export default AboutUs;
