'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu, Upload, Play, Archive, Trash2, Download,
  CheckCircle, X, Loader2, FlaskConical, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ModelRecord {
  id: string;
  filename: string;
  version: string;
  status: 'active' | 'archive';
  accuracy: number | null;
  numClasses: number;
  fileSize: number | null;
  filePath: string;
  uploadedAt: string;
}

interface TestResult {
  predictedPlant: string;
  confidence: number;
  confidencePercent: number;
  allPredictions?: Array<{ plant: string; confidence: number }>;
}

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('naijaplant-token')}` }; }
function formatBytes(bytes: number | null) {
  if (!bytes) return 'Unknown';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminModelsPage() {
  const [models, setModels] = useState<ModelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [activating, setActivating] = useState<string | null>(null);
  const modelFileRef = useRef<HTMLInputElement>(null);
  const testImageRef = useRef<HTMLInputElement>(null);
  const [uploadForm, setUploadForm] = useState({ version: '', accuracy: '', numClasses: '15' });
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const fetchModels = () => {
    axios.get(`${API_URL}/api/models`, { headers: authHeaders() })
      .then(res => setModels(res.data.models))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchModels(); }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setUploadForm(f => ({ ...f, version: `v_${Date.now()}` }));
    setUploadModalOpen(true);
    e.target.value = '';
  };

  const handleUpload = async () => {
    if (!pendingFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('model', pendingFile);
      formData.append('version', uploadForm.version);
      if (uploadForm.accuracy) formData.append('accuracy', uploadForm.accuracy);
      formData.append('numClasses', uploadForm.numClasses);

      await axios.post(`${API_URL}/api/models/upload`, formData, {
        headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Model uploaded successfully!');
      setUploadModalOpen(false);
      setPendingFile(null);
      fetchModels();
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleActivate = async (modelId: string) => {
    setActivating(modelId);
    try {
      await axios.put(`${API_URL}/api/models/${modelId}/activate`, {}, { headers: authHeaders() });
      toast.success('Model activated! New predictions will use this model.');
      fetchModels();
    } catch {
      toast.error('Activation failed');
    } finally {
      setActivating(null);
    }
  };

  const handleDeactivate = async (modelId: string) => {
    try {
      await axios.put(`${API_URL}/api/models/${modelId}/deactivate`, {}, { headers: authHeaders() });
      toast.success('Model deactivated');
      fetchModels();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (modelId: string, filename: string) => {
    if (!confirm(`Delete model "${filename}"?`)) return;
    try {
      await axios.delete(`${API_URL}/api/models/${modelId}`, { headers: authHeaders() });
      toast.success('Model deleted');
      fetchModels();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Delete failed';
      toast.error(msg);
    }
  };

  const handleTestImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTesting(true);
    setTestResult(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await axios.post<TestResult>(`${API_URL}/api/models/test`, formData, {
        headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      setTestResult(res.data);
    } catch {
      toast.error('Test failed — is the ML service running?');
    } finally {
      setTesting(false);
      e.target.value = '';
    }
  };

  const activeModel = models.find(m => m.status === 'active');
  const archivedModels = models.filter(m => m.status === 'archive');

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Model Management</h1>
          <p className="text-forest-500 text-sm mt-1">Upload, activate, and test ML models</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setTestOpen(true)} className="btn-ghost">
            <FlaskConical className="w-4 h-4" />
            Test Model
          </button>
          <button onClick={() => modelFileRef.current?.click()} className="btn-primary">
            <Upload className="w-4 h-4" />
            Upload Model
          </button>
          <input ref={modelFileRef} type="file" accept=".keras,.h5,.tflite,.pt" className="hidden" onChange={handleFileSelect} />
        </div>
      </div>

      {/* Active model card */}
      <div className="mb-8">
        <h2 className="text-forest-400 text-sm font-medium uppercase tracking-wider mb-3">Active Model</h2>
        {activeModel ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-dark p-6 border border-green-700/30 bg-green-900/5"
          >
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-800/40 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-forest-100">{activeModel.filename}</h3>
                  <p className="text-forest-500 text-sm mt-0.5">Version: {activeModel.version}</p>
                  <div className="flex flex-wrap gap-4 mt-3">
                    <div>
                      <p className="text-forest-600 text-xs">Accuracy</p>
                      <p className="text-forest-200 text-sm font-medium">
                        {activeModel.accuracy ? `${activeModel.accuracy}%` : 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-forest-600 text-xs">Plant Classes</p>
                      <p className="text-forest-200 text-sm font-medium">{activeModel.numClasses}</p>
                    </div>
                    <div>
                      <p className="text-forest-600 text-xs">File Size</p>
                      <p className="text-forest-200 text-sm font-medium">{formatBytes(activeModel.fileSize)}</p>
                    </div>
                    <div>
                      <p className="text-forest-600 text-xs">Activated</p>
                      <p className="text-forest-200 text-sm font-medium">
                        {new Date(activeModel.uploadedAt).toLocaleDateString('en-NG')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDeactivate(activeModel.id)}
                className="btn-ghost text-sm px-3 py-2"
              >
                <Archive className="w-4 h-4" />
                Deactivate
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="glass-card-dark p-8 text-center border border-yellow-800/30 bg-yellow-900/5">
            <AlertCircle className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
            <p className="text-forest-400">No active model. Upload and activate a model to enable predictions.</p>
          </div>
        )}
      </div>

      {/* Archived models */}
      {archivedModels.length > 0 && (
        <div>
          <h2 className="text-forest-400 text-sm font-medium uppercase tracking-wider mb-3">
            Archive ({archivedModels.length})
          </h2>
          <div className="space-y-3">
            {archivedModels.map((model, i) => (
              <motion.div
                key={model.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-card-dark p-5 flex items-center gap-4 flex-wrap"
              >
                <div className="w-10 h-10 rounded-xl bg-forest-800/60 flex items-center justify-center flex-shrink-0">
                  <Cpu className="w-5 h-5 text-forest-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-forest-200 font-medium text-sm truncate">{model.filename}</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-forest-600 text-xs">{model.version}</span>
                    {model.accuracy && <span className="text-forest-600 text-xs">{model.accuracy}% acc</span>}
                    <span className="text-forest-600 text-xs">{formatBytes(model.fileSize)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleActivate(model.id)}
                    disabled={activating === model.id}
                    className="btn-primary text-xs px-3 py-2"
                  >
                    {activating === model.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    Activate
                  </button>
                  <button
                    onClick={() => handleDelete(model.id, model.filename)}
                    className="p-2 glass-card rounded-lg text-red-500 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Upload modal */}
      <AnimatePresence>
        {uploadModalOpen && pendingFile && (
          <div className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-sm flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card-dark p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-forest-200">Model Details</h3>
                <button onClick={() => { setUploadModalOpen(false); setPendingFile(null); }} className="text-forest-500 hover:text-forest-300">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="glass-card p-3 rounded-xl mb-5 flex items-center gap-3">
                <Cpu className="w-5 h-5 text-forest-400" />
                <div>
                  <p className="text-forest-200 text-sm font-medium">{pendingFile.name}</p>
                  <p className="text-forest-600 text-xs">{formatBytes(pendingFile.size)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-forest-500 mb-1">Version Label *</label>
                  <input
                    type="text"
                    value={uploadForm.version}
                    onChange={e => setUploadForm(f => ({ ...f, version: e.target.value }))}
                    placeholder="e.g. v3.0"
                    className="glass-input w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-forest-500 mb-1">Accuracy (%) — optional</label>
                  <input
                    type="number"
                    min="0" max="100" step="0.01"
                    value={uploadForm.accuracy}
                    onChange={e => setUploadForm(f => ({ ...f, accuracy: e.target.value }))}
                    placeholder="e.g. 94.5"
                    className="glass-input w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-forest-500 mb-1">Number of Plant Classes</label>
                  <input
                    type="number"
                    value={uploadForm.numClasses}
                    onChange={e => setUploadForm(f => ({ ...f, numClasses: e.target.value }))}
                    className="glass-input w-full text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => { setUploadModalOpen(false); setPendingFile(null); }} className="btn-ghost flex-1 justify-center">
                  Cancel
                </button>
                <button onClick={handleUpload} disabled={uploading || !uploadForm.version} className="btn-primary flex-1 justify-center">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? 'Uploading...' : 'Upload Model'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Test model modal */}
      <AnimatePresence>
        {testOpen && (
          <div className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-sm flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card-dark p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-forest-200">Test Active Model</h3>
                <button onClick={() => { setTestOpen(false); setTestResult(null); }} className="text-forest-500 hover:text-forest-300">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-forest-400 text-sm mb-5">
                Upload a sample leaf image to verify the active model's performance before deploying.
              </p>

              <button
                onClick={() => testImageRef.current?.click()}
                disabled={testing}
                className="w-full border-2 border-dashed border-forest-700/50 rounded-xl p-8 flex flex-col items-center gap-3 hover:border-forest-500/60 transition-colors disabled:opacity-60"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-8 h-8 text-forest-400 animate-spin" />
                    <p className="text-forest-400 text-sm">Running prediction...</p>
                  </>
                ) : (
                  <>
                    <FlaskConical className="w-8 h-8 text-forest-500" />
                    <p className="text-forest-300 text-sm font-medium">Upload test image</p>
                    <p className="text-forest-600 text-xs">JPG, PNG, WEBP</p>
                  </>
                )}
              </button>
              <input ref={testImageRef} type="file" accept="image/*" className="hidden" onChange={handleTestImage} />

              {testResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 p-4 bg-forest-800/30 rounded-xl border border-forest-700/30"
                >
                  <p className="text-forest-500 text-xs mb-2">Prediction Result</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-forest-200 font-display font-bold text-lg">{testResult.predictedPlant}</p>
                      <p className="text-forest-500 text-xs mt-0.5">Top prediction</p>
                    </div>
                    <div className="text-right">
                      <p className="text-forest-300 text-xl font-bold">{testResult.confidencePercent}%</p>
                      <p className="text-forest-500 text-xs">confidence</p>
                    </div>
                  </div>
                  {testResult.allPredictions && testResult.allPredictions.length > 1 && (
                    <div className="mt-3 space-y-1">
                      <p className="text-forest-600 text-xs mb-2">All predictions:</p>
                      {testResult.allPredictions.slice(0, 5).map((p, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <span className="text-forest-400 text-xs">{p.plant}</span>
                          <span className="text-forest-500 text-xs">{(p.confidence * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
