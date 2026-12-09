import { useEffect, useState } from 'react';
import { History, RefreshCw, Target, X } from 'lucide-react';
import { api } from '../services/api';
import { RecommendationCard } from './RecommendationCard';
import type { Goal, GoalType, Recommendation } from '../types/arkapulse';

interface HistoryWindowModalProps {
  goals: Goal[];
  initialGoalId: number | null;
  onClose: () => void;
}

const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  TRAVEL: 'Viagem',
  PURCHASE: 'Compra de Bem',
  RETIREMENT: 'Aposentadoria',
  INSURANCE_RESERVE: 'Reserva de Emergência',
};

export function HistoryWindowModal({
  goals,
  initialGoalId,
  onClose,
}: HistoryWindowModalProps) {
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(
    initialGoalId ?? (goals[0]?.id ?? null),
  );
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);

  const selectedGoal = goals.find((g) => g.id === selectedGoalId) ?? null;

  async function fetchRecommendations(goalId: number) {
    setLoading(true);
    try {
      const list = await api.getRecommendationHistory(goalId);
      setRecommendations(list);
    } catch {
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedGoalId !== null) {
      fetchRecommendations(selectedGoalId);
    }
  }, [selectedGoalId]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-[#F4F6F9] rounded-md border border-gray-300 shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Window Header */}
        <div className="bg-[#1D4ED8] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4" />
            <h2 className="font-semibold text-sm">Meus Objetivos e Histórico de Recomendações</h2>
          </div>
          <button type="button" onClick={onClose} className="hover:bg-white/15 p-1 rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Window Body: Master-Detail Split */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Left sidebar: Goals list */}
          <aside className="bg-white border-b md:border-b-0 md:border-r border-gray-200 p-4 overflow-y-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Objetivos cadastrados
            </p>

            {goals.length === 0 ? (
              <p className="text-xs text-gray-400 py-4">Nenhum objetivo criado nesta sessão.</p>
            ) : (
              goals.map((goal) => {
                const active = goal.id === selectedGoalId;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={`w-full text-left p-3 rounded-md border transition cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-[#1D4ED8] text-gray-900'
                        : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#1D4ED8]">
                        {GOAL_TYPE_LABELS[goal.type]}
                      </span>
                      <span className="text-[11px] text-gray-500">{goal.horizonMonths} meses</span>
                    </div>
                    <p className="text-xs font-bold mt-1 truncate">{goal.title}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {goal.targetAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </button>
                );
              })
            )}
          </aside>

          {/* Right detail pane: Recommendations timeline */}
          <div className="md:col-span-2 p-5 overflow-y-auto space-y-4">
            {selectedGoal ? (
              <>
                <div className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-md border border-gray-200">
                  <div className="flex items-center gap-2.5">
                    <Target className="w-4 h-4 text-[#1D4ED8]" />
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{selectedGoal.title}</h3>
                      <p className="text-xs text-gray-500">
                        Meta de{' '}
                        {selectedGoal.targetAmount.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        })}{' '}
                        • {selectedGoal.horizonMonths} meses
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchRecommendations(selectedGoal.id)}
                    disabled={loading}
                    className="text-xs font-medium px-2.5 py-1.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
                  </button>
                </div>

                {loading ? (
                  <div className="bg-white rounded-md border border-gray-200 p-8 text-center">
                    <p className="text-xs text-gray-500">Carregando análises...</p>
                  </div>
                ) : recommendations.length > 0 ? (
                  <div className="space-y-3">
                    {recommendations.map((rec, idx) => (
                      <RecommendationCard key={rec.id} recommendation={rec} isLatest={idx === 0} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-md border border-gray-200 p-8 text-center">
                    <p className="text-xs text-gray-600">
                      Sua análise personalizada está sendo preparada. Clique em <strong>Atualizar</strong> em instantes.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-md border border-gray-200 p-8 text-center">
                <p className="text-xs text-gray-500">Selecione um objetivo ao lado para visualizar as recomendações.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
