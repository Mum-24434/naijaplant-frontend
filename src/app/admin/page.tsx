'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Upload, CheckCircle, Leaf, TrendingUp } from 'lucide-react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Analytics {
  totalUsers: number;
  activeUsers: number;
  totalUploads: number;
  totalPredictions: number;
  mostIdentifiedPlant: string;
  weeklyUploads: Array<{ date: string; count: number }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('naijaplant-token');
    axios.get(`${API_URL}/api/admin/analytics`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const stats = data ? [
    { label: 'Total Users', value: data.totalUsers, icon: <Users className="w-5 h-5" />, color: 'from-blue-600 to-blue-800' },
    { label: 'Active Users', value: data.activeUsers, icon: <Users className="w-5 h-5" />, color: 'from-green-600 to-green-800' },
    { label: 'Total Uploads', value: data.totalUploads, icon: <Upload className="w-5 h-5" />, color: 'from-forest-600 to-forest-800' },
    { label: 'Predictions', value: data.totalPredictions, icon: <CheckCircle className="w-5 h-5" />, color: 'from-emerald-600 to-emerald-800' },
  ] : [];

  const weeklyData = data?.weeklyUploads.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-NG', { weekday: 'short' }),
    uploads: d.count
  })) || [];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gradient">Dashboard</h1>
        <p className="text-forest-500 mt-1 text-sm">Overview of NaijaPlant AI activity</p>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({length:4}).map((_,i) => (
            <div key={i} className="glass-card-dark h-28 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card-dark p-5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white mb-3`}>
                  {stat.icon}
                </div>
                <div className="text-2xl font-display font-bold text-forest-100">{stat.value.toLocaleString()}</div>
                <div className="text-forest-500 text-xs mt-0.5">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Weekly uploads chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card-dark p-6"
            >
              <h2 className="font-semibold text-forest-200 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-forest-400" />
                Weekly Uploads
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(74,222,128,0.1)" />
                  <XAxis dataKey="date" tick={{ fill: '#86efac', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#86efac', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(5,46,22,0.95)',
                      border: '1px solid rgba(74,222,128,0.2)',
                      borderRadius: '8px',
                      color: '#86efac'
                    }}
                  />
                  <Bar dataKey="uploads" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4ade80" />
                      <stop offset="100%" stopColor="#166534" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Most identified plant */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="glass-card-dark p-6"
            >
              <h2 className="font-semibold text-forest-200 mb-6 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-forest-400" />
                Identification Summary
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-forest-800/30 rounded-xl border border-forest-700/30">
                  <p className="text-forest-500 text-xs mb-1">Most Identified Plant</p>
                  <p className="text-forest-200 font-display font-bold text-xl">{data?.mostIdentifiedPlant}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-forest-800/30 rounded-xl">
                    <p className="text-forest-500 text-xs mb-1">Success Rate</p>
                    <p className="text-forest-200 font-bold">
                      {data && data.totalUploads > 0
                        ? `${((data.totalPredictions / data.totalUploads) * 100).toFixed(0)}%`
                        : 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 bg-forest-800/30 rounded-xl">
                    <p className="text-forest-500 text-xs mb-1">Avg/Day</p>
                    <p className="text-forest-200 font-bold">
                      {data ? (weeklyData.reduce((a, b) => a + b.uploads, 0) / 7).toFixed(1) : '0'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
