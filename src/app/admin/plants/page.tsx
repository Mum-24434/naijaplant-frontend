'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Leaf, X, Save, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Plant {
  id: string;
  name: string;
  botanicalName: string;
  family: string;
  description: string;
  uses: string | string[];
  traditionalUses: string | string[];
  precautions: string;
  region: string | string[];
  imageUrl?: string;
  yorubaName?: string;
  hausaName?: string;
  igboName?: string;
  partsUsed?: string | string[];
  preparationMethods?: string | string[];
}

type PlantFormData = Omit<Plant, 'id' | 'uses' | 'traditionalUses' | 'region' | 'partsUsed' | 'preparationMethods'> & {
  uses: string;
  traditionalUses: string;
  region: string;
  partsUsed?: string;
  preparationMethods?: string;
};

function getToken() { return localStorage.getItem('naijaplant-token'); }
function authHeaders() { return { Authorization: `Bearer ${getToken()}` }; }

export default function AdminPlantsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PlantFormData>();

  const fetchPlants = () => {
    axios.get(`${API_URL}/api/admin/plants`, { headers: authHeaders() })
      .then(res => setPlants(res.data.plants))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPlants(); }, []);

  const openAdd = () => {
    setEditingPlant(null);
    reset({});
    setModalOpen(true);
  };

  const openEdit = (plant: Plant) => {
    setEditingPlant(plant);
    const arr = (v: unknown) => Array.isArray(v) ? v.join('\n') : (typeof v === 'string' ? JSON.parse(v || '[]').join('\n') : '');
    reset({
      name: plant.name,
      botanicalName: plant.botanicalName,
      family: plant.family,
      description: plant.description,
      uses: arr(plant.uses),
      traditionalUses: arr(plant.traditionalUses),
      precautions: plant.precautions,
      region: arr(plant.region),
      imageUrl: plant.imageUrl || '',
      yorubaName: plant.yorubaName || '',
      hausaName: plant.hausaName || '',
      igboName: plant.igboName || '',
      partsUsed: arr(plant.partsUsed),
      preparationMethods: arr(plant.preparationMethods),
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: PlantFormData) => {
    setSaving(true);
    const toArr = (s: string) => s.split('\n').map(l => l.trim()).filter(Boolean);
    const payload = {
      ...data,
      uses: toArr(data.uses),
      traditionalUses: toArr(data.traditionalUses),
      region: toArr(data.region),
      partsUsed: data.partsUsed ? toArr(data.partsUsed) : [],
      preparationMethods: data.preparationMethods ? toArr(data.preparationMethods) : [],
    };
    try {
      if (editingPlant) {
        await axios.put(`${API_URL}/api/admin/plants/${editingPlant.id}`, payload, { headers: authHeaders() });
        toast.success('Plant updated');
      } else {
        await axios.post(`${API_URL}/api/admin/plants`, payload, { headers: authHeaders() });
        toast.success('Plant added');
      }
      setModalOpen(false);
      fetchPlants();
    } catch {
      toast.error('Failed to save plant');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API_URL}/api/admin/plants/${id}`, { headers: authHeaders() });
      toast.success(`${name} deleted`);
      fetchPlants();
    } catch {
      toast.error('Failed to delete plant');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Plants</h1>
          <p className="text-forest-500 text-sm mt-1">{plants.length} plant records</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Plant
        </button>
      </div>

      {loading ? (
        <div className="grid gap-3">
          {Array.from({length: 5}).map((_, i) => (
            <div key={i} className="glass-card-dark h-16 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="glass-card-dark overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-forest-800/50">
                <th className="text-left p-4 text-forest-500 text-xs font-medium uppercase tracking-wider">Plant</th>
                <th className="text-left p-4 text-forest-500 text-xs font-medium uppercase tracking-wider hidden md:table-cell">Botanical Name</th>
                <th className="text-left p-4 text-forest-500 text-xs font-medium uppercase tracking-wider hidden lg:table-cell">Family</th>
                <th className="text-right p-4 text-forest-500 text-xs font-medium uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-800/30">
              {plants.map((plant, i) => (
                <motion.tr
                  key={plant.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-forest-800/20 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-forest-700/40 flex items-center justify-center">
                        <Leaf className="w-4 h-4 text-forest-400" />
                      </div>
                      <span className="text-forest-200 font-medium text-sm">{plant.name}</span>
                    </div>
                  </td>
                  <td className="p-4 hidden md:table-cell">
                    <span className="text-forest-400 text-sm italic">{plant.botanicalName}</span>
                  </td>
                  <td className="p-4 hidden lg:table-cell">
                    <span className="text-forest-500 text-sm">{plant.family}</span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(plant)}
                        className="p-2 glass-card rounded-lg text-forest-400 hover:text-forest-200 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(plant.id, plant.name)}
                        className="p-2 glass-card rounded-lg text-red-500 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Plant form modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="w-full max-w-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-forest-200">
                  {editingPlant ? `Edit: ${editingPlant.name}` : 'Add New Plant'}
                </h2>
                <button onClick={() => setModalOpen(false)} className="p-2 glass-card rounded-xl text-forest-400 hover:text-forest-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="glass-card-dark p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Plant Name *</label>
                    <input {...register('name', { required: true })} className="glass-input w-full text-sm" placeholder="e.g. Neem" />
                  </div>
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Botanical Name *</label>
                    <input {...register('botanicalName', { required: true })} className="glass-input w-full text-sm" placeholder="e.g. Azadirachta indica" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Yoruba Name</label>
                    <input {...register('yorubaName')} className="glass-input w-full text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Hausa Name</label>
                    <input {...register('hausaName')} className="glass-input w-full text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Igbo Name</label>
                    <input {...register('igboName')} className="glass-input w-full text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Family *</label>
                    <input {...register('family', { required: true })} className="glass-input w-full text-sm" placeholder="e.g. Meliaceae" />
                  </div>
                  <div>
                    <label className="block text-xs text-forest-500 mb-1">Image URL</label>
                    <input {...register('imageUrl')} className="glass-input w-full text-sm" placeholder="/plant-images/neem.jpg" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-forest-500 mb-1">Description *</label>
                  <textarea {...register('description', { required: true })} rows={3} className="glass-input w-full text-sm resize-none" />
                </div>

                {[
                  { name: 'uses' as const, label: 'Medicinal Uses (one per line) *' },
                  { name: 'traditionalUses' as const, label: 'Traditional Uses (one per line) *' },
                  { name: 'region' as const, label: 'Nigerian Regions (one per line) *' },
                  { name: 'partsUsed' as const, label: 'Parts Used (one per line)' },
                  { name: 'preparationMethods' as const, label: 'Preparation Methods (one per line)' },
                ].map(field => (
                  <div key={field.name}>
                    <label className="block text-xs text-forest-500 mb-1">{field.label}</label>
                    <textarea
                      {...register(field.name, { required: field.label.includes('*') })}
                      rows={3}
                      className="glass-input w-full text-sm resize-none font-mono"
                      placeholder="One item per line"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-xs text-forest-500 mb-1">Precautions *</label>
                  <textarea {...register('precautions', { required: true })} rows={2} className="glass-input w-full text-sm resize-none" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost flex-1 justify-center">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? 'Saving...' : 'Save Plant'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
