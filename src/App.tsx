import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Wallet,
  LayoutGrid,
  List,
  Loader2,
} from 'lucide-react';
import { supabase, type Category, type Expense } from '@/lib/supabase';
import { StatCard } from '@/components/StatCard';
import { CategoryChart } from '@/components/CategoryChart';
import { TrendChart } from '@/components/TrendChart';
import { ExpenseList } from '@/components/ExpenseList';
import { ExpenseForm } from '@/components/ExpenseForm';

type Range = 'week' | 'month' | 'year';

const rangeLabel: Record<Range, string> = {
  week: 'This Week',
  month: 'This Month',
  year: 'This Year',
};

function rangeStart(range: Range): Date {
  const now = new Date();
  if (range === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (range === 'month') {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  return new Date(now.getFullYear(), 0, 1);
}

function fmtMoney(n: number) {
  return n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<Range>('month');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    const start = rangeStart(range).toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .gte('date', start)
      .order('date', { ascending: false });

    if (!error && data) setExpenses(data as Expense[]);
    setLoading(false);
  }, [range]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSaved = useCallback(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: Expense) => {
    setEditing(e);
    setFormOpen(true);
  };

  // Filtered list for the search box
  const filtered = useMemo(() => {
    if (!query.trim()) return expenses;
    const q = query.toLowerCase();
    return expenses.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.note ?? '').toLowerCase().includes(q)
    );
  }, [expenses, query]);

  // Aggregate stats
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory: Record<Category, number> = {
      food: 0,
      transport: 0,
      shopping: 0,
      bills: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      other: 0,
    };
    const byDate: Record<string, { expense: number; income: number }> = {};

    for (const e of expenses) {
      const amt = Number(e.amount);
      if (e.type === 'income') income += amt;
      else {
        expense += amt;
        byCategory[e.category] += amt;
      }
      if (!byDate[e.date]) byDate[e.date] = { expense: 0, income: 0 };
      if (e.type === 'income') byDate[e.date].income += amt;
      else byDate[e.date].expense += amt;
    }

    const balance = income - expense;
    const savingsRate = income > 0 ? (balance / income) * 100 : 0;

    // Build trend series
    const trend = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, ...v }));

    return {
      income,
      expense,
      balance,
      savingsRate,
      byCategory,
      trend,
    };
  }, [expenses]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-900">
                Cloud Expense
              </h1>
              <p className="text-xs leading-tight text-slate-400">
                Track your spending
              </p>
            </div>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Range selector */}
        <div className="mb-6 flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200 sm:w-fit">
          {(['week', 'month', 'year'] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all sm:flex-none ${
                range === r
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {rangeLabel[r]}
            </button>
          ))}
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Net Balance"
            value={fmtMoney(stats.balance)}
            variant="balance"
            trend={rangeLabel[range].toLowerCase()}
          />
          <StatCard
            label="Income"
            value={fmtMoney(stats.income)}
            variant="income"
            trend={`${expenses.filter((e) => e.type === 'income').length} entries`}
          />
          <StatCard
            label="Expenses"
            value={fmtMoney(stats.expense)}
            variant="expense"
            trend={`${expenses.filter((e) => e.type === 'expense').length} entries`}
          />
          <StatCard
            label="Savings Rate"
            value={`${Math.round(stats.savingsRate)}%`}
            variant="savings"
            trend={
              stats.savingsRate >= 0 ? 'On track' : 'Over budget'
            }
          />
        </div>

        {/* Charts */}
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
            <div className="mb-4 flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-bold text-slate-800">
                Cash Flow
              </h2>
            </div>
            <TrendChart data={stats.trend} />
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-bold text-slate-800">
                Spending by Category
              </h2>
            </div>
            <CategoryChart
              data={stats.byCategory}
              total={stats.expense}
            />
          </div>
        </div>

        {/* Transaction list */}
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <List className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-bold text-slate-800">
                Transactions
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                {filtered.length}
              </span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search transactions..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-200 sm:w-64"
              />
            </div>
          </div>
          <ExpenseList
            items={filtered}
            onEdit={openEdit}
            loading={loading}
          />
        </div>

        {/* Empty-state CTA when no data at all */}
        {!loading && expenses.length === 0 && (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
            <div className="mb-3 rounded-full bg-slate-100 p-4">
              <Loader2 className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Welcome to Cloud Expense
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Add your first transaction to start tracking your spending and
              see insights here.
            </p>
            <button
              onClick={openAdd}
              className="mt-4 flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add your first transaction
            </button>
          </div>
        )}
      </main>

      <ExpenseForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
        editing={editing}
      />
    </div>
  );
}
