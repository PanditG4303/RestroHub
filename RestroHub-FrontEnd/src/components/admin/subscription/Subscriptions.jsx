import { useState, useRef, useEffect } from 'react';
import {
  Puzzle, RefreshCw, AlertCircle, Plus, Edit2, Trash2, Building2,
  CheckCircle, XCircle
} from 'lucide-react';
import api from '@services/common/api';
import SubscriptionHeader from './SubscriptionHeader';
import PlansGrid from './PlansGrid';
import PlanFormModal from './PlanFormModal';
import FeatureFormModal from './FeatureFormModal';
import AssignPlanModal from './AssignPlanModal';
import AdminSkeleton from '../AdminSkeleton';

const Subscriptions = () => {
  const [totalPlans, setTotalPlans] = useState(0);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [featureModalOpen, setFeatureModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [editingFeature, setEditingFeature] = useState(null);

  // Features state
  const [features, setFeatures] = useState([]);
  const [featuresLoading, setFeaturesLoading] = useState(true);
  const [featuresError, setFeaturesError] = useState(null);

  const gridRef = useRef(null);

  const fetchFeatures = async () => {
    try {
      setFeaturesLoading(true);
      setFeaturesError(null);
      const response = await api.get('/secure/api/v1/admin/subscriptions/features');
      setFeatures(response.data || []);
    } catch (err) {
      console.error('Failed to fetch features:', err);
      setFeaturesError('Failed to load features');
      setFeatures([]);
    } finally {
      setFeaturesLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  const openAddPlan = () => {
    setEditingPlan(null);
    setPlanModalOpen(true);
  };

  const openEditPlan = (plan) => {
    setEditingPlan(plan);
    setPlanModalOpen(true);
  };

  const closePlanModal = () => {
    setPlanModalOpen(false);
    setEditingPlan(null);
    gridRef.current?.refreshPlans();
    fetchFeatures();
  };

  const openAddFeature = () => {
    setEditingFeature(null);
    setFeatureModalOpen(true);
  };

  const openEditFeature = (feature) => {
    setEditingFeature(feature);
    setFeatureModalOpen(true);
  };

  const closeFeatureModal = () => {
    setFeatureModalOpen(false);
    setEditingFeature(null);
    fetchFeatures();
    gridRef.current?.refreshPlans();
  };

  const handleDeleteFeature = async (featureId) => {
    if (!window.confirm('Are you sure you want to delete this feature?')) return;
    try {
      await api.delete(`/secure/api/v1/admin/subscriptions/features/${featureId}`);
      setFeatures((prev) => prev.filter((f) => f.id !== featureId));
      gridRef.current?.refreshPlans();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete feature');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <SubscriptionHeader
        onAddPlan={openAddPlan}
        onAddFeature={openAddFeature}
        planCount={totalPlans}
      />

      {/* Subscription Plans Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Subscription Plans</h3>
        </div>
        <PlansGrid
          ref={gridRef}
          onEdit={openEditPlan}
          onCountChange={setTotalPlans}
        />
      </div>

      {/* Features Section */}
      <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Features</h3>
            {features.length > 0 && (
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                {features.length}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchFeatures}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={openAddFeature}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Feature
            </button>
          </div>
        </div>

        {featuresLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => <AdminSkeleton key={i} variant="category" />)}
          </div>
        ) : featuresError ? (
          <div className="px-6 py-12 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-300" />
            <p className="text-sm font-medium text-red-600">{featuresError}</p>
            <button onClick={fetchFeatures} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-700 hover:to-indigo-700 transition-all">
              <RefreshCw className="h-4 w-4" /> Try Again
            </button>
          </div>
        ) : features.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Puzzle className="mx-auto mb-4 h-12 w-12 text-purple-200" />
            <p className="font-medium text-gray-700">No features yet</p>
            <p className="mt-1 text-sm text-gray-500">Create features to map them to subscription plans</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {features.map((feature) => (
              <div key={feature.id} className="flex items-center gap-3 px-4 py-3 sm:px-6 hover:bg-gray-50 transition-colors">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  feature.isActive ? 'bg-purple-50' : 'bg-gray-100'
                }`}>
                  <Puzzle className={`h-4 w-4 ${feature.isActive ? 'text-purple-600' : 'text-gray-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{feature.displayName || feature.featureKey}</p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{feature.featureKey}</code>
                    {feature.isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <CheckCircle className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-red-500">
                        <XCircle className="h-3 w-3" /> Inactive
                      </span>
                    )}
                  </div>
                </div>
                {feature.description && (
                  <p className="hidden sm:block text-xs text-gray-500 max-w-xs truncate">{feature.description}</p>
                )}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditFeature(feature)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteFeature(feature.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assign Plan Section */}
      <div className="flex justify-end">
        <button
          onClick={() => setAssignModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl hover:shadow-blue-600/30 transition-all"
        >
          <Building2 className="h-4 w-4" />
          Assign Plan to Restaurant
        </button>
      </div>

      {/* Modals */}
      <PlanFormModal
        isOpen={planModalOpen}
        onClose={closePlanModal}
        editingPlan={editingPlan}
      />
      <FeatureFormModal
        isOpen={featureModalOpen}
        onClose={closeFeatureModal}
        editingFeature={editingFeature}
      />
      <AssignPlanModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
      />
    </div>
  );
};

export default Subscriptions;
