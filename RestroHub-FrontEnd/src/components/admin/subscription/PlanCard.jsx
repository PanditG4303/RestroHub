import { useState, useRef, useEffect } from 'react';
import {
  CreditCard, Edit2, Trash2, MoreVertical, CheckCircle, XCircle,
  Calendar, DollarSign, ToggleLeft, Layers
} from 'lucide-react';

const PlanCard = ({ plan, onEdit, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const featureCount = plan.features?.length || 0;

  return (
    <div className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
      plan.isActive ? 'border-gray-200 hover:border-blue-200 hover:shadow-lg' : 'border-gray-200 opacity-60'
    }`}>
      <div className="border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${
              plan.isActive ? 'bg-blue-50' : 'bg-gray-100'
            }`}>
              <CreditCard className={`h-5 w-5 sm:h-6 sm:w-6 ${plan.isActive ? 'text-blue-600' : 'text-gray-400'}`} />
            </div>
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                {plan.name}
              </h4>
              {plan.description && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{plan.description}</p>
              )}
              <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
                plan.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
              }`}>
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${plan.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                {plan.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-30 mt-1 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                <button
                  onClick={() => { onEdit?.(plan); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Edit2 className="h-4 w-4 text-gray-400" />
                  Edit Plan
                </button>
                <div className="border-t border-gray-100" />
                <button
                  onClick={() => { onDelete?.(plan.id); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Plan
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6 sm:py-5">
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <DollarSign className="mt-0.5 h-4 w-4 text-green-500 shrink-0" />
            <span className="text-sm font-semibold text-gray-900">
              ₹{plan.price?.toFixed(2)}
              <span className="font-normal text-gray-500"> / {plan.billingCycle?.toLowerCase()}</span>
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-purple-500 shrink-0" />
            <span className="text-sm text-gray-700">{plan.billingCycle}</span>
          </li>
          <li className="flex items-start gap-3">
            <ToggleLeft className="mt-0.5 h-4 w-4 text-blue-500 shrink-0" />
            <span className="text-sm text-gray-700">{plan.isActive ? 'Active' : 'Inactive'}</span>
          </li>
          {featureCount > 0 && (
            <li className="flex items-start gap-3">
              <Layers className="mt-0.5 h-4 w-4 text-indigo-500 shrink-0" />
              <div>
                <span className="text-sm font-medium text-gray-700">{featureCount} feature{featureCount > 1 ? 's' : ''}</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {plan.features.map((f) => (
                    <span key={f.id} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {f.featureKey}
                      {f.featureValue === 'true' || f.featureValue === 'false'
                        ? (f.featureValue === 'true' ? <CheckCircle className="h-3 w-3 text-green-500" /> : <XCircle className="h-3 w-3 text-red-400" />)
                        : <span className="text-blue-400">: {f.featureValue}</span>
                      }
                    </span>
                  ))}
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>

      <div className="border-t border-gray-100 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit?.(plan)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 px-4 py-2.5 text-sm font-medium text-blue-700 hover:from-blue-100 hover:to-indigo-100 transition-all"
          >
            <Edit2 className="h-4 w-4" />
            Edit Plan
          </button>
          <button
            onClick={() => { onDelete?.(plan.id); }}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlanCard;
