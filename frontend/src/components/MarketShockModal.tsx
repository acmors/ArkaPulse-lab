import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { api } from '../services/api';
import type { GoalType } from '../types/arkapulse';

interface MarketShockModalProps {
  onClose: () => void;
  onSimulated: () => Promise<void>;
}

export function MarketShockModal({ onClose, onSimulated }: MarketShockModalProps) {
  const [symbol, setSymbol] = useState('USD-BRL');
  const [changePercent, setChangePercent] = useState('-3.5');
  const [affectedGoalType, setAffectedGoalType] = useState<GoalType>('TRAVEL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.simulateMarketAlert({
        symbol,
        changePercent: Number(changePercent.replace(',', '.')),
        affectedGoalType,
      });
      await onSimulated();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="font-semibold text-sm text-slate-900">Simular cenário de mercado</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Teste de estresse para reavaliação de carteira</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Ativo</label>
            <div className="relative">
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                <option value="USD-BRL">USD-BRL — Dólar Americano</option>
                <option value="EUR-BRL">EUR-BRL — Euro</option>
                <option value="BTC-BRL">BTC-BRL — Bitcoin</option>
                <option value="PETR4">PETR4 — Petrobras</option>
                <option value="VALE3">VALE3 — Vale</option>
                <option value="ITUB4">ITUB4 — Itaú Unibanco</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Variação simulada</label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                required
                value={changePercent}
                onChange={(e) => setChangePercent(e.target.value.replace(/[^0-9.,-]/g, ''))}
                className="w-full pl-3 pr-8 py-2 text-xs text-slate-900 tabular-nums border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8]"
              />
              <span className="text-xs text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 select-none">%</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Categoria de objetivo impactada</label>
            <div className="relative">
              <select
                value={affectedGoalType}
                onChange={(e) => setAffectedGoalType(e.target.value as GoalType)}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                <option value="TRAVEL">Viagem</option>
                <option value="PURCHASE">Compra de bem</option>
                <option value="RETIREMENT">Aposentadoria</option>
                <option value="INSURANCE_RESERVE">Reserva de emergência</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs rounded transition cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Aplicando...' : 'Aplicar simulação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
