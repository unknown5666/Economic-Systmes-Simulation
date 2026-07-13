import React, { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SYSTEM_LABELS = { capitalism: 'Capitalism', democracy: 'Democracy', islam: 'Islam', socialism: 'Socialism' };
const SYSTEM_COLORS = { capitalism: '#ef4444', democracy: '#f59e0b', islam: '#22c55e', socialism: '#3b82f6' };

export default function AgentInspector({ trackedHistory, currentYear }) {
  const [system, setSystem] = useState('capitalism');
  const [agentId, setAgentId] = useState(null);

  const systemAgents = trackedHistory[system] || {};
  const agentIds = useMemo(
    () => Object.keys(systemAgents).map(Number).sort((a, b) => a - b),
    [systemAgents]
  );

  const activeId = agentId !== null && systemAgents[agentId] ? agentId : agentIds[0];
  const record = activeId !== undefined ? systemAgents[activeId] : null;

  if (agentIds.length === 0) {
    return (
      <div className="bg-slate-800 p-6 rounded-lg mb-8 text-gray-400">
        Start the simulation to follow individual agents through their lives.
      </div>
    );
  }

  return (
    <div className="bg-slate-800 p-6 rounded-lg mb-8 shadow-lg">
      <h2 className="text-2xl font-bold mb-2">Agent Stories</h2>
      <p className="text-sm text-gray-400 mb-4">
        A tracked sample of {agentIds.length} agents per system is followed across their whole lives (job loss,
        marriage, business, crises, and more). Pick any system and any agent from the sample to see what actually
        happened to them.
      </p>

      <div className="flex flex-wrap gap-3 mb-4">
        {Object.keys(SYSTEM_LABELS).map((s) => (
          <button
            key={s}
            onClick={() => {
              setSystem(s);
              setAgentId(null);
            }}
            className={`px-4 py-2 rounded font-semibold ${system === s ? 'ring-2 ring-white' : ''}`}
            style={{ backgroundColor: SYSTEM_COLORS[s], opacity: system === s ? 1 : 0.6 }}
          >
            {SYSTEM_LABELS[s]}
          </button>
        ))}

        <select
          value={activeId ?? ''}
          onChange={(e) => setAgentId(Number(e.target.value))}
          className="bg-slate-700 rounded px-3 py-2 ml-auto"
        >
          {agentIds.map((id) => (
            <option key={id} value={id}>
              Agent #{id} {systemAgents[id].alive === false ? '(deceased)' : ''}
            </option>
          ))}
        </select>
      </div>

      {record && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold mb-2">
              Agent #{record.id} — Year {currentYear}
              {!record.alive && <span className="text-red-400"> (deceased)</span>}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <span className="text-gray-400">Age</span><span>{record.age}</span>
              <span className="text-gray-400">Wealth</span><span>${record.wealth.toLocaleString()}</span>
              <span className="text-gray-400">Income</span><span>${record.income.toLocaleString()}</span>
              <span className="text-gray-400">Employed</span><span>{record.employment ? 'Yes' : 'No'}</span>
              <span className="text-gray-400">Has business</span><span>{record.has_enterprise ? 'Yes' : 'No'}</span>
              <span className="text-gray-400">Married</span><span>{record.married ? 'Yes' : 'No'}</span>
              <span className="text-gray-400">Times divorced</span><span>{record.times_divorced}</span>
              <span className="text-gray-400">Children</span><span>{record.children_count}</span>
              <span className="text-gray-400">Generation</span><span>{record.generation}</span>
              <span className="text-gray-400">Education</span><span>{record.education_level}/100</span>
              <span className="text-gray-400">Trust in system</span><span>{record.trust_in_system}/100</span>
              {system === 'islam' && (
                <>
                  <span className="text-gray-400">Faith status</span>
                  <span>{record.is_muslim ? 'Muslim (pays zakat)' : 'Non-Muslim (pays jizya)'}</span>
                </>
              )}
            </div>

            <h4 className="font-bold mt-4 mb-2">Life Events</h4>
            <ul className="text-sm space-y-1 max-h-48 overflow-y-auto">
              {record.events.length === 0 && <li className="text-gray-500">Nothing notable yet — a quiet life so far.</li>}
              {record.events.map((ev, i) => (
                <li key={i}>
                  <span className="text-gray-400">Year {ev.year} (age {ev.age}):</span> {ev.text}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-2">Wealth Over Time</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={record.wealthHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                <Line type="monotone" dataKey="wealth" stroke={SYSTEM_COLORS[system]} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
