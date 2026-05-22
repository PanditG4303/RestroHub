import { useState, useEffect } from 'react';
import { X, Loader2, CreditCard, FileText, DollarSign, Calendar, ToggleLeft, Layers, CheckCircle } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import api from "@services/common/api";

const PlanFormModal = ({ isOpen, onClose, editingPlan }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    billingCycle: 'MONTHLY',
    isActive: true,
  });
  const [allFeatures, setAllFeatures] = useState([]);
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [featuresLoading, setFeaturesLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchFeatures();
    }
  }, [isOpen]);

  useEffect(() => {
    if (editingPlan) {
      setFormData({
        name: editingPlan.name || '',
        description: editingPlan.description || '',
        price: editingPlan.price?.toString() || '',
        billingCycle: editingPlan.billingCycle || 'MONTHLY',
        isActive: editingPlan.isActive !== undefined ? editingPlan.isActive : true,
      });
      setSelectedFeatures((editingPlan.features || []).map((f) => ({
        featureId: f.featureId,
        featureValue: f.featureValue || 'true',
      })));
    } else {
      setFormData({
        name: '',
        description: '',
        price: '',
        billingCycle: 'MONTHLY',
        isActive: true,
      });
      setSelectedFeatures([]);
    }
    setError(null);
  }, [editingPlan, isOpen]);

  const fetchFeatures = async () => {
    try {
      setFeaturesLoading(true);
      const response = await api.get('/secure/api/v1/admin/subscriptions/features');
      setAllFeatures(response.data || []);
    } catch (err) {
      console.error('Failed to fetch features:', err);
    } finally {
      setFeaturesLoading(false);
    }
  };

  const toggleFeature = (featureId) => {
    setSelectedFeatures((prev) => {
      const exists = prev.find((f) => f.featureId === featureId);
      if (exists) {
        return prev.filter((f) => f.featureId !== featureId);
      }
      return [...prev, { featureId, featureValue: 'true' }];
    });
  };

  const updateFeatureValue = (featureId, value) => {
    setSelectedFeatures((prev) =>
      prev.map((f) => (f.featureId === featureId ? { ...f, featureValue: value } : f))
    );
  };

  const isFeatureSelected = (featureId) => selectedFeatures.some((f) => f.featureId === featureId);
  const getFeatureValue = (featureId) => selectedFeatures.find((f) => f.featureId === featureId)?.featureValue || 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        billingCycle: formData.billingCycle,
        isActive: formData.isActive,
        features: selectedFeatures,
      };

      if (editingPlan) {
        await api.put(`/secure/api/v1/admin/subscriptions/plans/${editingPlan.id}`, payload);
      } else {
        await api.post('/secure/api/v1/admin/subscriptions/plans', payload);
      }

      onClose();
    } catch (err) {
      console.error('Save failed:', err);
      const message = err.response?.data?.message || 'Failed to save plan';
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
        <Dialog.Panel className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 max-h-[92vh] overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <Dialog.Title className="text-xl font-bold text-white">
                {editingPlan ? 'Edit Plan' : 'Create New Plan'}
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
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Plan Details
                </h3>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CreditCard className="w-4 h-4 text-blue-500" />
                    Plan Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                    placeholder="e.g., Basic, Premium, Enterprise"
                    required
                    minLength={2}
                    maxLength={100}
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
                    placeholder="Brief description of this plan..."
                    rows={2}
                    maxLength={500}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      Price <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => updateField('price', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                      placeholder="e.g., 999"
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Calendar className="w-4 h-4 text-orange-500" />
                      Billing Cycle <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.billingCycle}
                      onChange={(e) => updateField('billingCycle', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800"
                    >
                      <option value="MONTHLY">Monthly</option>
                      <option value="YEARLY">Yearly</option>
                    </select>
                  </div>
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

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Feature Mapping
                </h3>

                {featuresLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                  </div>
                ) : allFeatures.length === 0 ? (
                  <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-700">
                    No features available. Create features first before mapping them to plans.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allFeatures.filter((f) => f.isActive !== false).map((feature) => {
                      const selected = isFeatureSelected(feature.id);
                      return (
                        <div
                          key={feature.id}
                          className={`rounded-xl border p-3 transition-all ${
                            selected ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleFeature(feature.id)}
                              className={`shrink-0 h-5 w-5 rounded border-2 flex items-center justify-center transition-all ${
                                selected ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'
                              }`}
                            >
                              {selected && <CheckCircle className="h-4 w-4 text-white" />}
                            </button>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800">{feature.displayName || feature.featureKey}</p>
                              {feature.description && (
                                <p className="text-xs text-gray-500 truncate">{feature.description}</p>
                              )}
                            </div>
                            {selected && (
                              <div className="shrink-0">
                                <input
                                  type="text"
                                  value={getFeatureValue(feature.id)}
                                  onChange={(e) => updateFeatureValue(feature.id, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-20 px-2 py-1.5 text-xs border border-gray-200 rounded-lg bg-white focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none text-gray-700"
                                  placeholder="value"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                {editingPlan ? `Editing plan #${editingPlan.id}` : 'Creating new plan'}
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
                  {editingPlan ? 'Update Plan' : 'Create Plan'}
                </button>
              </div>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default PlanFormModal;
