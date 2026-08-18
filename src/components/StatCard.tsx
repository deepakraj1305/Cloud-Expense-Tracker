import { TrendingDown, TrendingUp, Wallet, PiggyBank } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  variant: 'balance' | 'income' | 'expense' | 'savings';
  trend?: string;
}

const config = {
  balance: {
    icon: Wallet,
    gradient: 'from-slate-800 to-slate-900',
    iconBg: 'bg-white/10',
    text: 'text-white',
    subText: 'text-slate-300',
  },
  income: {
    icon: TrendingUp,
    gradient: 'from-emerald-500 to-teal-600',
    iconBg: 'bg-white/15',
    text: 'text-white',
    subText: 'text-emerald-50',
  },
  expense: {
    icon: TrendingDown,
    gradient: 'from-rose-500 to-red-600',
    iconBg: 'bg-white/15',
    text: 'text-white',
    subText: 'text-rose-50',
  },
  savings: {
    icon: PiggyBank,
    gradient: 'from-sky-500 to-blue-600',
    iconBg: 'bg-white/15',
    text: 'text-white',
    subText: 'text-sky-50',
  },
};

export function StatCard({ label, value, variant, trend }: StatCardProps) {
  const c = config[variant];
  const Icon = c.icon;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.gradient} p-5 shadow-lg transition-transform duration-300 hover:-translate-y-1`}
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/5" />
      <div className="absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-white/5" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${c.subText}`}>{label}</p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${c.text}`}>
            {value}
          </p>
          {trend && <p className={`mt-1 text-xs ${c.subText}`}>{trend}</p>}
        </div>
        <div className={`rounded-xl ${c.iconBg} p-2.5`}>
          <Icon className={`h-5 w-5 ${c.text}`} />
        </div>
      </div>
    </div>
  );
}
