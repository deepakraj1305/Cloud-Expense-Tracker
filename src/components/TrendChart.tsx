import { useMemo } from 'react';

interface TrendChartProps {
  data: { date: string; expense: number; income: number }[];
}

export function TrendChart({ data }: TrendChartProps) {
  const { maxValue, points } = useMemo(() => {
    const max = Math.max(
      ...data.map((d) => Math.max(d.expense, d.income)),
      1
    );
    const w = 100;
    const h = 100;
    const step = data.length > 1 ? w / (data.length - 1) : 0;

    const toPoints = (key: 'expense' | 'income') =>
      data
        .map((d, i) => {
          const x = i * step;
          const y = h - (d[key] / max) * h;
          return `${x},${y}`;
        })
        .join(' ');

    return { maxValue: max, points: { expense: toPoints('expense'), income: toPoints('income') } };
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-400">
        No data for this period
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <span className="text-slate-500">Expenses</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-slate-500">Income</span>
        </div>
      </div>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-44 w-full"
      >
        <defs>
          <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* grid lines */}
        {[25, 50, 75].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="100"
            y2={y}
            stroke="#e2e8f0"
            strokeWidth="0.3"
            strokeDasharray="1 1"
          />
        ))}

        {/* expense area */}
        {data.length > 1 && (
          <>
            <polygon
              points={`0,100 ${points.expense} 100,100`}
              fill="url(#expenseFill)"
            />
            <polyline
              points={points.expense}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {/* income area */}
        {data.length > 1 && (
          <>
            <polygon
              points={`0,100 ${points.income} 100,100`}
              fill="url(#incomeFill)"
            />
            <polyline
              points={points.income}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}

        {/* single-point dots */}
        {data.length === 1 && (
          <>
            <circle cx="50" cy={100 - (data[0].expense / maxValue) * 100} r="2" fill="#f43f5e" />
            <circle cx="50" cy={100 - (data[0].income / maxValue) * 100} r="2" fill="#10b981" />
          </>
        )}
      </svg>
      <div className="flex justify-between text-xs text-slate-400">
        {data.map((d, i) => (
          <span key={i}>
            {new Date(d.date).toLocaleDateString('en', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        ))}
      </div>
    </div>
  );
}
