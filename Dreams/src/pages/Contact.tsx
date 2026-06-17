import React, { useState } from 'react';
import PageLayout from '../components/PageLayout';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { motion } from 'framer-motion';

const API_BASE = 'http://localhost:5000/api';

const Contact: React.FC = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    event_type: '',
    event_date: '',
    guests: '',
    budget: '',
    custom_budget: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate budget is selected
    if (!formData.budget) {
      console.error('[CONTACT FORM DEBUG] Budget is required but not selected');
      alert('Please select a budget range');
      return;
    }
    
    // Validate custom budget if selected
    if (formData.budget === 'custom' && !formData.custom_budget) {
      console.error('[CONTACT FORM DEBUG] Custom budget selected but value is empty');
      alert('Please enter a custom budget amount');
      return;
    }
    
    setFormStatus('submitting');

    try {
      // Use custom budget if selected, otherwise use selected budget
      const selectedBudget = formData.budget === 'custom' ? formData.custom_budget : formData.budget;
      
      // DEBUG LOGGING
      console.log('[CONTACT FORM DEBUG] Form data:', formData);
      console.log('[CONTACT FORM DEBUG] Selected budget:', selectedBudget);
      console.log('[CONTACT FORM DEBUG] Budget type:', typeof selectedBudget);
      console.log('[CONTACT FORM DEBUG] Budget is empty:', selectedBudget === '');
      console.log('[CONTACT FORM DEBUG] Budget is null:', selectedBudget === null);
      console.log('[CONTACT FORM DEBUG] Budget is undefined:', selectedBudget === undefined);

      const requestBody = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        event_type: formData.event_type,
        event_date: formData.event_date,
        guests: formData.guests ? parseInt(formData.guests, 10) : null,
        budget: selectedBudget || null,
        message: formData.message,
      };
      
      console.log('[CONTACT FORM DEBUG] Request body:', JSON.stringify(requestBody, null, 2));
      console.log('[CONTACT FORM DEBUG] Budget in request body:', requestBody.budget);

      const response = await fetch(`${API_BASE}/enquiries/public/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('[CONTACT FORM DEBUG] Response status:', response.status);
      
      if (response.ok) {
        const responseData = await response.json();
        console.log('[CONTACT FORM DEBUG] Form submitted successfully, ID:', responseData.id);
        setFormStatus('success');
        setFormData({
          name: '',
          phone: '',
          email: '',
          event_type: '',
          event_date: '',
          guests: '',
          budget: '',
          custom_budget: '',
          message: '',
        });
        setTimeout(() => setFormStatus('idle'), 3000);
      } else {
        console.log('[CONTACT FORM DEBUG] Response not ok, status:', response.status);
        const errorData = await response.json().catch(() => ({}));
        console.log('[CONTACT FORM DEBUG] Error response:', errorData);
        setFormStatus('error');
        setTimeout(() => setFormStatus('idle'), 3000);
      }
    } catch (error) {
      console.error('[CONTACT FORM DEBUG] Error submitting enquiry:', error);
      setFormStatus('error');
      setTimeout(() => setFormStatus('idle'), 3000);
    }
  };

  return (
    <PageLayout title="Contact Us">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-2 gap-16">
          
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-white p-6 md:p-10 rounded-[2rem] shadow-xl border border-white/50 flex flex-col h-full">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-maroon mb-8">Let's Plan Your Feast</h2>
            <p className="text-secondary-brown/80 mb-10 leading-relaxed text-lg">Whether it's an intimate gathering or a grand royal wedding, our team is ready to curate the perfect traditional menu for your special occasion.</p>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-gold/20 flex items-center justify-center text-primary-maroon shrink-0"><Phone size={24} /></div>
                <div>
                  <h4 className="font-bold text-primary-maroon uppercase tracking-wider text-sm mb-1">Call Us</h4>
                  <p className="text-secondary-brown text-lg font-bold">+91 96555 98550, 96555 70404</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-gold/20 flex items-center justify-center text-primary-maroon shrink-0"><Mail size={24} /></div>
                <div>
                  <h4 className="font-bold text-primary-maroon uppercase tracking-wider text-sm mb-1">Email Us</h4>
                  <p className="text-secondary-brown text-lg font-bold">dreamplannersteam@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-gold/20 flex items-center justify-center text-primary-maroon shrink-0"><MapPin size={24} /></div>
                <div>
                  <h4 className="font-bold text-primary-maroon uppercase tracking-wider text-sm mb-1">Visit Us</h4>
                  <p className="text-secondary-brown text-lg font-bold leading-snug">No.9 , Kulalar Street , Vaalipalayam, <br/>Tirupur-641602, India, 641602.</p>
                </div>
              </div>
            </div>

            {/* Google Map Added Here */}
            <div className="mt-12 w-full h-[250px] md:h-[300px] rounded-2xl overflow-hidden shadow-lg border border-white/50">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d232.58565639863244!2d77.34745859685141!3d11.10699220875597!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba9073405a258bf%3A0x3521a271c896edeb!2sDreams%20Catering!5e1!3m2!1sen!2sin!4v1781610061855!5m2!1sen!2sin" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={false} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Maps Location"
              ></iframe>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-white p-6 md:p-10 rounded-[2rem] shadow-xl border border-white/50">
            <h3 className="text-2xl font-serif font-bold text-secondary-brown mb-8">Send an Inquiry</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Name</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" placeholder="Your full name" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Email</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" placeholder="your@email.com" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Phone</label>
                  <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Number of Guests</label>
                  <input required type="number" name="guests" value={formData.guests} onChange={handleChange} min="1" className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" placeholder="Estimated guests" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Event Type</label>
                  <select name="event_type" value={formData.event_type} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors">
                    <option value="">Select event type...</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Corporate">Corporate Event</option>
                    <option value="Festival">Festival Celebration</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Event Date</label>
                  <input type="date" name="event_date" value={formData.event_date} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Expected Budget</label>
                  <select required name="budget" value={formData.budget} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors">
                    <option value="">Select budget range...</option>
                    <option value="Under ₹10,000">Under ₹10,000</option>
                    <option value="₹10,000 – ₹25,000">₹10,000 – ₹25,000</option>
                    <option value="₹25,000 – ₹50,000">₹25,000 – ₹50,000</option>
                    <option value="₹50,000 – ₹1,00,000">₹50,000 – ₹1,00,000</option>
                    <option value="₹1,00,000+">₹1,00,000+</option>
                    <option value="custom">Custom Budget</option>
                  </select>
                </div>
              </div>
              {formData.budget === 'custom' && (
                <div>
                  <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Enter Custom Budget</label>
                  <input required type="text" name="custom_budget" value={formData.custom_budget} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors" placeholder="e.g., ₹75,000" />
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-primary-maroon uppercase tracking-wider mb-2">Message / Special Requirements</label>
                <div>
                  <textarea data-gramm="false" data-gramm_editor="false" required rows={4} name="message" value={formData.message} onChange={handleChange} className="w-full bg-secondary-beige/50 border border-secondary-brown/20 rounded-xl px-4 py-3 outline-none focus:border-primary-gold transition-colors resize-none" placeholder="Tell us about your event..."></textarea>
                </div>
              </div>
              <button 
                disabled={formStatus !== 'idle'} 
                type="submit" 
                className="w-full bg-primary-maroon text-primary-gold font-bold uppercase tracking-widest py-4 rounded-xl shadow-lg hover:bg-primary-maroon/90 transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {formStatus === 'idle' ? <span className="flex items-center gap-2"><Send size={20} /> Send Inquiry</span> : formStatus === 'submitting' ? <span>Sending...</span> : formStatus === 'success' ? <span>✓ Message Sent!</span> : <span>✗ Error Sending</span>}
              </button>
            </form>
          </motion.div>

        </div>
      </div>
    </PageLayout>
  );
};

export default Contact;
