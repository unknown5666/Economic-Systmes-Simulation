import React from 'react';

export default function SystemPanel({ systemName, metrics, currentYear }) {
  const systemColors = {
    capitalism: { bg: 'bg-red-900', text: 'text-red-300', border: 'border-red-600' },
    democracy: { bg: 'bg-amber-900', text: 'text-amber-300', border: 'border-amber-600' },
    islam: { bg: 'bg-green-900', text: 'text-green-300', border: 'border-green-600' },
    socialism: { bg: 'bg-blue-900', text: 'text-blue-300', border: 'border-blue-600' },
  };

  const colors = systemColors[systemName];
  const currentMetrics = metrics[currentYear] || {};

  return (
    <div className={`${colors.bg} p-6 rounded-lg border-2 ${colors.border}`}>
      <h2 className={`text-2xl font-bold ${colors.text} mb-4 capitalize`}>{systemName}</h2>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Gini Coefficient:</span>
          <span className="font-bold">{(currentMetrics.gini || 0).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Poverty Rate:</span>
          <span className="font-bold">{((currentMetrics.poverty_rate || 0) * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Top 10% Wealth Share:</span>
          <span className="font-bold">{(currentMetrics.top_10_share || 0).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Bottom 50% Wealth Share:</span>
          <span className="font-bold">{(currentMetrics.bottom_50_share || 0).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Avg Age:</span>
          <span className="font-bold">{(currentMetrics.life_expectancy || 0).toFixed(1)} years</span>
        </div>
        <div className="flex justify-between">
          <span>GDP per Capita:</span>
          <span className="font-bold">
            ${(currentMetrics.gdp_per_capita || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Social Stability:</span>
          <span className="font-bold">{((currentMetrics.social_stability || 0) * 100).toFixed(1)}/100</span>
        </div>
        <div className="flex justify-between">
          <span>Unemployment Rate:</span>
          <span className="font-bold">{((currentMetrics.unemployment_rate || 0) * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Intergenerational Mobility:</span>
          <span className="font-bold">{(currentMetrics.mobility || 0).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Crime Rate:</span>
          <span className="font-bold">{((currentMetrics.crime_rate || 0) * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Marriage Rate:</span>
          <span className="font-bold">{((currentMetrics.marriage_rate || 0) * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Divorce Rate:</span>
          <span className="font-bold">{((currentMetrics.divorce_rate || 0) * 100).toFixed(1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Avg Children/Agent:</span>
          <span className="font-bold">{(currentMetrics.avg_children || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-400">
        <p>Year: {currentYear}</p>
        <p>Population: {currentMetrics.population ?? '—'}</p>
      </div>
    </div>
  );
}
