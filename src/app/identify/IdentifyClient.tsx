'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, AlertCircle, RotateCcw } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import PlantCard from '@/components/PlantCard';
import LeafParticles from '@/components/LeafParticles';
import { useLanguage } from '@/context/LanguageContext';

interface PredictionResult {
  identified: boolean;
  message?: string;
  uploadId: string;
  confidence?: number;
  plant?: Record<string, unknown>;
}

export default function IdentifyClient() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const handleResult = (res: PredictionResult) => {
    setIsLoading(false);
    setResult(res);
  };

  const handleReset = () => {
    setResult(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-forest-mesh">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">

        {/* Header */}
        {!result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 mb-6 shadow-leaf">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-display text-4xl font-bold text-gradient mb-3">
              {t('identify.title')}
            </h1>
            <p className="text-forest-400 text-lg">{t('identify.subtitle')}</p>
          </motion.div>
        )}

        {/* Upload card */}
        <AnimatePresence mode="wait">
          {!result && !isLoading && (
            <motion.div
              key="uploader"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card-dark p-8"
            >
              <ImageUploader onResult={handleResult} onLoading={setIsLoading} />
            </motion.div>
          )}

          {/* Loading state */}
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card-dark p-16 text-center relative overflow-hidden"
            >
              <LeafParticles count={6} />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-forest-800/60 mb-6">
                  <Leaf className="w-10 h-10 text-forest-300 animate-pulse" />
                </div>
                <h2 className="font-display text-2xl font-bold text-forest-200 mb-2">
                  {t('identify.analyzing')}
                </h2>
                <p className="text-forest-500 text-sm">Running AI inference on your leaf image</p>
                <div className="flex justify-center gap-1.5 mt-6">
                  {[0,1,2].map(i => (
                    <div
                      key={i}
                      className="w-2.5 h-2.5 rounded-full bg-forest-400 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Result */}
          {result && !isLoading && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {result.identified && result.plant ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-display text-2xl font-bold text-forest-200">
                      {t('identify.identifiedAs')}
                    </h2>
                    <button onClick={handleReset} className="btn-ghost text-sm px-4 py-2">
                      <RotateCcw className="w-4 h-4" />
                      Identify Another
                    </button>
                  </div>
                  <PlantCard
                    plant={result.plant as Parameters<typeof PlantCard>[0]['plant']}
                    confidence={result.confidence}
                  />
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card-dark p-12 text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-yellow-900/30 border border-yellow-700/30 flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-8 h-8 text-yellow-400" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-forest-200 mb-3">
                    {t('identify.noMatch')}
                  </h2>
                  <p className="text-forest-400 mb-8">{t('identify.noMatchSub')}</p>
                  <button onClick={handleReset} className="btn-primary mx-auto">
                    <RotateCcw className="w-4 h-4" />
                    Try Again
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tip card */}
        {!result && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-4 glass-card border-glass text-center"
          >
            <p className="text-forest-500 text-sm">
              💡 <span className="text-forest-400">Tip:</span> Take a clear close-up of a single leaf in good natural lighting for best results. Avoid blurry or dark images.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
