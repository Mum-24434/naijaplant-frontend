'use client';
import { motion } from 'framer-motion';
import { Leaf, MapPin, AlertTriangle, FlaskConical, BookOpen, Scissors, ChefHat } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface PlantData {
  id: string;
  name: string;
  botanicalName: string;
  description: string;
  uses: string[];
  traditionalUses: string[];
  family: string;
  precautions: string;
  region: string[];
  imageUrl?: string;
  yorubaName?: string;
  hausaName?: string;
  igboName?: string;
  partsUsed?: string[];
  preparationMethods?: string[];
}

export default function PlantCard({ plant, confidence }: { plant: PlantData; confidence?: number }) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-dark p-6 flex flex-col sm:flex-row gap-6 items-start"
      >
        {/* Plant image placeholder */}
        <div className="w-full sm:w-48 h-48 rounded-2xl overflow-hidden flex-shrink-0 bg-forest-900/60 border border-forest-700/30 flex items-center justify-center">
          {plant.imageUrl ? (
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${plant.imageUrl}`}
              alt={plant.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Leaf className="w-16 h-16 text-forest-600" />
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold text-gradient">{plant.name}</h1>
              <p className="text-forest-400 italic mt-1">{plant.botanicalName}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-3 py-1 glass-card text-xs text-forest-300 rounded-full border-glass">
                  {plant.family}
                </span>
              </div>
            </div>
            {confidence !== undefined && (
              <div className="text-right">
                <div className="text-2xl font-bold text-forest-300">
                  {(confidence * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-forest-500">{t('identify.confidence')}</div>
                <div className="confidence-bar w-24 mt-2">
                  <div
                    className="confidence-fill"
                    style={{ width: `${confidence * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Local names */}
          {(plant.yorubaName || plant.hausaName || plant.igboName) && (
            <div className="flex flex-wrap gap-3 mt-4">
              {plant.yorubaName && (
                <div className="text-xs">
                  <span className="text-forest-500">Yoruba: </span>
                  <span className="text-forest-300">{plant.yorubaName}</span>
                </div>
              )}
              {plant.hausaName && (
                <div className="text-xs">
                  <span className="text-forest-500">Hausa: </span>
                  <span className="text-forest-300">{plant.hausaName}</span>
                </div>
              )}
              {plant.igboName && (
                <div className="text-xs">
                  <span className="text-forest-500">Igbo: </span>
                  <span className="text-forest-300">{plant.igboName}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Description */}
      <InfoCard icon={<BookOpen className="w-5 h-5" />} title={t('plant.description')} delay={0.1}>
        <p className="text-forest-300 leading-relaxed">{plant.description}</p>
      </InfoCard>

      {/* Uses grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoCard icon={<FlaskConical className="w-5 h-5" />} title={t('plant.uses')} delay={0.2}>
          <ul className="space-y-2">
            {plant.uses.map((use, i) => (
              <li key={i} className="flex items-start gap-2 text-forest-300 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-forest-400 mt-2 flex-shrink-0" />
                {use}
              </li>
            ))}
          </ul>
        </InfoCard>

        <InfoCard icon={<BookOpen className="w-5 h-5" />} title={t('plant.traditionalUses')} delay={0.25}>
          <ul className="space-y-2">
            {plant.traditionalUses.map((use, i) => (
              <li key={i} className="flex items-start gap-2 text-forest-300 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-earth-500 mt-2 flex-shrink-0" />
                {use}
              </li>
            ))}
          </ul>
        </InfoCard>
      </div>

      {/* Parts used & Preparation */}
      {(plant.partsUsed?.length || plant.preparationMethods?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plant.partsUsed?.length ? (
            <InfoCard icon={<Scissors className="w-5 h-5" />} title={t('plant.partsUsed')} delay={0.3}>
              <div className="flex flex-wrap gap-2">
                {plant.partsUsed.map((part, i) => (
                  <span key={i} className="px-3 py-1.5 glass-card text-xs text-forest-300 rounded-full border-glass">
                    {part}
                  </span>
                ))}
              </div>
            </InfoCard>
          ) : null}

          {plant.preparationMethods?.length ? (
            <InfoCard icon={<ChefHat className="w-5 h-5" />} title={t('plant.preparation')} delay={0.35}>
              <ul className="space-y-1">
                {plant.preparationMethods.map((method, i) => (
                  <li key={i} className="text-forest-300 text-sm flex items-center gap-2">
                    <span className="text-forest-500">→</span> {method}
                  </li>
                ))}
              </ul>
            </InfoCard>
          ) : null}
        </div>
      )}

      {/* Region */}
      <InfoCard icon={<MapPin className="w-5 h-5" />} title={t('plant.foundIn')} delay={0.4}>
        <div className="flex flex-wrap gap-2">
          {plant.region.map((r, i) => (
            <span key={i} className="px-3 py-1 glass-card text-xs text-forest-300 rounded-full border-glass">
              📍 {r}
            </span>
          ))}
        </div>
      </InfoCard>

      {/* Precautions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="glass-card-dark p-5 border border-yellow-700/30 bg-yellow-900/10"
      >
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-yellow-400" />
          <h3 className="font-semibold text-yellow-300">{t('plant.precautions')}</h3>
        </div>
        <p className="text-yellow-200/70 text-sm leading-relaxed">{plant.precautions}</p>
      </motion.div>
    </div>
  );
}

function InfoCard({
  icon, title, children, delay = 0
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card-dark p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-forest-400">{icon}</span>
        <h3 className="font-semibold text-forest-200">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}
