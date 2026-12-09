import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import type { GoalType } from '../types/arkapulse';

interface CreateGoalModalProps {
  loading: boolean;
  onClose: () => void;
  onSubmit: (data: {
    type: GoalType;
    title: string;
    targetAmount: number;
    horizonMonths: number;
  }) => Promise<void>;
}

function formatBRLInput(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '');
  if (!digits) return '';
  const cents = Number(digits) / 100;
  return cents.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseBRLToNumber(formatted: string): number {
  const normalized = formatted.replace(/\./g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function CreateGoalModal({ loading, onClose, onSubmit }: CreateGoalModalProps) {
  const [type, setType] = useState<GoalType>('TRAVEL');
  const [title, setTitle] = useState('');
  const [amountDisplay, setAmountDisplay] = useState('15.000,00');
  const [monthsDisplay, setMonthsDisplay] = useState('12');
  const [validationError, setValidationError] = useState('');

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = parseBRLToNumber(amountDisplay);
    const numericMonths = Number(monthsDisplay);

    if (numericAmount < 100) {
      setValidationError('Informe um valor alvo a partir de R$ 100,00.');
      return;
    }
    if (!numericMonths || numericMonths < 1 || numericMonths > 480) {
      setValidationError('Informe um prazo entre 1 e 480 meses.');
      return;
    }

    setValidationError('');
    await onSubmit({
      type,
      title: title.trim(),
      targetAmount: numericAmount,
      horizonMonths: numericMonths,
    });
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="font-semibold text-sm text-slate-900">Novo objetivo financeiro</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Defina meta, valor e horizonte de tempo</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Categoria</label>
            <div className="relative">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as GoalType)}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] transition cursor-pointer"
              >
                <option value="TRAVEL">Viagem</option>
                <option value="PURCHASE">Compra de bem (carro ou imóvel)</option>
                <option value="RETIREMENT">Aposentadoria</option>
                <option value="INSURANCE_RESERVE">Reserva de emergência</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Nome do objetivo</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] transition"
              placeholder="Ex: Viagem Europa 2027"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Valor alvo</label>
              <div className="relative">
                <span className="text-xs text-slate-400 font-medium absolute left-3 top-1/2 -translate-y-1/2 select-none">
                  R$
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={amountDisplay}
                  onChange={(e) => setAmountDisplay(formatBRLInput(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 tabular-nums border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] transition"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Prazo</label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={3}
                  value={monthsDisplay}
                  onChange={(e) => setMonthsDisplay(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-3 pr-14 py-2 text-xs text-slate-900 tabular-nums border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] transition"
                  placeholder="12"
                />
                <span className="text-[11px] text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 select-none">
                  meses
                </span>
              </div>
            </div>
          </div>

          {validationError && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded px-3 py-2">
              {validationError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs rounded transition cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Salvando...' : 'Confirmar objetivo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
