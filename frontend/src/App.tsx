import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, History, Plus, Target } from 'lucide-react';
import { api, clearAuthToken } from './services/api';
import { Header } from './components/Header';
import { OnboardingCard } from './components/OnboardingCard';
import { SuitabilityModal } from './components/SuitabilityModal';
import { MarketThermometerCard } from './components/MarketThermometerCard';
import { CreateGoalModal } from './components/CreateGoalModal';
import { HistoryWindowModal } from './components/HistoryWindowModal';
import { MarketShockModal } from './components/MarketShockModal';
import type { Customer, Goal, GoalType, MarketThermometer } from './types/arkapulse';

const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  TRAVEL: 'Viagem',
  PURCHASE: 'Compra de Bem',
  RETIREMENT: 'Aposentadoria',
  INSURANCE_RESERVE: 'Reserva de Emergência',
};

export default function App() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [thermometer, setThermometer] = useState<MarketThermometer | null>(null);
  const [loadingMarket, setLoadingMarket] = useState(false);

  const [goals, setGoals] = useState<Goal[]>([]);
  const [loadingGoalsList, setLoadingGoalsList] = useState(false);
  const [loadingGoal, setLoadingGoal] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const [showSuitability, setShowSuitability] = useState(false);
  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [showShockModal, setShowShockModal] = useState(false);
  const [historyModalGoalId, setHistoryModalGoalId] = useState<number | null>(null);
  const [showHistoryWindow, setShowHistoryWindow] = useState(false);

  const loadMarket = useCallback(async () => {
    setLoadingMarket(true);
    try {
      const data = await api.getMarketThermometer();
      setThermometer(data);
    } catch {
      // Cotações indisponíveis
    } finally {
      setLoadingMarket(false);
    }
  }, []);

  const loadGoals = useCallback(async () => {
    setLoadingGoalsList(true);
    try {
      const list = await api.listMyGoals();
      setGoals(list);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingGoalsList(false);
    }
  }, []);

  useEffect(() => {
    if (customer) {
      window.history.pushState({}, '', '/arkapulse/home');
      loadMarket();
      loadGoals();
    }
  }, [customer, loadMarket, loadGoals]);

  if (!customer) {
    return <OnboardingCard onAuthenticated={(c) => setCustomer(c)} />;
  }

  async function refreshCustomer() {
    if (!customer) return;
    const updated = await api.getCustomerById(customer.id);
    setCustomer(updated);
  }

  async function handleCreateGoal(data: {
    type: GoalType;
    title: string;
    targetAmount: number;
    horizonMonths: number;
  }) {
    if (!customer) return;
    setLoadingGoal(true);
    setError('');
    setStatusMessage('');
    try {
      const created = await api.createGoal({
        customerId: customer.id,
        type: data.type,
        title: data.title,
        targetAmount: data.targetAmount,
        horizonMonths: data.horizonMonths,
        status: 'PENDING_AI',
      });

      await loadGoals();
      setShowCreateGoal(false);
      setStatusMessage('Objetivo cadastrado. Preparando sua análise personalizada...');

      setTimeout(() => {
        setStatusMessage('');
        setHistoryModalGoalId(created.id);
        setShowHistoryWindow(true);
      }, 2500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingGoal(false);
    }
  }

  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-gray-900 pb-16">
      <Header
        customer={customer}
        onLogout={() => {
          clearAuthToken();
          setCustomer(null);
          setGoals([]);
          setShowHistoryWindow(false);
        }}
        onOpenSuitability={() => setShowSuitability(true)}
        onOpenHistoryWindow={() => {
          setHistoryModalGoalId(goals[0]?.id ?? null);
          setShowHistoryWindow(true);
        }}
      />

      <main className="max-w-5xl mx-auto px-6 mt-6 space-y-6">
        <section className="bg-white rounded-md p-5 shadow-xs border border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-8">
            <div>
              <p className="text-xs text-gray-500">Total em objetivos planejados</p>
              <p className="text-xl font-bold text-[#1D4ED8] mt-0.5 tabular-nums">
                {totalTarget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>
            <div className="border-l border-gray-200 pl-6">
              <p className="text-xs text-gray-500">Objetivos ativos</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5 tabular-nums">{goals.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setHistoryModalGoalId(goals[0]?.id ?? null);
                setShowHistoryWindow(true);
              }}
              className="px-4 py-2 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-md transition cursor-pointer flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5" /> Ver histórico
            </button>
            <button
              type="button"
              onClick={() => setShowCreateGoal(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Novo objetivo
            </button>
          </div>
        </section>

        {statusMessage && (
          <div className="p-3.5 rounded-md bg-blue-50 border border-blue-200 text-xs text-[#1D4ED8] font-medium">
            {statusMessage}
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <section className="bg-white rounded-md p-5 shadow-xs border border-gray-200">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#1D4ED8]" />
              <h2 className="text-sm font-bold text-gray-900">Meus Objetivos</h2>
            </div>
            <span className="text-xs text-gray-500">Clique em um objetivo para abrir as recomendações</span>
          </div>

          {loadingGoalsList ? (
            <div className="py-10 text-center">
              <p className="text-xs text-gray-500">Carregando seus objetivos...</p>
            </div>
          ) : goals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
              {goals.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => {
                    setHistoryModalGoalId(goal.id);
                    setShowHistoryWindow(true);
                  }}
                  className="text-left p-4 rounded-md border border-gray-200 bg-[#F8FAFC] hover:border-[#1D4ED8] hover:bg-blue-50/40 transition cursor-pointer flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#1D4ED8] uppercase tracking-wide">
                      {GOAL_TYPE_LABELS[goal.type]}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 mt-0.5">{goal.title}</h3>
                    <p className="text-xs text-gray-600 mt-1 tabular-nums">
                      {goal.targetAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} •{' '}
                      {goal.horizonMonths} meses
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <p className="text-xs text-gray-500">
                Você ainda não cadastrou nenhum objetivo financeiro.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateGoal(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Cadastrar primeiro objetivo
              </button>
            </div>
          )}
        </section>

        <MarketThermometerCard
          thermometer={thermometer}
          loading={loadingMarket}
          onRefresh={loadMarket}
          onOpenSimulator={() => setShowShockModal(true)}
        />
      </main>

      {showSuitability && (
        <SuitabilityModal
          customerId={customer.id}
          onClose={() => setShowSuitability(false)}
          onSaved={refreshCustomer}
        />
      )}

      {showCreateGoal && (
        <CreateGoalModal
          loading={loadingGoal}
          onClose={() => setShowCreateGoal(false)}
          onSubmit={handleCreateGoal}
        />
      )}

      {showHistoryWindow && (
        <HistoryWindowModal
          goals={goals}
          initialGoalId={historyModalGoalId}
          onClose={() => setShowHistoryWindow(false)}
        />
      )}

      {showShockModal && (
        <MarketShockModal
          onClose={() => setShowShockModal(false)}
          onSimulated={async () => {
            await loadMarket();
            setStatusMessage('Cenário aplicado. As recomendações dos objetivos impactados estão sendo atualizadas.');
            setTimeout(() => setStatusMessage(''), 4000);
          }}
        />
      )}
    </div>
  );
}
