'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Leaf, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import toast from 'react-hot-toast';
import LeafParticles from '@/components/LeafParticles';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

type FormData = z.infer<typeof schema>;

const BENEFITS = [
  'Save all your plant identifications',
  'Access your full identification history',
  'Track your plant discoveries over time',
];

export default function RegisterClient() {
  const { register: registerUser } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Account created! Welcome to NaijaPlant AI 🌿');
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-mesh flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <LeafParticles count={8} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl relative z-10 grid md:grid-cols-2 gap-8 items-center"
      >
        {/* Benefits panel */}
        <div className="hidden md:block">
          <h2 className="font-display text-3xl font-bold text-gradient mb-3">{t('auth.registerTitle')}</h2>
          <p className="text-forest-400 mb-8">{t('auth.registerSubtitle')}</p>
          <div className="space-y-4">
            {BENEFITS.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5 text-forest-400 flex-shrink-0" />
                <span className="text-forest-300 text-sm">{b}</span>
              </motion.div>
            ))}
          </div>
          <div className="mt-10 glass-card-dark p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <Leaf className="w-5 h-5 text-forest-400" />
              <span className="text-forest-300 font-medium text-sm">Free forever</span>
            </div>
            <p className="text-forest-500 text-xs">No credit card needed. NaijaPlant AI is completely free to use.</p>
          </div>
        </div>

        {/* Form */}
        <div className="glass-card-dark p-8">
          <div className="text-center mb-8 md:hidden">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 mb-4 shadow-leaf">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-forest-100">{t('auth.registerTitle')}</h1>
          </div>

          <h2 className="hidden md:block font-display text-2xl font-bold text-forest-100 mb-6">Create Account</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm text-forest-400 mb-1.5">{t('auth.nameLabel')}</label>
              <input
                {...register('name')}
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                className="glass-input w-full"
              />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm text-forest-400 mb-1.5">{t('auth.emailLabel')}</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="glass-input w-full"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm text-forest-400 mb-1.5">{t('auth.passwordLabel')}</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  className="glass-input w-full pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-forest-500 hover:text-forest-300"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Creating account...' : t('auth.registerBtn')}
            </button>
          </form>

          <p className="text-center text-forest-500 text-sm mt-6">
            {t('auth.hasAccount')}{' '}
            <Link href="/login" className="text-forest-300 hover:text-forest-100 font-medium">
              {t('auth.loginBtn')}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
