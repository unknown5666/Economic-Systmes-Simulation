import React from 'react';
import { SCENARIO_PRESETS } from '../utils/constants';

export default function ScenarioSelector({ onScenarioSelect, currentScenario }) {
  const active = SCENARIO_PRESETS.find((s) => s.id === currentScenario);

  return (
    <div className="bg-slate-800 p-6 rounded-lg my-8">
      <h3 className="text-xl font-bold mb-1">Scenario Presets</h3>
      <p className="text-xs text-gray-400 mb-4">
        Each preset sets the sliders to values matching a real historical setting, then you press{' '}
        <strong>Start Simulation</strong> (in Controls) to run it. You can still fine-tune any slider afterwards.
      </p>
      <div className="flex gap-3 flex-wrap">
        {SCENARIO_PRESETS.map((scenario) => (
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
      {active && <p className="text-sm text-gray-300 mt-4">{active.description}</p>}
    </div>
  );
}
