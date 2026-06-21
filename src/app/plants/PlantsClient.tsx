'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Leaf, X } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import PlantCard from '@/components/PlantCard';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface PlantSummary {
  id: string;
  name: string;
  botanicalName: string;
  family: string;
  imageUrl?: string;
  yorubaName?: string;
  hausaName?: string;
  igboName?: string;
  description: string;
}

interface PlantDetail extends PlantSummary {
  uses: string[];
  traditionalUses: string[];
  precautions: string;
  region: string[];
  partsUsed?: string[];
  preparationMethods?: string[];
}

export default function PlantsClient() {
  const { t } = useLanguage();
  const [plants, setPlants] = useState<PlantSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PlantDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/plants`)
      .then(res => setPlants(res.data.plants))
      .finally(() => setLoading(false));
  }, []);

  const filtered = plants.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.botanicalName.toLowerCase().includes(search.toLowerCase()) ||
    p.yorubaName?.toLowerCase().includes(search.toLowerCase()) ||
    p.hausaName?.toLowerCase().includes(search.toLowerCase()) ||
    p.igboName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = async (plant: PlantSummary) => {
    setLoadingDetail(true);
    try {
      const res = await axios.get(`${API_URL}/api/plants/${plant.id}`);
      setSelected(res.data.plant);
    } catch {
      setSelected(plant as PlantDetail);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="min-h-screen bg-forest-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-display text-4xl font-bold text-gradient mb-2">Plant Library</h1>
          <p className="text-forest-400">Explore all 15 supported Nigerian medicinal plants</p>

          {/* Search */}
          <div className="relative mt-6 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-forest-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('common.search')}
              className="glass-input w-full pl-12 pr-4"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-forest-500 hover:text-forest-300"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Plant grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({length: 6}).map((_, i) => (
              <div key={i} className="glass-card-dark h-48 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((plant, i) => (
              <motion.div
                key={plant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleSelect(plant)}
                className="glass-card-dark p-6 cursor-pointer hover:border-forest-600/50 transition-all duration-200 group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-forest-700/40 flex items-center justify-center flex-shrink-0 group-hover:bg-forest-600/40 transition-colors">
                    <Leaf className="w-6 h-6 text-forest-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-forest-200 group-hover:text-forest-100 transition-colors">{plant.name}</h3>
                    <p className="text-forest-500 text-xs italic mt-0.5 truncate">{plant.botanicalName}</p>
                    <p className="text-forest-400 text-sm mt-2 line-clamp-2">{plant.description}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {plant.yorubaName && (
                        <span className="text-xs text-forest-500">yo: <span className="text-forest-400">{plant.yorubaName}</span></span>
                      )}
                      {plant.hausaName && (
                        <span className="text-xs text-forest-500">ha: <span className="text-forest-400">{plant.hausaName}</span></span>
                      )}
                      {plant.igboName && (
                        <span className="text-xs text-forest-500">ig: <span className="text-forest-400">{plant.igboName}</span></span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div className="text-center py-20">
            <Leaf className="w-12 h-12 text-forest-700 mx-auto mb-4" />
            <p className="text-forest-500">{t('common.noResults')}</p>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {(selected || loadingDetail) && (
        <div
          className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4"
          onClick={e => { if (e.target === e.currentTarget) setSelected(null); }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl w-full"
          >
            <div className="flex justify-end mb-3">
              <button
                onClick={() => setSelected(null)}
                className="p-2 glass-card rounded-xl text-forest-400 hover:text-forest-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {loadingDetail ? (
              <div className="glass-card-dark p-12 text-center">
                <Leaf className="w-10 h-10 text-forest-400 animate-pulse mx-auto" />
              </div>
            ) : selected ? (
              <PlantCard plant={selected} />
            ) : null}
          </motion.div>
        </div>
      )}
    </div>
  );
}
