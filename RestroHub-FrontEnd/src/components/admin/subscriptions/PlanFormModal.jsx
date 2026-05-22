import { useState, useEffect } from 'react';
import { X, Loader2, Tag, DollarSign, CreditCard, FileText, Type, ChevronDown } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import api from "@services/common/api";

const PlanFormModal = ({ isOpen, onClose, editingPlan, allFeatures }) => {
  const [features, setFeatures] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    billingCycle: 'monthly',
    isActive: true,
    features: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (editingPlan) {
      setFormData({
        name: editingPlan.name || '',
        description: editingPlan.description || '',
        price: editingPlan.price?.toString() || '',
        billingCycle: editingPlan.billingCycle || 'monthly',
        isActive: editingPlan.isActive ?? true,
        features: (editingPlan.features || []).map((f) => ({
          featureId: f.featureId,
          featureValue: f.featureValue || '',
        })),
      });
    } else {
      setFormData({ name: '', description: '', price: '', billingCycle: 'monthly', isActive: true, features: [] });
    }
    setError(null);
    setFeatures(Array.isArray(allFeatures) ? allFeatures : []);
  }, [editingPlan, isOpen, allFeatures]);

  useEffect(() => { if (!isOpen) setIsDropdownOpen(false); }, [isOpen]);

  const isFeatureSelected = (featureId) => formData.features.some((f) => f.featureId === featureId);

  const handleFeatureToggle = (featureId) => {
    setFormData((prev) => {
      const exists = prev.features.find((f) => f.featureId === featureId);
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f.featureId !== featureId)
          : [...prev.features, { featureId, featureValue: '' }],
      };
    });
  };

  const updateFeatureValue = (featureId, value) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((f) => f.featureId === featureId ? { ...f, featureValue: value } : f),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: formData.price ? parseFloat(formData.price) : null,
        billingCycle: formData.billingCycle,
        isActive: formData.isActive,
        features: formData.features.map((f) => ({
          featureId: f.featureId,
          featureValue: f.featureValue,
        })),
      };
      if (editingPlan) {
        await api.put(`/secure/api/v1/admin/subscriptions/plans/${editingPlan.id}`, payload);
      } else {
        await api.post('/secure/api/v1/admin/subscriptions/plans', payload);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save plan');
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-gray-100 max-h-[92vh] overflow-hidden flex flex-col">
          <div className="bg-blue-600 px-6 py-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Tag className="w-5 h-5 text-white" />
              </div>
              <Dialog.Title className="text-xl font-bold text-white">
                {editingPlan ? 'Edit Plan' : 'Add Plan'}
              </Dialog.Title>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="px-6 py-6 space-y-5">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Type className="w-4 h-4 text-blue-500" />
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input type="text" value={formData.name} onChange={(e) => updateField('name', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                    placeholder="e.g. Basic, Pro, Enterprise" required />
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    Price <span className="text-red-400">*</span>
                  </label>
                  <input type="number" step="0.01" min="0" value={formData.price}
                    onChange={(e) => updateField('price', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400"
                    placeholder="e.g. 29.99" required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CreditCard className="w-4 h-4 text-orange-500" />
                    Billing Cycle
                  </label>
                  <div className="relative">
                    <select value={formData.billingCycle} onChange={(e) => updateField('billingCycle', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 appearance-none cursor-pointer">
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="one_time">One Time</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="flex items-end pb-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 w-full">
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Active</p>
                      <p className="text-xs text-gray-400 mt-0.5">Make this plan available</p>
                    </div>
                    <button type="button" role="switch" aria-checked={formData.isActive}
                      onClick={() => updateField('isActive', !formData.isActive)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${formData.isActive ? 'bg-green-500 focus-visible:ring-green-500' : 'bg-red-500 focus-visible:ring-red-500'}`}>
                      <span aria-hidden="true" className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-lg ring-0 transition-transform duration-300 ease-in-out ${formData.isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <FileText className="w-4 h-4 text-purple-500" />
                  Description
                </label>
                <textarea value={formData.description} onChange={(e) => updateField('description', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 placeholder:text-gray-400 resize-none"
                  rows={2} placeholder="Describe this plan..." maxLength={500} />
              </div>
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Tag className="w-4 h-4 text-indigo-500" />
                  Features
                  {formData.features.length > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">{formData.features.length}</span>
                  )}
                </label>
                {formData.features.length > 0 && (
                  <div className="space-y-2 p-3 bg-blue-50/50 border border-blue-100 rounded-xl">
                    {formData.features.map((fm) => {
                      const feat = features.find((f) => f.id === fm.featureId);
                      return (
                        <div key={fm.featureId} className="flex items-center gap-2">
                          <span className="text-sm text-blue-700 font-medium min-w-[140px]">{feat?.displayName || 'Unknown'}</span>
                          <input type="text" value={fm.featureValue}
                            onChange={(e) => updateFeatureValue(fm.featureId, e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-white border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                            placeholder="e.g. 10, unlimited, yes" />
                          <button type="button" onClick={() => handleFeatureToggle(fm.featureId)}
                            className="p-1 hover:bg-red-100 rounded-full transition-colors">
                            <X className="w-3.5 h-3.5 text-red-400" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {features.length === 0 ? (
                  <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-center">
                    <p className="text-sm text-gray-400 italic">No features available. Create one first.</p>
                  </div>
                ) : (
                  <div className="relative">
                    <button type="button" onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors text-left">
                      <span className="text-sm text-gray-500">
                        {formData.features.length === 0 ? 'Click to select features...' : `${formData.features.length} feature${formData.features.length === 1 ? '' : 's'} selected`}
                      </span>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isDropdownOpen && (
                      <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-56 overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">All Features</span>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => updateField('features', features.map((f) => ({ featureId: f.id, featureValue: '' })))}
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors">Select All</button>
                            <span className="text-gray-300">|</span>
                            <button type="button" onClick={() => updateField('features', [])}
                              className="text-xs text-gray-400 hover:text-red-500 font-medium transition-colors">Clear</button>
                          </div>
                        </div>
                        {features.map((feat) => {
                          const selected = isFeatureSelected(feat.id);
                          return (
                            <button key={feat.id} type="button" onClick={() => handleFeatureToggle(feat.id)}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-b border-gray-50 last:border-0 ${selected ? 'bg-blue-50 hover:bg-blue-100' : 'hover:bg-gray-50'}`}>
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${selected ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'}`}>
                                {selected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                              </div>
                              <span className={`text-sm truncate ${selected ? 'text-blue-700 font-semibold' : 'text-gray-700'}`}>{feat.displayName}</span>
                              {selected && <span className="text-xs text-blue-500 font-medium shrink-0">Selected</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button type="button" onClick={onClose} disabled={submitting}
                className="px-5 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-600 disabled:opacity-50">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingPlan ? 'Update Plan' : 'Add Plan'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default PlanFormModal;
