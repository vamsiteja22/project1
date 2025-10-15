import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Calculation } from '../lib/database.types';
import { TrendingUp, Calculator, Clock, Filter } from 'lucide-react';

interface Stats {
  total: number;
  byOperation: Record<string, number>;
  recentCalculations: Calculation[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    total: 0,
    byOperation: {},
    recentCalculations: [],
  });
  const [loading, setLoading] = useState(true);
  const [filterOperation, setFilterOperation] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('all');

  useEffect(() => {
    loadStats();
  }, [filterOperation, filterDate]);

  const loadStats = async () => {
    if (!user) return;

    try {
      setLoading(true);

      let query = supabase
        .from('calculations')
        .select('*')
        .eq('user_id', user.id);

      if (filterOperation !== 'all') {
        query = query.eq('operation', filterOperation);
      }

      if (filterDate !== 'all') {
        const now = new Date();
        let startDate = new Date();

        if (filterDate === 'today') {
          startDate.setHours(0, 0, 0, 0);
        } else if (filterDate === 'week') {
          startDate.setDate(now.getDate() - 7);
        } else if (filterDate === 'month') {
          startDate.setMonth(now.getMonth() - 1);
        }

        query = query.gte('created_at', startDate.toISOString());
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      const byOperation: Record<string, number> = {};
      data?.forEach((calc) => {
        byOperation[calc.operation] = (byOperation[calc.operation] || 0) + 1;
      });

      setStats({
        total: data?.length || 0,
        byOperation,
        recentCalculations: data?.slice(0, 10) || [],
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const operationSymbols: Record<string, string> = {
    '+': 'Addition',
    '-': 'Subtraction',
    '*': 'Multiplication',
    '/': 'Division',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Dashboard</h1>
        <p className="text-slate-600">Overview of your calculation activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Calculator className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-800 mb-1">{stats.total}</div>
          <div className="text-sm text-slate-600">Total Calculations</div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-800 mb-1">
            {Object.keys(stats.byOperation).length}
          </div>
          <div className="text-sm text-slate-600">Operation Types Used</div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-800 mb-1">
            {stats.recentCalculations.length > 0
              ? new Date(stats.recentCalculations[0].created_at).toLocaleDateString()
              : 'N/A'}
          </div>
          <div className="text-sm text-slate-600">Last Activity</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-5 h-5 text-slate-600" />
          <h2 className="text-xl font-bold text-slate-800">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Operation Type
            </label>
            <select
              value={filterOperation}
              onChange={(e) => setFilterOperation(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Operations</option>
              <option value="+">Addition (+)</option>
              <option value="-">Subtraction (-)</option>
              <option value="*">Multiplication (*)</option>
              <option value="/">Division (/)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Date Range
            </label>
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Operations Breakdown</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(stats.byOperation).map(([op, count]) => (
            <div key={op} className="bg-slate-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-slate-800 mb-1">{count}</div>
              <div className="text-sm text-slate-600">{operationSymbols[op]}</div>
              <div className="text-xl text-slate-400 mt-2">{op}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mt-8">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Recent Calculations</h2>
        <div className="space-y-3">
          {stats.recentCalculations.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No calculations yet</p>
          ) : (
            stats.recentCalculations.map((calc) => (
              <div
                key={calc.id}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-white p-2 rounded-lg text-lg font-mono">
                    {calc.operation}
                  </div>
                  <div>
                    <div className="font-mono text-slate-800">{calc.expression}</div>
                    <div className="text-sm text-slate-500">
                      {new Date(calc.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-xl font-bold text-slate-800 font-mono">
                  = {calc.result}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
