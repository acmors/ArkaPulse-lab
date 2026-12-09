import { Activity, Minus, RefreshCw, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import type { AssetPulse, MarketThermometer } from '../types/arkapulse';

interface MarketThermometerCardProps {
  thermometer: MarketThermometer | null;
  loading: boolean;
  onRefresh: () => void;
  onOpenSimulator: () => void;
}

function TrendBadge({ asset }: { asset: AssetPulse }) {
  if (asset.trend === 'BULL') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
        <TrendingUp className="w-3 h-3" /> +{asset.changePercent.toFixed(2)}%
      </span>
    );
  }
  if (asset.trend === 'BEAR') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 tabular-nums">
        <TrendingDown className="w-3 h-3" /> {asset.changePercent.toFixed(2)}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-600 border border-gray-200 tabular-nums">
      <Minus className="w-3 h-3" /> {asset.changePercent.toFixed(2)}%
    </span>
  );
}

export function MarketThermometerCard({
  thermometer,
  loading,
  onRefresh,
  onOpenSimulator,
}: MarketThermometerCardProps) {
  return (
    <section className="bg-white rounded-md p-5 shadow-xs border border-gray-200">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="text-sm font-bold text-gray-900">Panorama do Mercado</h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {thermometer
              ? `Taxa Selic: ${thermometer.selicRate}% a.a. • Atualizado às ${new Date(thermometer.updatedAt).toLocaleTimeString('pt-BR')}`
              : 'Carregando cotações...'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-300 transition cursor-pointer flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 text-amber-600" /> Simular cenário
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] border border-blue-200 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
          </button>
        </div>
      </div>

      {thermometer ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          {thermometer.assets.map((asset) => (
            <div
              key={asset.symbol}
              className="p-3 rounded-md bg-[#F8FAFC] border border-gray-200 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-gray-800">{asset.symbol}</span>
                <TrendBadge asset={asset} />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 truncate">{asset.name}</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5 tabular-nums">
                  {asset.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400 text-center py-6">
          Carregando cotações de mercado...
        </p>
      )}
    </section>
  );
}
