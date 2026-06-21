'use client';
import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, X, RefreshCw, Leaf } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import axios from 'axios';
import toast from 'react-hot-toast';

interface PredictionResult {
  identified: boolean;
  message?: string;
  uploadId: string;
  confidence?: number;
  confidencePercent?: number;
  plant?: Record<string, unknown>;
  imageUrl?: string;
}

interface ImageUploaderProps {
  onResult: (result: PredictionResult) => void;
  onLoading: (loading: boolean) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUploader({ onResult, onLoading }: ImageUploaderProps) {
  const { t } = useLanguage();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = useCallback((f: File) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      toast.error('Only JPG, PNG, and WEBP images are supported');
      return false;
    }
    if (f.size > MAX_SIZE) {
      toast.error('Image must be smaller than 5MB');
      return false;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
    return true;
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSetFile(dropped);
  }, [validateAndSetFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) validateAndSetFile(selected);
    e.target.value = '';
  };

  const handleSubmit = async () => {
    if (!file) return;
    onLoading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = localStorage.getItem('naijaplant-token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await axios.post<PredictionResult>(`${API_URL}/api/predict`, formData, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' },
        timeout: 60000
      });

      onResult(res.data);
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Prediction failed'
        : 'Prediction failed';
      toast.error(msg);
      onLoading(false);
    }
  };

  const reset = () => {
    setPreview(null);
    setFile(null);
  };

  return (
    <div className="space-y-4">
      {/* Upload area */}
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-forest-400 bg-forest-800/30'
              : 'border-forest-700/50 hover:border-forest-500/60 hover:bg-forest-800/20'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-forest-800/60 flex items-center justify-center border border-forest-700/30">
              <Upload className="w-8 h-8 text-forest-400" />
            </div>
            <div>
              <p className="text-forest-200 font-semibold">{t('identify.uploadLabel')}</p>
              <p className="text-forest-500 text-sm mt-1">{t('identify.uploadSubtext')}</p>
            </div>
          </div>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative rounded-2xl overflow-hidden border border-forest-700/30"
          >
            <img src={preview} alt="Preview" className="w-full max-h-72 object-cover" />
            <button
              onClick={reset}
              className="absolute top-3 right-3 p-2 bg-forest-900/80 rounded-lg text-forest-300 hover:text-white backdrop-blur-sm"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Action buttons */}
      <div className="flex gap-3">
        {!preview ? (
          <button
            onClick={(e) => { e.stopPropagation(); cameraInputRef.current?.click(); }}
            className="btn-ghost flex-1 justify-center"
          >
            <Camera className="w-5 h-5" />
            {t('identify.cameraLabel')}
          </button>
        ) : (
          <>
            <button onClick={reset} className="btn-ghost flex-1 justify-center">
              <RefreshCw className="w-4 h-4" />
              {t('identify.changeImage')}
            </button>
            <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">
              <Leaf className="w-5 h-5" />
              {t('identify.analyzeBtn')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
