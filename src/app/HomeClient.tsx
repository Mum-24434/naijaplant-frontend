'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Camera, Upload, Leaf, Shield, Globe, Zap, ChevronDown, CheckCircle, HelpCircle, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import LeafParticles from '@/components/LeafParticles';
import { useLanguage } from '@/context/LanguageContext';

const PLANTS = [
  'Aloe Vera','Castor','Catharanthus','Eucalyptus','Ginger',
  'Guava','Henna','Hibiscus','Lantana','Mango',
  'Mint','Neem','Onion','Papaya','Pumpkin'
];

const FEATURES = [
  { icon: <Zap className="w-6 h-6"/>, titleKey: 'Instant AI Analysis', desc: 'Get plant identification results in seconds using MobileNetV2 deep learning trained on Nigerian plant datasets.' },
  { icon: <Globe className="w-6 h-6"/>, titleKey: 'Multilingual Support', desc: 'Full support for English, Yoruba, Hausa, and Igbo — making traditional plant knowledge accessible to all.' },
  { icon: <Shield className="w-6 h-6"/>, titleKey: 'Verified Information', desc: 'Every plant entry includes botanical details, medicinal uses, precautions, and regional distribution across Nigeria.' },
  { icon: <Leaf className="w-6 h-6"/>, titleKey: '15 Medicinal Plants', desc: 'Covers the most commonly used Nigerian medicinal plants with 80%+ confidence threshold for reliable identification.' },
];

export default function HomeClient() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    { q: t('faq.q1'), a: t('faq.a1') },
    { q: t('faq.q2'), a: t('faq.a2') },
    { q: t('faq.q3'), a: t('faq.a3') },
    { q: t('faq.q4'), a: t('faq.a4') },
    { q: t('faq.q5'), a: t('faq.a5') },
  ];

  return (
    <main className="min-h-screen bg-forest-mesh">
      {/* ── HERO ────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <LeafParticles count={14} />

        {/* Background orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-forest-600/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-forest-500/8 rounded-full blur-2xl animate-pulse-slow" style={{animationDelay:'2s'}} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border-glass text-forest-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-forest-400 animate-pulse" />
                {t('hero.badge')}
              </span>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="text-forest-100">Identify</span>
                <br/>
                <span className="text-gradient">Nigerian</span>
                <br/>
                <span className="text-forest-100">Medicinal Plants</span>
              </h1>

              <p className="mt-6 text-forest-300 text-xl leading-relaxed max-w-lg">
                Upload a leaf photo and our AI identifies the plant with detailed medicinal information — in seconds.
              </p>

              <div className="flex flex-wrap gap-4 mt-10">
                <Link href="/identify" className="btn-primary text-base px-8 py-4">
                  <Upload className="w-5 h-5" />
                  {t('hero.ctaUpload')}
                </Link>
                <Link href="/identify?camera=1" className="btn-ghost text-base px-8 py-4">
                  <Camera className="w-5 h-5" />
                  {t('hero.ctaCamera')}
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {['N','A','K','O','I'].map((l,i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-500 to-forest-700 border-2 border-forest-900 flex items-center justify-center text-xs font-bold text-white">
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-forest-400 text-sm">{t('hero.trustedBy')}</p>
              </div>
            </motion.div>
          </div>

          {/* Hero visual card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="glass-card-dark p-6 rounded-3xl shadow-leaf">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-forest-700/60 flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-forest-300" />
                </div>
                <div>
                  <p className="text-forest-200 font-semibold text-sm">Plant Identified</p>
                  <p className="text-forest-500 text-xs">MobileNetV2 · 0.4s</p>
                </div>
                <span className="ml-auto px-3 py-1 rounded-full bg-forest-700/50 text-forest-300 text-xs font-medium">
                  94.2% confident
                </span>
              </div>

              {/* Mock result */}
              <div className="bg-forest-900/50 rounded-2xl p-4 border border-forest-800/50">
                <h3 className="text-2xl font-display font-bold text-gradient">Neem</h3>
                <p className="text-forest-400 text-sm italic mt-0.5">Azadirachta indica</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Anti-malarial','Antibacterial','Dental care','Skin health'].map(u => (
                    <span key={u} className="px-2 py-0.5 glass-card rounded-full text-xs text-forest-300 border-glass">{u}</span>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-forest-500">
                  <CheckCircle className="w-3.5 h-3.5 text-forest-400" />
                  Found across all regions of Nigeria
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[['Family','Meliaceae'],['Local (Hausa)','Dogon Yaro'],['Parts Used','Leaves, Bark']].map(([k,v]) => (
                  <div key={k} className="bg-forest-900/40 rounded-xl p-3 border border-forest-800/30">
                    <p className="text-forest-500 text-xs">{k}</p>
                    <p className="text-forest-200 text-xs font-medium mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-forest-600"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* ── UPLOAD CTA ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl font-bold text-forest-100 mb-4">
              Try it right now
            </h2>
            <p className="text-forest-400 text-lg mb-8">
              No account needed. Upload any leaf photo and get instant identification.
            </p>
            <Link href="/identify" className="btn-primary text-lg px-10 py-4 mx-auto">
              <Leaf className="w-6 h-6" />
              Identify a Plant
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl font-bold text-forest-100">Why NaijaPlant AI?</h2>
            <p className="text-forest-400 mt-3 text-lg">Built for Nigerian traditional medicine practitioners and researchers</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card-dark p-6 group hover:border-forest-600/40 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-forest-700/40 flex items-center justify-center text-forest-300 mb-4 group-hover:bg-forest-600/40 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-forest-200 mb-2">{f.titleKey}</h3>
                <p className="text-forest-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SUPPORTED PLANTS ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-4xl font-bold text-forest-100">15 Supported Plants</h2>
            <p className="text-forest-400 mt-3">Common Nigerian medicinal plants recognized by our AI</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {PLANTS.map((plant, i) => (
              <motion.div
                key={plant}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  href={`/plants`}
                  className="glass-card-dark p-4 flex flex-col items-center gap-2 text-center group hover:border-forest-600/50 transition-all duration-200 block"
                >
                  <div className="w-10 h-10 rounded-xl bg-forest-700/40 flex items-center justify-center group-hover:bg-forest-600/40 transition-colors">
                    <Leaf className="w-5 h-5 text-forest-400" />
                  </div>
                  <span className="text-forest-300 text-sm font-medium group-hover:text-forest-100 transition-colors">{plant}</span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/plants" className="btn-ghost">
              View All Plants →
            </Link>
          </div>
        </div>
      </section>

      {/* ── ABOUT ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card-dark p-10 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-forest-100 mb-4">
                Preserving Nigeria's Botanical Heritage
              </h2>
              <p className="text-forest-300 leading-relaxed mb-4">
                Nigeria has over 4,000 plant species used in traditional medicine, many passed down through oral tradition. NaijaPlant AI digitizes this knowledge and makes it accessible to everyone — herbalists, students, researchers, and curious citizens.
              </p>
              <p className="text-forest-400 text-sm leading-relaxed">
                Our AI model is trained on a curated dataset of Nigerian medicinal plants using MobileNetV2 transfer learning, achieving high accuracy across all 15 supported species.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[['15', 'Plant Species'], ['80%+', 'Min Confidence'], ['4', 'Languages'], ['100%', 'Free to Use']].map(([num, label]) => (
                <div key={label} className="bg-forest-900/50 rounded-2xl p-5 border border-forest-800/30 text-center">
                  <div className="text-3xl font-display font-bold text-gradient">{num}</div>
                  <div className="text-forest-400 text-sm mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-4xl font-bold text-forest-100">{t('faq.title')}</h2>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass-card-dark overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-forest-500 flex-shrink-0" />
                    <span className="text-forest-200 font-medium">{faq.q}</span>
                  </div>
                  {openFaq === i
                    ? <ChevronUp className="w-4 h-4 text-forest-500 flex-shrink-0" />
                    : <ChevronDown className="w-4 h-4 text-forest-500 flex-shrink-0" />
                  }
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-5"
                  >
                    <p className="text-forest-400 text-sm leading-relaxed pl-7">{faq.a}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────── */}
      <footer className="border-t border-forest-800/50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-gradient">NaijaPlant AI</span>
            </div>
            <p className="text-forest-600 text-sm text-center">
              For educational purposes only. Always consult a qualified herbalist or physician for medical advice.
            </p>
            <div className="flex gap-4 text-forest-500 text-sm">
              <Link href="/plants" className="hover:text-forest-300 transition-colors">Plant Library</Link>
              <Link href="/identify" className="hover:text-forest-300 transition-colors">Identify</Link>
              <Link href="/register" className="hover:text-forest-300 transition-colors">Sign Up</Link>
            </div>
          </div>
          <div className="mt-8 text-center text-forest-700 text-xs">
            © {new Date().getFullYear()} NaijaPlant AI · Built with 💚 for Nigerian traditional medicine
          </div>
        </div>
      </footer>
    </main>
  );
}
