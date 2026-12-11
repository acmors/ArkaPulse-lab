import type {
  CreateCustomerPayload,
  CreateGoalPayload,
  Customer,
  Goal,
  LoginPayload,
  LoginResponse,
  MarketThermometer,
  Recommendation,
  SimulateAlertPayload,
  SuitabilityPayload,
  VerifyCodePayload,
} from '../types/arkapulse';

const TOKEN_STORAGE_KEY = 'arkapulse_jwt_token';

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

function getAuthHeaders(includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.detail || body.message || fallback;
  } catch {
    return fallback;
  }
}

const API_BASE = '/arkapulse/api/v1';
const MARKET_BASE = '/arkapulse/market';

export const api = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'E-mail ou senha inválidos.'));
    return res.json();
  },

  async createCustomer(payload: CreateCustomerPayload): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível criar sua conta.'));
    return res.json();
  },

  async getCustomerById(id: number): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customer/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Conta não encontrada.'));
    return res.json();
  },

  async verifyCustomer(id: number, payload: VerifyCodePayload): Promise<void> {
    const res = await fetch(`${API_BASE}/customer/${id}/verify-customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Código de verificação inválido.'));
  },

  async calculateSuitability(id: number, payload: SuitabilityPayload): Promise<void> {
    const res = await fetch(`${API_BASE}/customer/${id}/suitability`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível atualizar seu perfil.'));
  },

  async listMyGoals(): Promise<Goal[]> {
    const res = await fetch(`${API_BASE}/goal`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível carregar seus objetivos.'));
    return res.json();
  },

  async createGoal(payload: CreateGoalPayload): Promise<Goal> {
    const res = await fetch(`${API_BASE}/goal`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível cadastrar o objetivo.'));
    return res.json();
  },

  async getRecommendationHistory(goalId: number): Promise<Recommendation[]> {
    const res = await fetch(`${API_BASE}/recommendations/history/${goalId}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível carregar o histórico.'));
    return res.json();
  },

  async getMarketThermometer(): Promise<MarketThermometer> {
    const res = await fetch(`${MARKET_BASE}/thermometer`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Cotações temporariamente indisponíveis.'));
    return res.json();
  },

  async simulateMarketAlert(payload: SimulateAlertPayload): Promise<void> {
    const res = await fetch(`${MARKET_BASE}/simulate-alert`, {
      method: 'POST',
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res, 'Não foi possível simular o cenário.'));
  },
};
