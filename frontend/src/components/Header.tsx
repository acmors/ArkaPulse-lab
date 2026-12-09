import { History, LogOut, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { Customer, RiskProfile } from '../types/arkapulse';

interface HeaderProps {
  customer: Customer;
  onLogout: () => void;
  onOpenSuitability: () => void;
  onOpenHistoryWindow: () => void;
}

const PROFILE_LABELS: Record<Exclude<RiskProfile, null>, string> = {
  CONSERVATIVE: 'Conservador',
  MODERATE: 'Moderado',
  AGGRESSIVE: 'Arrojado',
};

export function Header({
  customer,
  onLogout,
  onOpenSuitability,
  onOpenHistoryWindow,
}: HeaderProps) {
  const isVerified = customer.isVerified ?? customer.verified ?? false;
  const profileLabel = customer.riskProfile ? PROFILE_LABELS[customer.riskProfile] : 'Não definido';

  return (
    <header className="bg-[#1D4ED8] text-white border-b border-blue-800">
      <div className="max-w-5xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-md bg-white/15 border border-white/25 flex items-center justify-center font-bold text-sm">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold leading-tight">ArkaPulse</h1>
              {isVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-100 px-2 py-0.5 rounded border border-emerald-300/30">
                  <ShieldCheck className="w-3 h-3" /> Conta verificada
                </span>
              )}
            </div>
            <p className="text-xs text-blue-100 mt-0.5">
              {customer.name} • {customer.email}
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenHistoryWindow}
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 transition cursor-pointer flex items-center gap-1.5"
          >
            <History className="w-3.5 h-3.5" /> Histórico
          </button>

          <button
            type="button"
            onClick={onOpenSuitability}
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 transition cursor-pointer flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Perfil: {profileLabel}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="text-xs font-medium px-2.5 py-1.5 rounded-md hover:bg-white/10 text-blue-100 hover:text-white transition cursor-pointer flex items-center gap-1"
          >
            Sair <LogOut className="w-3.5 h-3.5" />
          </button>
        </nav>
      </div>
    </header>
  );
}
