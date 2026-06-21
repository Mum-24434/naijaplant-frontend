'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Upload, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface UploadRecord {
  id: string;
  imagePath: string;
  predictedPlant: string | null;
  confidence: number | null;
  createdAt: string;
}

interface HistoryData {
  uploads: UploadRecord[];
  total: number;
  totalPages: number;
}

export default function DashboardClient() {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryData | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('naijaplant-token');
    axios.get(`${API_URL}/api/auth/history?page=${page}&limit=10`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setHistory(res.data))
      .finally(() => setLoadingHistory(false));
  }, [user, page]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-forest-mesh flex items-center justify-center">
        <Leaf className="w-10 h-10 text-forest-400 animate-pulse" />
      </div>
    );
  }

  const identified = history?.uploads.filter(u => u.predictedPlant).length || 0;

  return (
    <div className="min-h-screen bg-forest-mesh">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="font-display text-4xl font-bold text-gradient">
            {t('dashboard.title')}
          </h1>
          <p className="text-forest-400 mt-1">Welcome back, {user.name.split(' ')[0]} 👋</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {[
            { icon: <Upload className="w-5 h-5"/>, label: t('dashboard.totalUploads'), value: history?.total || 0, color: 'text-forest-400' },
            { icon: <CheckCircle className="w-5 h-5"/>, label: t('dashboard.identified'), value: identified, color: 'text-green-400' },
            { icon: <Clock className="w-5 h-5"/>, label: 'Member since', value: new Date(user.createdAt).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' }), color: 'text-blue-400' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card-dark p-5"
            >
              <div className={`${stat.color} mb-2`}>{stat.icon}</div>
              <div className="text-2xl font-display font-bold text-forest-100">{stat.value}</div>
              <div className="text-forest-500 text-xs mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card-dark p-6 flex flex-col sm:flex-row items-center gap-4 mb-10"
        >
          <div className="flex-1">
            <h3 className="font-semibold text-forest-200">Identify a new plant</h3>
            <p className="text-forest-500 text-sm mt-0.5">Upload a leaf photo to get started</p>
          </div>
          <Link href="/identify" className="btn-primary whitespace-nowrap">
            <Leaf className="w-4 h-4" />
            Identify Plant
          </Link>
        </motion.div>

        {/* History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-display text-xl font-bold text-forest-200 mb-5">
            {t('dashboard.recentUploads')}
          </h2>

          {loadingHistory ? (
            <div className="space-y-3">
              {Array.from({length: 4}).map((_, i) => (
                <div key={i} className="glass-card-dark h-16 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : !history?.uploads.length ? (
            <div className="glass-card-dark p-12 text-center">
              <Leaf className="w-10 h-10 text-forest-700 mx-auto mb-3" />
              <p className="text-forest-500 font-medium">{t('dashboard.noHistory')}</p>
              <p className="text-forest-600 text-sm mt-1">{t('dashboard.noHistorySub')}</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {history.uploads.map((upload, i) => (
                  <motion.div
                    key={upload.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-card-dark p-4 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-forest-800/50 flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-5 h-5 text-forest-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-forest-200 font-medium text-sm truncate">
                        {upload.predictedPlant || <span className="text-forest-600 italic">No match found</span>}
                      </p>
                      <p className="text-forest-600 text-xs mt-0.5">
                        {new Date(upload.createdAt).toLocaleDateString('en-NG', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                    {upload.confidence !== null && upload.predictedPlant && (
                      <div className="text-right flex-shrink-0">
                        <span className="text-forest-400 text-sm font-medium">
                          {(upload.confidence * 100).toFixed(1)}%
                        </span>
                        <div className="confidence-bar w-16 mt-1">
                          <div className="confidence-fill" style={{ width: `${(upload.confidence || 0) * 100}%` }} />
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {history.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  {Array.from({ length: history.totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                        page === p
                          ? 'bg-forest-600 text-white'
                          : 'glass-card text-forest-400 hover:text-forest-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
