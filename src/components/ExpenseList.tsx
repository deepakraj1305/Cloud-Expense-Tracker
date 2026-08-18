import { Pencil } from 'lucide-react';
import { CATEGORIES, type Category, type Expense } from '@/lib/supabase';

interface ExpenseListProps {
  items: Expense[];
  onEdit: (e: Expense) => void;
  loading: boolean;
}

const categoryDot: Record<Category, string> = {
  food: 'bg-rose-500',
  transport: 'bg-blue-500',
  shopping: 'bg-purple-500',
  bills: 'bg-amber-500',
  entertainment: 'bg-emerald-500',
  health: 'bg-cyan-500',
  education: 'bg-violet-500',
  other: 'bg-slate-500',
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ExpenseList({ items, onEdit, loading }: ExpenseListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 rounded-full bg-slate-100 p-4">
          <Pencil className="h-6 w-6 text-slate-400" />
        </div>
        <p className="text-sm font-medium text-slate-600">No transactions yet</p>
        <p className="mt-1 text-xs text-slate-400">
          Tap "Add transaction" to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {items.map((e) => {
        const cat = CATEGORIES.find((c) => c.value === e.category);
        return (
          <button
            key={e.id}
            onClick={() => onEdit(e)}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-slate-50"
          >
            <span
              className={`h-9 w-9 shrink-0 rounded-full ${categoryDot[e.category]} flex items-center justify-center text-white`}
            >
              <span className="text-xs font-bold">
                {cat?.label.charAt(0) ?? 'O'}
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {e.title}
              </p>
              <p className="text-xs text-slate-400">
                {cat?.label} · {fmtDate(e.date)}
              </p>
            </div>
            <div className="text-right">
              <p
                className={`text-sm font-bold ${
                  e.type === 'income' ? 'text-emerald-600' : 'text-slate-800'
                }`}
              >
                {e.type === 'income' ? '+' : '-'}${Number(e.amount).toFixed(2)}
              </p>
              {e.note && (
                <p className="truncate text-xs text-slate-400">{e.note}</p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
