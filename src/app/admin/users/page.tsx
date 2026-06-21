'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserX, UserCheck, Trash2, Search } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  _count: { uploads: number };
}

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('naijaplant-token')}` }; }

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = () => {
    axios.get(`${API_URL}/api/admin/users?page=${page}&limit=20`, { headers: authHeaders() })
      .then(res => { setUsers(res.data.users); setTotal(res.data.total); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [page]);

  const handleSuspend = async (userId: string, currentStatus: string) => {
    const action = currentStatus === 'active' ? 'suspend' : 'reactivate';
    try {
      await axios.put(`${API_URL}/api/admin/users/suspend`, { userId, action }, { headers: authHeaders() });
      toast.success(`User ${action === 'suspend' ? 'suspended' : 'reactivated'}`);
      fetchUsers();
    } catch { toast.error('Action failed'); }
  };

  const handleDelete = async (userId: string, name: string) => {
    if (!confirm(`Permanently delete user "${name}"?`)) return;
    try {
      await axios.delete(`${API_URL}/api/admin/users/${userId}`, { headers: authHeaders() });
      toast.success('User deleted');
      fetchUsers();
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Users</h1>
          <p className="text-forest-500 text-sm mt-1">{total} registered users</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search users..."
            className="glass-input text-sm pl-10 w-64"
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total', value: total, color: 'text-forest-300' },
          { label: 'Active', value: users.filter(u => u.status === 'active').length, color: 'text-green-400' },
          { label: 'Suspended', value: users.filter(u => u.status === 'suspended').length, color: 'text-red-400' },
        ].map((s, i) => (
          <div key={i} className="glass-card-dark p-4 text-center">
            <div className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</div>
            <div className="text-forest-600 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({length:5}).map((_,i) => <div key={i} className="glass-card-dark h-16 animate-pulse rounded-xl" />)}
        </div>
      ) : (
        <div className="glass-card-dark overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-forest-800/50">
                <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider">User</th>
                <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider hidden md:table-cell">Email</th>
                <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider hidden lg:table-cell">Uploads</th>
                <th className="text-left p-4 text-forest-500 text-xs uppercase tracking-wider">Status</th>
                <th className="text-right p-4 text-forest-500 text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-800/30">
              {filtered.map((user, i) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-forest-800/20 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-600 to-forest-800 flex items-center justify-center text-xs font-bold text-white">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-forest-200 text-sm font-medium">{user.name}</p>
                        <p className="text-forest-600 text-xs md:hidden">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    <span className="text-forest-400 text-sm">{user.email}</span>
                  </td>
                  <td className="p-4 hidden lg:table-cell">
                    <span className="text-forest-400 text-sm">{user._count.uploads}</span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.status === 'active'
                        ? 'bg-green-900/40 text-green-400 border border-green-800/40'
                        : user.role === 'admin'
                        ? 'bg-purple-900/40 text-purple-400 border border-purple-800/40'
                        : 'bg-red-900/40 text-red-400 border border-red-800/40'
                    }`}>
                      {user.role === 'admin' ? 'Admin' : user.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {user.role !== 'admin' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleSuspend(user.id, user.status)}
                          className="p-2 glass-card rounded-lg transition-colors text-forest-400 hover:text-forest-200"
                          title={user.status === 'active' ? 'Suspend' : 'Reactivate'}
                        >
                          {user.status === 'active'
                            ? <UserX className="w-3.5 h-3.5" />
                            : <UserCheck className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDelete(user.id, user.name)}
                          className="p-2 glass-card rounded-lg text-red-500 hover:text-red-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
