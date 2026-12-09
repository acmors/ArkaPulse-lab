import { AlertTriangle, Clock } from 'lucide-react';
import type { Recommendation, SuggestedMixItem } from '../types/arkapulse';

interface RecommendationCardProps {
  recommendation: Recommendation;
  isLatest: boolean;
}

export function RecommendationCard({ recommendation, isLatest }: RecommendationCardProps) {
  let mix: SuggestedMixItem[] = [];
  try {
    mix = JSON.parse(recommendation.suggestedMixJson);
  } catch {
    mix = [];
  }

  return (
    <article
      className={`bg-white rounded-md p-5 border ${
        isLatest ? 'border-[#1D4ED8]' : 'border-gray-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
            isLatest
              ? 'bg-blue-50 text-[#1D4ED8] border border-blue-200'
              : 'bg-gray-100 text-gray-600 border border-gray-200'
          }`}
        >
          {isLatest ? 'Recomendação atual' : 'Análise anterior'}
        </span>
        <span className="text-[11px] text-gray-500 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {new Date(recommendation.createdAt).toLocaleString('pt-BR')}
        </span>
      </div>

      <h3 className="text-sm font-bold text-gray-900 mt-3">{recommendation.headline}</h3>
      <p className="text-xs text-gray-600 leading-relaxed mt-1.5">{recommendation.explanation}</p>

      {mix.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100 space-y-3">
          <p className="text-xs font-semibold text-gray-800">Distribuição sugerida</p>
          {mix.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-800">{item.assetClass}</span>
                <span className="font-bold text-[#1D4ED8]">{item.percentage}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8]"
                  style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-500">{item.reason}</p>
            </div>
          ))}
        </div>
      )}

      {recommendation.avoidWarning && (
        <div className="mt-4 p-3 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900">
            <strong>Ponto de atenção:</strong> {recommendation.avoidWarning}
          </p>
        </div>
      )}
    </article>
  );
}
