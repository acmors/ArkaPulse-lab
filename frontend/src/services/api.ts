import type {
  CreateCustomerPayload,
  CreateGoalPayload,
  Customer,
  Goal,
  MarketThermometer,
  Recommendation,
  SimulateAlertPayload,
  SuitabilityPayload,
  VerifyCodePayload,
} from '../types/arkapulse';

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.detail || body.message || fallback;
  } catch {
    return fallback;
  }
}

export const api = {
  async createCustomer(payload: CreateCustomerPayload): Promise<Customer> {
    const res = await fetch('/api/v1/customer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível criar sua conta.'));
    return res.json();
  },

  async getCustomerById(id: number): Promise<Customer> {
    const res = await fetch(`/api/v1/customer/${id}`);
    if (!res.ok) throw new Error(await parseError(res, 'Conta não encontrada.'));
    return res.json();
  },

  async getCustomerByEmail(email: string): Promise<Customer> {
    const res = await fetch(`/api/v1/customer/customer/email/${encodeURIComponent(email.trim())}`);
    if (!res.ok) throw new Error(await parseError(res, 'E-mail ou senha inválidos.'));
    return res.json();
  },

  async verifyCustomer(id: number, payload: VerifyCodePayload): Promise<void> {
    const res = await fetch(`/api/v1/customer/${id}/verify-customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Código de verificação inválido.'));
  },

  async calculateSuitability(id: number, payload: SuitabilityPayload): Promise<void> {
    const res = await fetch(`/api/v1/customer/${id}/suitability`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível atualizar seu perfil.'));
  },

  async createGoal(payload: CreateGoalPayload): Promise<Goal> {
    const res = await fetch('/api/v1/goal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível cadastrar o objetivo.'));
    return res.json();
  },

  async getRecommendationHistory(goalId: number): Promise<Recommendation[]> {
    const res = await fetch(`/api/v1/recommendations/history/${goalId}`);
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível carregar o histórico.'));
    return res.json();
  },

  async getMarketThermometer(): Promise<MarketThermometer> {
    const res = await fetch('/market/thermometer');
    if (!res.ok) throw new Error(await parseError(res, 'Cotações temporariamente indisponíveis.'));
    return res.json();
  },

  async simulateMarketAlert(payload: SimulateAlertPayload): Promise<void> {
    const res = await fetch('/market/simulate-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível simular o cenário.'));
  },
};
