import React from 'react';

const SCENARIOS = [
  { id: 'default', label: 'Default Parameters' },
  { id: 'high_enforcement', label: 'High Zakat Enforcement (Islam)' },
  { id: 'low_corruption', label: 'Low Corruption (Socialism)' },
  { id: 'low_evasion', label: 'Low Tax Evasion (Capitalism)' },
];

export default function ScenarioSelector({ onScenarioSelect, currentScenario }) {
  return (
    <div className="bg-slate-800 p-6 rounded-lg my-8">
      <h3 className="text-xl font-bold mb-4">Scenarios</h3>
      <div className="flex gap-3 flex-wrap">
        {SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => onScenarioSelect(scenario.id)}
            className={`px-4 py-2 rounded ${
              currentScenario === scenario.id ? 'bg-blue-600' : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            {scenario.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-3">
        Scenario presets are a placeholder for a future release — adjust individual sliders above for now.
      </p>
    </div>
  );
}
