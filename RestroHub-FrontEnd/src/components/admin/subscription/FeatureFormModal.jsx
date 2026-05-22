import { useState, useEffect } from 'react';
import { X, Loader2, Puzzle, FileText, Tag, ToggleLeft } from 'lucide-react';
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
        isActive: editingFeature.isActive !== undefined ? editingFeature.isActive : true,
      });
    } else {
      setFormData({
        featureKey: '',
        displayName: '',
        description: '',
        isActive: true,
      });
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
      console.error('Save failed:', err);
      const message = err.response?.data?.message || 'Failed to save feature';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 max-h-[92vh] overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Puzzle className="w-5 h-5 text-white" />
              </div>
              <Dialog.Title className="text-xl font-bold text-white">
                {editingFeature ? 'Edit Feature' : 'Create New Feature'}
              </Dialog.Title>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="px-6 py-6 space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Tag className="w-4 h-4 text-blue-500" />
                    Feature Key <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.featureKey}
                    onChange={(e) => updateField('featureKey', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                    placeholder="e.g., MENU_CUSTOMIZATION, ANALYTICS"
                    required
                    minLength={2}
                    maxLength={100}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <FileText className="w-4 h-4 text-purple-500" />
                    Display Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => updateField('displayName', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                    placeholder="e.g., Menu Customization"
                    required
                    maxLength={200}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <FileText className="w-4 h-4 text-gray-500" />
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400 resize-none"
                    placeholder="Brief description of this feature..."
                    rows={2}
                    maxLength={500}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <ToggleLeft className="w-4 h-4 text-blue-500" />
                    Status
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={formData.isActive}
                      onClick={() => updateField('isActive', !formData.isActive)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                        formData.isActive ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                        formData.isActive ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                    <span className="text-sm text-gray-600">{formData.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                {editingFeature ? `Editing feature #${editingFeature.id}` : 'Creating new feature'}
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-5 py-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors font-medium text-gray-600 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold disabled:opacity-50 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingFeature ? 'Update Feature' : 'Create Feature'}
                </button>
              </div>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default FeatureFormModal;
