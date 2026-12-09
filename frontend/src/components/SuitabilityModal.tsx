import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { api } from '../services/api';

interface SuitabilityModalProps {
  customerId: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function SuitabilityModal({ customerId, onClose, onSaved }: SuitabilityModalProps) {
  const [ageScore, setAgeScore] = useState(2);
  const [lossToToleranceScore, setLossToToleranceScore] = useState(2);
  const [experienceScore, setExperienceScore] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.calculateSuitability(customerId, {
        ageScore,
        lossToToleranceScore,
        experienceScore,
      });
      await onSaved();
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
            <h2 className="font-semibold text-sm text-slate-900">Perfil de investidor</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Questionário de adequação (Suitability)</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">1. Qual sua faixa etária?</label>
            <div className="relative">
              <select
                value={ageScore}
                onChange={(e) => setAgeScore(Number(e.target.value))}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                <option value={1}>Acima de 50 anos (preservação de patrimônio)</option>
                <option value={2}>Entre 30 e 50 anos (equilíbrio)</option>
                <option value={3}>Abaixo de 30 anos (horizonte de longo prazo)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">2. Como você reage a oscilações no mercado?</label>
            <div className="relative">
              <select
                value={lossToToleranceScore}
                onChange={(e) => setLossToToleranceScore(Number(e.target.value))}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                <option value={1}>Prefiro segurança total, sem oscilações negativas</option>
                <option value={2}>Aceito oscilações moderadas visando melhor retorno</option>
                <option value={3}>Aceito risco elevado buscando máxima rentabilidade</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">3. Qual sua experiência com investimentos?</label>
            <div className="relative">
              <select
                value={experienceScore}
                onChange={(e) => setExperienceScore(Number(e.target.value))}
                className="w-full appearance-none bg-white px-3 py-2 pr-9 text-xs text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                <option value={1}>Iniciante (Poupança / primeiro investimento)</option>
                <option value={2}>Intermediário (CDB, Tesouro Direto, Renda Fixa)</option>
                <option value={3}>Avançado (Ações, Fundos Imobiliários, Câmbio)</option>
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
              {loading ? 'Salvando...' : 'Atualizar perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
