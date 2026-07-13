import React from 'react';

export default function ControlPanel({
  parameters,
  onParameterChange,
  onStart,
  onPause,
  onReset,
  isRunning,
  isPaused,
  currentYear,
  numYears,
}) {
  return (
    <div className="control-panel bg-slate-800 p-6 rounded-lg mb-8">
      <h2 className="text-2xl font-bold mb-4">Simulation Controls</h2>

      <div className="flex gap-4 mb-6">
        <button
          onClick={onStart}
          disabled={isRunning && !isPaused}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 rounded"
        >
          {isRunning && !isPaused ? 'Running...' : 'Start Simulation'}
        </button>
        <button
          onClick={onPause}
          disabled={!isRunning}
          className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-500 rounded"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button onClick={onReset} className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded">
          Reset
        </button>
      </div>

      <div className="mb-4">
        <p className="text-lg">
          Current Year: <span className="font-bold">{currentYear} / {numYears}</span>
        </p>
        <div className="w-full bg-slate-700 rounded h-2 mt-2">
          <div
            className="bg-blue-600 h-2 rounded"
            style={{ width: `${(currentYear / numYears) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-slate-700 p-4 rounded">
          <h3 className="font-bold text-red-400 mb-3">Capitalism</h3>

          <label className="block mb-3">
            <span>Interest Rate: {(parameters.capitalism.interest_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0.01"
              max="0.10"
              step="0.01"
              value={parameters.capitalism.interest_rate}
              onChange={(e) => onParameterChange('capitalism', 'interest_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Tax Evasion Rate: {(parameters.capitalism.tax_evasion_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0"
              max="0.60"
              step="0.05"
              value={parameters.capitalism.tax_evasion_rate}
              onChange={(e) => onParameterChange('capitalism', 'tax_evasion_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Regulatory Capture: {parameters.capitalism.regulatory_capture_interval} years</span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={parameters.capitalism.regulatory_capture_interval}
              onChange={(e) =>
                onParameterChange('capitalism', 'regulatory_capture_interval', parseFloat(e.target.value))
              }
              className="w-full"
            />
          </label>

          <button
            onClick={() =>
              alert(
                'Capitalism: No built-in wealth cap. Wealth compounds indefinitely via interest. Assumes 5% annual return on capital.'
              )
            }
            className="text-blue-400 text-sm hover:underline"
          >
            Why? →
          </button>
        </div>

        <div className="bg-slate-700 p-4 rounded">
          <h3 className="font-bold text-green-400 mb-3">Islam</h3>

          <label className="block mb-3">
            <span>Zakat Enforcement: {(parameters.islam.zakat_enforcement_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0.50"
              max="1.00"
              step="0.05"
              value={parameters.islam.zakat_enforcement_rate}
              onChange={(e) => onParameterChange('islam', 'zakat_enforcement_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Guaranteed Minimum: ${parameters.islam.guaranteed_minimum.toLocaleString()}</span>
            <input
              type="range"
              min="5000"
              max="20000"
              step="1000"
              value={parameters.islam.guaranteed_minimum}
              onChange={(e) => onParameterChange('islam', 'guaranteed_minimum', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Waqf Participation: {(parameters.islam.waqf_participation_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0"
              max="0.20"
              step="0.01"
              value={parameters.islam.waqf_participation_rate}
              onChange={(e) => onParameterChange('islam', 'waqf_participation_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <button
            onClick={() =>
              alert(
                'Islam: 2.5% annual wealth tax (zakat) redistributes every year. Wealth resets each generation via inheritance rules. Note: 95% enforcement is idealized — historical compliance was closer to 60-70%.'
              )
            }
            className="text-blue-400 text-sm hover:underline"
          >
            Why? →
          </button>
        </div>

        <div className="bg-slate-700 p-4 rounded">
          <h3 className="font-bold text-blue-400 mb-3">Socialism</h3>

          <label className="block mb-3">
            <span>Inefficiency Loss: {(parameters.socialism.inefficiency_loss_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              value={parameters.socialism.inefficiency_loss_rate}
              onChange={(e) =>
                onParameterChange('socialism', 'inefficiency_loss_rate', parseFloat(e.target.value))
              }
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Corruption Rate: {(parameters.socialism.corruption_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0"
              max="0.30"
              step="0.05"
              value={parameters.socialism.corruption_rate}
              onChange={(e) => onParameterChange('socialism', 'corruption_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <label className="block mb-3">
            <span>Brain Drain Rate: {(parameters.socialism.brain_drain_rate * 100).toFixed(1)}%</span>
            <input
              type="range"
              min="0"
              max="0.20"
              step="0.05"
              value={parameters.socialism.brain_drain_rate}
              onChange={(e) => onParameterChange('socialism', 'brain_drain_rate', parseFloat(e.target.value))}
              className="w-full"
            />
          </label>

          <button
            onClick={() =>
              alert(
                'Socialism: Central planning loses 20% to inefficiency. Motivation penalties and corruption compound over time. All five penalty mechanisms here are independently adjustable — set them to 0 to isolate the pure equal-distribution effect.'
              )
            }
            className="text-blue-400 text-sm hover:underline"
          >
            Why? →
          </button>
        </div>
      </div>
    </div>
  );
}
