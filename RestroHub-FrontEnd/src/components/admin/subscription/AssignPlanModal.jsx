import { useState, useEffect } from 'react';
import { X, Loader2, Building2, CreditCard, RefreshCw, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import api from "@services/common/api";

const AssignPlanModal = ({ isOpen, onClose }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [subLoading, setSubLoading] = useState(false);
  const [formData, setFormData] = useState({
    restaurantId: '',
    planId: '',
    isAutoRenew: true,
    durationInMonths: 12,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    setFormData({
      restaurantId: '',
      planId: '',
      isAutoRenew: true,
      durationInMonths: 12,
    });
    setCurrentSubscription(null);
    setError(null);
  }, [isOpen]);

  useEffect(() => {
    if (formData.restaurantId) {
      fetchSubscription(formData.restaurantId);
    } else {
      setCurrentSubscription(null);
    }
  }, [formData.restaurantId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [restaurantsRes, plansRes] = await Promise.all([
        api.get('/secure/api/v1/restaurants'),
        api.get('/secure/api/v1/admin/subscriptions/plans'),
      ]);
      setRestaurants(restaurantsRes.data || []);
      setPlans(plansRes.data || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscription = async (restId) => {
    try {
      setSubLoading(true);
      const res = await api.get(`/secure/api/v1/restaurant/${restId}/subscription`);
      setCurrentSubscription(res.data || null);
    } catch (err) {
      setCurrentSubscription(null);
    } finally {
      setSubLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.restaurantId || !formData.planId) {
      setError('Please select both a restaurant and a plan');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        planId: parseInt(formData.planId),
        isAutoRenew: formData.isAutoRenew,
        durationInMonths: parseInt(formData.durationInMonths),
      };

      await api.post(`/secure/api/v1/admin/subscriptions/restaurants/${formData.restaurantId}/assign`, payload);

      onClose();
    } catch (err) {
      console.error('Assignment failed:', err);
      const message = err.response?.data?.message || 'Failed to assign plan';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 max-h-[92vh] overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <Dialog.Title className="text-xl font-bold text-white">
                Assign Plan to Restaurant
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

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Building2 className="w-4 h-4 text-blue-500" />
                      Restaurant <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.restaurantId}
                      onChange={(e) => updateField('restaurantId', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800"
                      required
                    >
                      <option value="">Select a restaurant...</option>
                      {restaurants.map((r) => (
                        <option key={r.restId} value={r.restId}>{r.name}</option>
                      ))}
                    </select>
                    {restaurants.length === 0 && !loading && (
                      <p className="text-xs text-yellow-600 mt-1">No restaurants available</p>
                    )}
                  </div>

                  {subLoading && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading current subscription...
                    </div>
                  )}

                  {currentSubscription && !subLoading && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                      <h4 className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">Current Subscription</h4>
                      <div className="space-y-1.5">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Plan:</span> {currentSubscription.plan?.name || 'N/A'}
                        </p>
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Status:</span>{' '}
                          <span className={`inline-flex items-center gap-1 ${
                            currentSubscription.status === 'ACTIVE' ? 'text-green-600' : 'text-red-500'
                          }`}>
                            {currentSubscription.status === 'ACTIVE' ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            {currentSubscription.status}
                          </span>
                        </p>
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Period:</span>{' '}
                          {formatDate(currentSubscription.startDate)} — {formatDate(currentSubscription.endDate)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <CreditCard className="w-4 h-4 text-blue-500" />
                      Subscription Plan <span className="text-red-400">*</span>
                    </label>
                    <select
                      value={formData.planId}
                      onChange={(e) => updateField('planId', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800"
                      required
                    >
                      <option value="">Select a plan...</option>
                      {plans.filter((p) => p.isActive).map((p) => (
                        <option key={p.id} value={p.id}>{p.name} - ₹{p.price?.toFixed(2)}/{p.billingCycle?.toLowerCase()}</option>
                      ))}
                    </select>
                    {plans.length === 0 && !loading && (
                      <p className="text-xs text-yellow-600 mt-1">No active plans available. Create a plan first.</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <Calendar className="w-4 h-4 text-purple-500" />
                        Duration (months) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.durationInMonths}
                        onChange={(e) => updateField('durationInMonths', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white outline-none transition-all text-gray-800"
                        min="1"
                        max="120"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <RefreshCw className="w-4 h-4 text-blue-500" />
                        Auto Renew
                      </label>
                      <div className="flex items-center gap-3 pt-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={formData.isAutoRenew}
                          onClick={() => updateField('isAutoRenew', !formData.isAutoRenew)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                            formData.isAutoRenew ? 'bg-blue-500' : 'bg-gray-200'
                          }`}
                        >
                          <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                            formData.isAutoRenew ? 'translate-x-5' : 'translate-x-0'
                          }`} />
                        </button>
                        <span className="text-sm text-gray-600">{formData.isAutoRenew ? 'Enabled' : 'Disabled'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                Assigning plan to restaurant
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
                  disabled={submitting || loading}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold disabled:opacity-50 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Assign Plan
                </button>
              </div>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default AssignPlanModal;
