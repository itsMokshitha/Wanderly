import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Plus, Trash2, TrendingDown, TrendingUp, PieChart, DollarSign, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

interface Budget {
  id: string;
  trip_name: string;
  total_budget: number;
  currency: string;
}

interface Expense {
  id: string;
  budget_id: string;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
}

const expenseCategories = ['Flights', 'Accommodation', 'Food & Dining', 'Transport', 'Activities', 'Shopping', 'Insurance', 'Visa', 'Other'];

const categoryColors: Record<string, string> = {
  Flights: 'bg-sky-500',
  Accommodation: 'bg-emerald-500',
  'Food & Dining': 'bg-orange-500',
  Transport: 'bg-violet-500',
  Activities: 'bg-rose-500',
  Shopping: 'bg-amber-500',
  Insurance: 'bg-slate-500',
  Visa: 'bg-cyan-500',
  Other: 'bg-gray-400',
};

export default function BudgetPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Record<string, Expense[]>>({});
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [showNewBudget, setShowNewBudget] = useState(false);
  const [showNewExpense, setShowNewExpense] = useState(false);
  const [newBudget, setNewBudget] = useState({ trip_name: '', total_budget: '', currency: 'USD' });
  const [newExpense, setNewExpense] = useState({ category: 'Flights', description: '', amount: '', expense_date: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    if (!user) return;
    loadBudgets();
  }, [user]);

  const loadBudgets = async () => {
    if (!user) return;
    const { data } = await supabase.from('budgets').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (data) {
      setBudgets(data);
      if (data.length > 0 && !selectedBudget) setSelectedBudget(data[0].id);
      for (const b of data) {
        loadExpenses(b.id);
      }
    }
  };

  const loadExpenses = async (budgetId: string) => {
    const { data } = await supabase.from('expenses').select('*').eq('budget_id', budgetId).order('expense_date', { ascending: false });
    if (data) {
      setExpenses(prev => ({ ...prev, [budgetId]: data }));
    }
  };

  const createBudget = async () => {
    if (!user || !newBudget.trip_name || !newBudget.total_budget) return;
    await supabase.from('budgets').insert({
      user_id: user.id,
      trip_name: newBudget.trip_name,
      total_budget: parseFloat(newBudget.total_budget),
      currency: newBudget.currency,
    });
    setShowNewBudget(false);
    setNewBudget({ trip_name: '', total_budget: '', currency: 'USD' });
    loadBudgets();
  };

  const createExpense = async () => {
    if (!user || !selectedBudget || !newExpense.description || !newExpense.amount) return;
    await supabase.from('expenses').insert({
      budget_id: selectedBudget,
      user_id: user.id,
      category: newExpense.category,
      description: newExpense.description,
      amount: parseFloat(newExpense.amount),
      expense_date: newExpense.expense_date,
    });
    setShowNewExpense(false);
    setNewExpense({ category: 'Flights', description: '', amount: '', expense_date: new Date().toISOString().split('T')[0] });
    loadExpenses(selectedBudget);
  };

  const deleteExpense = async (id: string) => {
    if (!selectedBudget) return;
    await supabase.from('expenses').delete().eq('id', id);
    loadExpenses(selectedBudget);
  };

  const deleteBudget = async (id: string) => {
    await supabase.from('budgets').delete().eq('id', id);
    loadBudgets();
    if (selectedBudget === id) setSelectedBudget(budgets[0]?.id ?? null);
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Wallet className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Sign in to track your budget</h2>
        <button onClick={() => navigate('/auth')} className="text-primary-600 font-medium">Sign In</button>
      </div>
    );
  }

  const currentBudget = budgets.find(b => b.id === selectedBudget);
  const currentExpenses = selectedBudget ? (expenses[selectedBudget] ?? []) : [];
  const totalSpent = currentExpenses.reduce((s, e) => s + e.amount, 0);
  const remaining = currentBudget ? currentBudget.total_budget - totalSpent : 0;
  const pct = currentBudget && currentBudget.total_budget > 0 ? Math.min(100, (totalSpent / currentBudget.total_budget) * 100) : 0;

  const categoryTotals = currentExpenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Budget Tracker</h1>
            <p className="text-slate-500">Manage travel expenses and stay on budget</p>
          </div>
        </div>
        <button
          onClick={() => setShowNewBudget(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Trip Budget
        </button>
      </div>

      {/* New Budget Modal */}
      {showNewBudget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowNewBudget(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">New Trip Budget</h3>
              <button onClick={() => setShowNewBudget(false)} className="p-1 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Trip Name</label>
                <input type="text" value={newBudget.trip_name} onChange={e => setNewBudget(p => ({ ...p, trip_name: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" placeholder="e.g., Paris Summer 2025" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total Budget</label>
                  <input type="number" value={newBudget.total_budget} onChange={e => setNewBudget(p => ({ ...p, total_budget: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" placeholder="2000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
                  <select value={newBudget.currency} onChange={e => setNewBudget(p => ({ ...p, currency: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500">
                    <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="JPY">JPY</option>
                  </select>
                </div>
              </div>
              <button onClick={createBudget} className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors">Create Budget</button>
            </div>
          </div>
        </div>
      )}

      {/* New Expense Modal */}
      {showNewExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowNewExpense(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Add Expense</h3>
              <button onClick={() => setShowNewExpense(false)} className="p-1 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select value={newExpense.category} onChange={e => setNewExpense(p => ({ ...p, category: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500">
                  {expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input type="text" value={newExpense.description} onChange={e => setNewExpense(p => ({ ...p, description: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" placeholder="e.g., Flight to Paris" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
                  <input type="number" value={newExpense.amount} onChange={e => setNewExpense(p => ({ ...p, amount: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input type="date" value={newExpense.expense_date} onChange={e => setNewExpense(p => ({ ...p, expense_date: e.target.value }))} className="w-full py-2.5 px-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <button onClick={createExpense} className="w-full py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors">Add Expense</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Budget Sidebar */}
        <div className="space-y-4">
          {budgets.map(b => {
            const bExpenses = expenses[b.id] ?? [];
            const bTotal = bExpenses.reduce((s, e) => s + e.amount, 0);
            const bPct = b.total_budget > 0 ? Math.min(100, (bTotal / b.total_budget) * 100) : 0;
            return (
              <div
                key={b.id}
                onClick={() => setSelectedBudget(b.id)}
                className={`p-4 rounded-2xl cursor-pointer transition-all ${
                  selectedBudget === b.id ? 'bg-primary-50 border-2 border-primary-200' : 'bg-white border border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900">{b.trip_name}</h4>
                  <button onClick={e => { e.stopPropagation(); deleteBudget(b.id); }} className="p-1 text-slate-300 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <div className="text-sm text-slate-500 mb-2">${bTotal.toFixed(0)} / ${b.total_budget} {b.currency}</div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${bPct > 90 ? 'bg-red-500' : bPct > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${bPct}%` }} />
                </div>
              </div>
            );
          })}
          {budgets.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              <Wallet className="w-8 h-8 mx-auto mb-2" />
              Create your first budget to start tracking
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {currentBudget && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    <DollarSign className="w-5 h-5 text-primary-600" />
                    <span className="text-sm text-slate-500">Total Budget</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900">${currentBudget.total_budget.toLocaleString()}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm text-slate-500">Spent</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900">${totalSpent.toLocaleString()}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    {remaining >= 0 ? <TrendingDown className="w-5 h-5 text-amber-600" /> : <TrendingUp className="w-5 h-5 text-red-600" />}
                    <span className="text-sm text-slate-500">Remaining</span>
                  </div>
                  <div className={`text-2xl font-bold ${remaining >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    ${Math.abs(remaining).toLocaleString()}
                    {remaining < 0 && ' over'}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-slate-900">Budget Progress</h3>
                  <span className="text-sm text-slate-500">{pct.toFixed(0)}%</span>
                </div>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Category Breakdown */}
              {Object.keys(categoryTotals).length > 0 && (
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <div className="flex items-center gap-2 mb-4">
                    <PieChart className="w-5 h-5 text-primary-600" />
                    <h3 className="font-bold text-slate-900">Spending by Category</h3>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).map(([cat, total]) => (
                      <div key={cat}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${categoryColors[cat] ?? 'bg-gray-400'}`} />
                            <span className="text-sm font-medium text-slate-700">{cat}</span>
                          </div>
                          <span className="text-sm font-bold text-slate-900">${total.toFixed(0)}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${categoryColors[cat] ?? 'bg-gray-400'}`} style={{ width: `${(total / totalSpent) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expenses List */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900">Expenses</h3>
                  <button
                    onClick={() => setShowNewExpense(true)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                <div className="divide-y divide-slate-50">
                  {currentExpenses.map(exp => (
                    <div key={exp.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors group">
                      <div className={`w-10 h-10 ${categoryColors[exp.category] ?? 'bg-gray-400'} rounded-xl flex items-center justify-center text-white text-xs font-bold`}>
                        {exp.category.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900 truncate">{exp.description}</div>
                        <div className="text-sm text-slate-500">{exp.category} &middot; {exp.expense_date}</div>
                      </div>
                      <div className="font-bold text-slate-900">${exp.amount.toFixed(2)}</div>
                      <button onClick={() => deleteExpense(exp.id)} className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {currentExpenses.length === 0 && (
                    <div className="py-8 text-center text-slate-400">No expenses yet. Add your first expense above.</div>
                  )}
                </div>
              </div>
            </>
          )}

          {!currentBudget && budgets.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
              <Wallet className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">No budgets yet</h3>
              <p className="text-slate-500 mb-4">Create a trip budget to start tracking your expenses.</p>
              <button onClick={() => setShowNewBudget(true)} className="px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors">
                Create First Budget
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
