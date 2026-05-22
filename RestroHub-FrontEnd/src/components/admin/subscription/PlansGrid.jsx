import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { RefreshCw, AlertCircle, CreditCard } from 'lucide-react';
import api from '@services/common/api';
import PlanCard from './PlanCard';
import AdminSkeleton from '../AdminSkeleton';

const PlansGrid = forwardRef(({ onEdit, onCountChange }, ref) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  useImperativeHandle(ref, () => ({
    refreshPlans: fetchPlans,
  }));

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/secure/api/v1/admin/subscriptions/plans');
      const planList = response.data || [];
      setPlans(planList);
      onCountChange?.(planList.length);
    } catch (err) {
      console.error('Failed to fetch plans:', err);
      setError('Failed to load subscription plans');
      setPlans([]);
      onCountChange?.(0);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this plan? This action cannot be undone.')) return;
    try {
      await api.delete(`/secure/api/v1/admin/subscriptions/plans/${planId}`);
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      onCountChange?.((prev) => prev - 1);
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete plan');
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((i) => <AdminSkeleton key={i} variant="branch" />)}
      </div>
    );
  }

  if (error && plans.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-300 sm:h-16 sm:w-16" />
        <p className="text-sm font-medium text-red-600 sm:text-base">{error}</p>
        <button
          onClick={fetchPlans}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-700 hover:to-indigo-700 transition-all"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:py-16">
        <CreditCard className="mx-auto mb-4 h-12 w-12 text-blue-200 sm:h-16 sm:w-16" />
        <p className="font-medium text-gray-700">No subscription plans yet</p>
        <p className="mt-1 text-sm text-gray-500">Create your first subscription plan to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} onEdit={onEdit} onDelete={handleDelete} />
      ))}
    </div>
  );
});

PlansGrid.displayName = 'PlansGrid';

export default PlansGrid;
