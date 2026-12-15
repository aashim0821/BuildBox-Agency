import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FormData {
  name: string;
  email: string;
  company: string;
  budget: string;
  message: string;
}

export default function ContactModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormData>({ name: '', email: '', company: '', budget: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = import.meta.env.VITE_FORM_ENDPOINT;

      if (!endpoint) {
        throw new Error('Form endpoint not configured');
      }

      await fetch(endpoint, {
        method: 'POST',
        // Google Apps Script requires no-cors when called from browser
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:    form.name,
          email:   form.email,
          company: form.company,
          budget:  form.budget,
          message: form.message,
        }),
      });

      // no-cors means we can't read the response — assume success if no exception
      setSubmitted(true);
    } catch (err) {
      console.error('Form submission error:', err);
      alert('Something went wrong. Please email us directly at aashimahamed0807@gmail.com');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => { setSubmitted(false); setForm({ name: '', email: '', company: '', budget: '', message: '' }); }, 400);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleClose}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed top-0 right-0 h-full w-full max-w-xl z-[300] bg-[#0a0a0a] border-l border-white/10 overflow-y-auto"
          >
            <div className="p-8 md:p-12 h-full flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-start mb-12">
                <div>
                  <span className="text-accent font-mono text-sm tracking-widest uppercase">New Project</span>
                  <h2 className="text-4xl font-display font-bold text-white mt-2">Let's Build<br />Something.</h2>
                </div>
                <button
                  onClick={handleClose}
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-white/60 transition-colors"
                >
                  ✕
                </button>
              </div>

              {!submitted ? (
                <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-1">

                  {/* Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-white/50 font-mono text-xs uppercase tracking-widest">Your Name *</label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="Aashim Ahamed"
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-2">
                    <label className="text-white/50 font-mono text-xs uppercase tracking-widest">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>

                  {/* Company */}
                  <div className="flex flex-col gap-2">
                    <label className="text-white/50 font-mono text-xs uppercase tracking-widest">Company / Brand</label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={e => setForm({ ...form, company: e.target.value })}
                      placeholder="Your company name"
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>

                  {/* Budget */}
                  <div className="flex flex-col gap-2">
                    <label className="text-white/50 font-mono text-xs uppercase tracking-widest">Estimated Budget</label>
                    <select
                      value={form.budget}
                      onChange={e => setForm({ ...form, budget: e.target.value })}
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accent transition-colors appearance-none"
                    >
                      <option value="" disabled className="bg-[#0a0a0a]">Select a range</option>
                      <option value="under-50k" className="bg-[#0a0a0a]">Under ₹50,000</option>
                      <option value="50k-1l" className="bg-[#0a0a0a]">₹50,000 – ₹1,00,000</option>
                      <option value="1l-3l" className="bg-[#0a0a0a]">₹1,00,000 – ₹3,00,000</option>
                      <option value="3l-plus" className="bg-[#0a0a0a]">₹3,00,000+</option>
                      <option value="discuss" className="bg-[#0a0a0a]">Let's Discuss</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-2">
                    <label className="text-white/50 font-mono text-xs uppercase tracking-widest">Tell us about your project *</label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="What are you building? What problem does it solve?"
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors resize-none"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-auto w-full bg-accent text-black font-mono font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-white transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Sending...' : 'Send Brief →'}
                  </button>

                  <p className="text-white/20 font-mono text-xs text-center">
                    We respond within 24 hours.
                  </p>
                </form>

              ) : (
                /* Success State */
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex-1 flex flex-col items-center justify-center text-center gap-6"
                >
                  <div className="w-20 h-20 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-4xl">
                    ✓
                  </div>
                  <h3 className="text-3xl font-display font-bold text-white">Brief Received!</h3>
                  <p className="text-white/50 max-w-xs leading-relaxed">
                    Thank you, <span className="text-white">{form.name}</span>. We'll review your project and get back to you within 24 hours.
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-4 px-8 py-3 border border-white/20 rounded-full text-white/60 hover:text-white hover:border-white/60 transition-colors font-mono text-sm uppercase tracking-widest"
                  >
                    Close
                  </button>
                </motion.div>
              )}

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
