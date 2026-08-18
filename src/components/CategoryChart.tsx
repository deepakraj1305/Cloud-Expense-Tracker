import { CATEGORIES, type Category } from '@/lib/supabase';

interface CategoryChartProps {
  data: Record<Category, number>;
  total: number;
}

const categoryColors: Record<Category, string> = {
  food: '#f43f5e',
  transport: '#3b82f6',
  shopping: '#a855f7',
  bills: '#f59e0b',
  entertainment: '#10b981',
  health: '#06b6d4',
  education: '#8b5cf6',
  other: '#64748b',
};

export function CategoryChart({ data, total }: CategoryChartProps) {
  const entries = CATEGORIES.map((c) => ({
    ...c,
    amount: data[c.value] || 0,
  }))
    .filter((e) => e.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  if (entries.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-400">
        No spending recorded yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stacked bar */}
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {entries.map((e) => (
          <div
            key={e.value}
            style={{
              width: `${(e.amount / total) * 100}%`,
              backgroundColor: categoryColors[e.value],
            }}
            className="transition-all duration-500"
          />
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        {entries.map((e) => (
          <div key={e.value} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: categoryColors[e.value] }}
              />
              <span className="text-sm text-slate-600">{e.label}</span>
            </div>
            <span className="text-sm font-semibold text-slate-800">
              {Math.round((e.amount / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
