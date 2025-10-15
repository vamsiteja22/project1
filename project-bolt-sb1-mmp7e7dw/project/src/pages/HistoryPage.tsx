import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Calculation } from '../lib/database.types';
import { Trash2, AlertCircle } from 'lucide-react';

export function HistoryPage() {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    loadCalculations();
  }, []);

  const loadCalculations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('calculations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCalculations(data || []);
    } catch (error) {
      console.error('Error loading calculations:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCalculation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('calculations')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id);

      if (error) throw error;

      setCalculations(calculations.filter((calc) => calc.id !== id));
    } catch (error) {
      console.error('Error deleting calculation:', error);
    }
  };

  const clearAllHistory = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('calculations')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      setCalculations([]);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Calculation History</h1>
          <p className="text-slate-600">All your past calculations</p>
        </div>
        {calculations.length > 0 && (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
          >
            <Trash2 className="w-5 h-5" />
            Clear All
          </button>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-2 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Clear All History?</h3>
            </div>
            <p className="text-slate-600 mb-6">
              This will permanently delete all your calculation history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 py-3 rounded-lg font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={clearAllHistory}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {calculations.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No calculations yet</h3>
            <p className="text-slate-500">Start using the calculator to see your history here</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {calculations.map((calc) => (
              <div
                key={calc.id}
                className="flex items-center justify-between p-6 hover:bg-slate-50 transition group"
              >
                <div className="flex items-center gap-6">
                  <div className="bg-slate-100 group-hover:bg-slate-200 p-3 rounded-lg text-xl font-mono font-bold text-slate-700 transition">
                    {calc.operation}
                  </div>
                  <div>
                    <div className="font-mono text-lg text-slate-800 mb-1">
                      {calc.expression} = {calc.result}
                    </div>
                    <div className="text-sm text-slate-500">
                      {new Date(calc.created_at).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => deleteCalculation(calc.id)}
                  className="text-slate-400 hover:text-red-600 transition opacity-0 group-hover:opacity-100"
                  title="Delete calculation"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {calculations.length > 0 && (
        <div className="mt-6 text-center text-slate-600">
          Showing {calculations.length} calculation{calculations.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
