'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Leaf, User } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface UploadRecord {
  id: string;
  imagePath: string;
  predictedPlant: string | null;
  confidence: number | null;
  isGuest: boolean;
  createdAt: string;
  user: { name: string; email: string } | null;
}

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('naijaplant-token')}` }; }

export default function AdminUploadsPage() {
  const [uploads, setUploads] = useState<UploadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    axios.get(`${API_URL}/api/admin/uploads?page=${page}&limit=20`, { headers: authHeaders() })
      .then(res => {
        setUploads(res.data.uploads);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gradient">Upload Monitor</h1>
        <p className="text-forest-500 text-sm mt-1">{total} total uploads tracked</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({length:8}).map((_,i) => <div key={i} className="glass-card-dark h-16 animate-pulse rounded-xl" />)}
        </div>
      ) : (
        <>
          <div className="glass-card-dark overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-forest-800/50">
                  <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider">Predicted Plant</th>
                  <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider hidden md:table-cell">User</th>
                  <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider hidden lg:table-cell">Confidence</th>
                  <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-800/30">
                {uploads.map((upload, i) => (
                  <motion.tr
                    key={upload.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="hover:bg-forest-800/20 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-forest-700/40 flex items-center justify-center">
                          <Leaf className="w-4 h-4 text-forest-400" />
                        </div>
                        <div>
                          <p className="text-forest-200 text-sm font-medium">
                            {upload.predictedPlant || <span className="text-forest-600 italic">No match</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-forest-600" />
                        {upload.user ? (
                          <div>
                            <p className="text-forest-300 text-xs">{upload.user.name}</p>
                            <p className="text-forest-600 text-xs">{upload.user.email}</p>
                          </div>
                        ) : (
                          <span className="text-forest-600 text-xs italic">Guest</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      {upload.confidence !== null && upload.predictedPlant ? (
                        <div>
                          <span className="text-forest-300 text-sm">{(upload.confidence * 100).toFixed(1)}%</span>
                          <div className="confidence-bar w-20 mt-1">
                            <div className="confidence-fill" style={{ width: `${upload.confidence * 100}%` }} />
                          </div>
                        </div>
                      ) : (
                        <span className="text-forest-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="text-forest-500 text-xs">
                        {new Date(upload.createdAt).toLocaleDateString('en-NG', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                    page === p ? 'bg-forest-600 text-white' : 'glass-card text-forest-400 hover:text-forest-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
