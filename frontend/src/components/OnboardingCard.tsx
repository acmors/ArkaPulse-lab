import { useEffect, useState } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { api, setAuthToken } from '../services/api';
import type { Customer } from '../types/arkapulse';

interface OnboardingCardProps {
  onAuthenticated: (customer: Customer) => void;
}

type AuthView = 'LOGIN' | 'REGISTER' | 'RECOVER' | 'VERIFY';

const VIEW_PATHS: Record<AuthView, string> = {
  LOGIN: '/arkapulse/login',
  REGISTER: '/arkapulse/register',
  RECOVER: '/arkapulse/recover',
  VERIFY: '/arkapulse/verify',
};

function getInitialViewFromPath(): AuthView {
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith('/register')) return 'REGISTER';
  if (path.endsWith('/recover')) return 'RECOVER';
  return 'LOGIN';
}

export function OnboardingCard({ onAuthenticated }: OnboardingCardProps) {
  const [view, setView] = useState<AuthView>(getInitialViewFromPath);

  useEffect(() => {
    const targetPath = VIEW_PATHS[view];
    if (window.location.pathname !== targetPath) {
      window.history.replaceState({}, '', targetPath);
    }
  }, [view]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [pendingCustomer, setPendingCustomer] = useState<Customer | null>(null);
  const [code, setCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  function switchView(next: AuthView) {
    setView(next);
    setError('');
    setInfo('');
  }

  async function authenticateWithCredentials(userEmail: string, userPassword: string) {
    const res = await api.login({ email: userEmail, password: userPassword });
    setAuthToken(res.token);
    onAuthenticated(res.responseCustomer);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authenticateWithCredentials(email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const created = await api.createCustomer({ name, email, password });
      setPendingCustomer(created);
      setView('VERIFY');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingCustomer) return;
    setLoading(true);
    setError('');
    try {
      await api.verifyCustomer(pendingCustomer.id, {
        email: pendingCustomer.email,
        code,
      });
      await authenticateWithCredentials(email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSkipVerify() {
    setLoading(true);
    setError('');
    try {
      await authenticateWithCredentials(email, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRecover(e: React.FormEvent) {
    e.preventDefault();
    setInfo('Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação para sua caixa de entrada.');
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#1D4ED8] text-white px-6 py-5 border-b border-blue-800">
          <p className="text-[11px] uppercase tracking-widest text-blue-200 font-semibold">ArkaPulse Investimentos</p>
          <h1 className="text-xl font-bold mt-1">
            {view === 'LOGIN' && 'Acesse sua conta'}
            {view === 'REGISTER' && 'Abra sua conta'}
            {view === 'RECOVER' && 'Recuperar acesso'}
            {view === 'VERIFY' && 'Confirme seu e-mail'}
          </h1>
        </div>

        <div className="p-6 space-y-5">
          {view === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="nome@dominio.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-gray-700">Senha</label>
                  <button
                    type="button"
                    onClick={() => switchView('RECOVER')}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="Digite sua senha"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm py-2.5 rounded-md transition cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>

              <div className="pt-3 border-t border-gray-100 text-center">
                <span className="text-xs text-gray-500">Ainda não tem conta? </span>
                <button
                  type="button"
                  onClick={() => switchView('REGISTER')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Criar conta
                </button>
              </div>
            </form>
          )}

          {view === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nome completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="nome@dominio.com"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Senha</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm py-2.5 rounded-md transition cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Criando conta...' : 'Criar conta'}
              </button>

              <div className="pt-3 border-t border-gray-100 text-center">
                <button
                  type="button"
                  onClick={() => switchView('LOGIN')}
                  className="text-xs font-medium text-gray-600 hover:text-[#1D4ED8] cursor-pointer inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Voltar para o login
                </button>
              </div>
            </form>
          )}

          {view === 'RECOVER' && (
            <form onSubmit={handleRecover} className="space-y-4">
              <p className="text-xs text-gray-600">
                Informe o e-mail associado à sua conta para receber o código de recuperação.
              </p>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">E-mail cadastrado</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="nome@dominio.com"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm py-2.5 rounded-md transition cursor-pointer"
              >
                Enviar código de recuperação
              </button>

              <div className="pt-3 border-t border-gray-100 text-center">
                <button
                  type="button"
                  onClick={() => switchView('LOGIN')}
                  className="text-xs font-medium text-gray-600 hover:text-[#1D4ED8] cursor-pointer inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Voltar para o login
                </button>
              </div>
            </form>
          )}

          {view === 'VERIFY' && pendingCustomer && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="p-3 rounded-md bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
                <MailCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Código de confirmação enviado</p>
                  <p className="mt-0.5 text-blue-800">
                    Digite o código de 6 dígitos enviado para <strong>{pendingCustomer.email}</strong>.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Código de verificação</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2.5 text-center tracking-[0.3em] font-bold text-base border border-gray-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
                  placeholder="000000"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSkipVerify}
                  className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium text-xs py-2.5 rounded-md transition cursor-pointer"
                >
                  Confirmar depois
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs py-2.5 rounded-md transition cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Validando...' : 'Confirmar conta'}
                </button>
              </div>
            </form>
          )}

          {info && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
              {info}
            </p>
          )}

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
