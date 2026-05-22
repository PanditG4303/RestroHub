import { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Tag, Key, AlertCircle, RefreshCw,
  DollarSign, CreditCard, Building2, X, Loader2, ChevronDown
} from 'lucide-react';
import { Dialog } from '@headlessui/react';
import api from "@services/common/api";
import AdminSkeleton from '../AdminSkeleton';
import PlanFormModal from './PlanFormModal';
import FeatureFormModal from './FeatureFormModal';

const Subscriptions = () => {
  const [activeTab, setActiveTab] = useState('plans');

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState(null);
  const [features, setFeatures] = useState([]);
  const [featuresLoading, setFeaturesLoading] = useState(true);
  const [featuresError, setFeaturesError] = useState(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [assignPlan, setAssignPlan] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [assignRestId, setAssignRestId] = useState('');
  const [assignDuration, setAssignDuration] = useState('12');
  const [assignAutoRenew, setAssignAutoRenew] = useState(true);
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  useEffect(() => { fetchPlans(); fetchFeatures(); }, []);

  const fetchPlans = async () => {
    setPlansLoading(true);
    setPlansError(null);
    try {
      const res = await api.get('/secure/api/v1/admin/subscriptions/plans');
      setPlans(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setPlansError('Failed to load plans');
      setPlans([]);
    } finally { setPlansLoading(false); }
  };

  const fetchFeatures = async () => {
    setFeaturesLoading(true);
    setFeaturesError(null);
    try {
      const res = await api.get('/secure/api/v1/admin/subscriptions/features');
      setFeatures(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setFeaturesError('Failed to load features');
      setFeatures([]);
    } finally { setFeaturesLoading(false); }
  };

  const openAddPlan = () => { setEditingPlan(null); setIsPlanModalOpen(true); };
  const openEditPlan = (plan) => { setEditingPlan(plan); setIsPlanModalOpen(true); };
  const closePlanModal = () => { setIsPlanModalOpen(false); setEditingPlan(null); fetchPlans(); };

  const openAddFeature = () => { setEditingFeature(null); setIsFeatureModalOpen(true); };
  const openEditFeature = (feature) => { setEditingFeature(feature); setIsFeatureModalOpen(true); };
  const closeFeatureModal = () => { setIsFeatureModalOpen(false); setEditingFeature(null); fetchFeatures(); };

  const handleDeletePlan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) return;
    try {
      await api.delete(`/secure/api/v1/admin/subscriptions/plans/${id}`);
      fetchPlans();
    } catch (err) {
      alert('Failed to delete plan');
    }
  };

  const handleDeleteFeature = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feature?')) return;
    try {
      await api.delete(`/secure/api/v1/admin/subscriptions/features/${id}`);
      fetchFeatures();
    } catch (err) {
      alert('Failed to delete feature');
    }
  };

  const openAssignDialog = async (plan) => {
    setAssignPlan(plan);
    setAssignRestId('');
    setAssignDuration('12');
    setAssignAutoRenew(true);
    try {
      const res = await api.get('/secure/api/v1/restaurants');
      setRestaurants(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setRestaurants([]);
      alert('Failed to load restaurants');
    }
  };

  const handleAssign = async () => {
    if (!assignRestId) { alert('Please select a restaurant'); return; }
    setAssignSubmitting(true);
    try {
      await api.post(`/secure/api/v1/admin/subscriptions/restaurants/${assignRestId}/assign`, {
        planId: assignPlan.id,
        durationInMonths: parseInt(assignDuration, 10),
        isAutoRenew: assignAutoRenew,
      });
      setAssignPlan(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign plan');
    } finally { setAssignSubmitting(false); }
  };

  const tabs = [
    { id: 'plans', label: 'Plans' },
    { id: 'features', label: 'Features' },
  ];

  const PlanCard = ({ plan }) => (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
              <Tag className="h-5 w-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-gray-900 sm:text-base">{plan.name}</h4>
              {plan.description && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{plan.description}</p>
              )}
              <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${plan.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${plan.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                {plan.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => openEditPlan(plan)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
              <Edit2 className="h-4 w-4" />
            </button>
            <button onClick={() => handleDeletePlan(plan.id)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-3">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-green-500 shrink-0" />
          <span className="text-sm font-semibold text-gray-900">${plan.price?.toFixed(2) || '0.00'}</span>
          <span className="text-xs text-gray-400">/ {plan.billingCycle}</span>
        </div>
        {plan.features && plan.features.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {plan.features.map((fm) => (
              <span key={fm.id || fm.featureId}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full">
                {fm.featureKey || fm.featureName}
                {fm.featureValue && <span className="font-semibold">: {fm.featureValue}</span>}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-gray-100 px-4 py-3 sm:px-6 sm:py-4">
        <button onClick={() => openAssignDialog(plan)}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors">
          <Building2 className="h-4 w-4" />
          Assign to Restaurant
        </button>
      </div>
    </div>
  );

  const FeatureCard = ({ feature }) => (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50">
              <Key className="h-5 w-5 text-purple-600" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 sm:text-base">{feature.displayName}</h4>
              <p className="text-xs text-gray-500 mt-0.5 font-mono">{feature.featureKey}</p>
              {feature.description && (
                <p className="text-xs text-gray-400 mt-0.5">{feature.description}</p>
              )}
              <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${feature.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${feature.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                {feature.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => openEditFeature(feature)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
              <Edit2 className="h-4 w-4" />
            </button>
            <button onClick={() => handleDeleteFeature(feature.id)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-blue-600 hidden sm:block" />
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Subscriptions</h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">Manage plans, features, and restaurant assignments</p>
        </div>
      </div>


      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5 inline-flex gap-1">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'plans' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={openAddPlan}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Add Plan
            </button>
          </div>
          {plansLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => <AdminSkeleton key={i} variant="branch" />)}
            </div>
          ) : plansError && plans.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-300" />
              <p className="text-sm font-medium text-red-600 sm:text-base">{plansError}</p>
              <button onClick={fetchPlans}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : plans.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
              <Tag className="mx-auto mb-4 h-12 w-12 text-blue-200" />
              <p className="font-medium text-gray-700">No plans yet</p>
              <p className="mt-1 text-sm text-gray-500">Create your first subscription plan</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'features' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={openAddFeature}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Add Feature
            </button>
          </div>
          {featuresLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => <AdminSkeleton key={i} variant="branch" />)}
            </div>
          ) : featuresError && features.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-300" />
              <p className="text-sm font-medium text-red-600 sm:text-base">{featuresError}</p>
              <button onClick={fetchFeatures}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : features.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
              <Key className="mx-auto mb-4 h-12 w-12 text-purple-200" />
              <p className="font-medium text-gray-700">No features yet</p>
              <p className="mt-1 text-sm text-gray-500">Create your first feature</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {features.map((feature) => <FeatureCard key={feature.id} feature={feature} />)}
            </div>
          )}
        </div>
      )}

      <PlanFormModal
        isOpen={isPlanModalOpen}
        onClose={closePlanModal}
        editingPlan={editingPlan}
        allFeatures={features}
      />

      <FeatureFormModal
        isOpen={isFeatureModalOpen}
        onClose={closeFeatureModal}
        editingFeature={editingFeature}
      />


      <Dialog open={!!assignPlan} onClose={() => setAssignPlan(null)} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-blue-600 px-6 py-5 flex items-center justify-between">
              <Dialog.Title className="text-xl font-bold text-white">Assign Plan</Dialog.Title>
              <button onClick={() => setAssignPlan(null)}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
            <div className="px-6 py-6 space-y-5">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-sm font-semibold text-blue-700">{assignPlan?.name}</p>
                <p className="text-xs text-blue-500">${assignPlan?.price?.toFixed(2)} / {assignPlan?.billingCycle}</p>
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Building2 className="w-4 h-4 text-blue-500" />
                  Restaurant <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <select value={assignRestId} onChange={(e) => setAssignRestId(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800 appearance-none cursor-pointer">
                    <option value="">Select a restaurant...</option>
                    {restaurants.map((r) => (
                      <option key={r.restId} value={r.restId}>{r.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <CreditCard className="w-4 h-4 text-orange-500" />
                  Duration (months)
                </label>
                <input type="number" min="1" max="120" value={assignDuration}
                  onChange={(e) => setAssignDuration(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800" />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Auto Renew</p>
                  <p className="text-xs text-gray-400 mt-0.5">Automatically renew at end of period</p>
                </div>
                <button type="button" role="switch" aria-checked={assignAutoRenew}
                  onClick={() => setAssignAutoRenew(!assignAutoRenew)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${assignAutoRenew ? 'bg-green-500 focus-visible:ring-green-500' : 'bg-red-500 focus-visible:ring-red-500'}`}>
                  <span aria-hidden="true" className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-lg ring-0 transition-transform duration-300 ease-in-out ${assignAutoRenew ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setAssignPlan(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-600">
                  Cancel
                </button>
                <button onClick={handleAssign} disabled={assignSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50">
                  {assignSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Assign Plan
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
};

export default Subscriptions;
