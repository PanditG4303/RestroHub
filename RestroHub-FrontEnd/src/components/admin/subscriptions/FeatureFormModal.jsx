import { useState, useEffect } from 'react';
import { X, Loader2, Key, Type, FileText } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import api from "@services/common/api";

const FeatureFormModal = ({ isOpen, onClose, editingFeature }) => {
  const [formData, setFormData] = useState({
    featureKey: '',
    displayName: '',
    description: '',
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (editingFeature) {
      setFormData({
        featureKey: editingFeature.featureKey || '',
        displayName: editingFeature.displayName || '',
        description: editingFeature.description || '',
        isActive: editingFeature.isActive ?? true,
      });
    } else {
      setFormData({ featureKey: '', displayName: '', description: '', isActive: true });
    }
    setError(null);
  }, [editingFeature, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        featureKey: formData.featureKey,
        displayName: formData.displayName,
        description: formData.description,
        isActive: formData.isActive,
      };
      if (editingFeature) {
        await api.put(`/secure/api/v1/admin/subscriptions/features/${editingFeature.id}`, payload);
      } else {
        await api.post('/secure/api/v1/admin/subscriptions/features', payload);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save feature');
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-blue-600 px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Key className="w-5 h-5 text-white" />
              </div>
              <Dialog.Title className="text-xl font-bold text-white">
                {editingFeature ? 'Edit Feature' : 'Add Feature'}
              </Dialog.Title>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>
            )}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Key className="w-4 h-4 text-blue-500" />
                Feature Key <span className="text-red-400">*</span>
              </label>
              <input
                type="text" value={formData.featureKey}
                onChange={(e) => updateField('featureKey', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                placeholder="e.g. max_branches, custom_domain" required
              />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Type className="w-4 h-4 text-green-500" />
                Display Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text" value={formData.displayName}
                onChange={(e) => updateField('displayName', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                placeholder="e.g. Max Branches, Custom Domain" required
              />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <FileText className="w-4 h-4 text-purple-500" />
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400 resize-none"
                rows={2} placeholder="Describe this feature..." maxLength={255}
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div>
                <p className="text-sm font-semibold text-gray-700">Active</p>
                <p className="text-xs text-gray-400 mt-0.5">Enable this feature</p>
              </div>
              <button
                type="button" role="switch" aria-checked={formData.isActive}
                onClick={() => updateField('isActive', !formData.isActive)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${formData.isActive ? 'bg-green-500 focus-visible:ring-green-500' : 'bg-red-500 focus-visible:ring-red-500'}`}
              >
                <span aria-hidden="true" className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-lg ring-0 transition-transform duration-300 ease-in-out ${formData.isActive ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-600">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingFeature ? 'Update Feature' : 'Add Feature'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default FeatureFormModal;
