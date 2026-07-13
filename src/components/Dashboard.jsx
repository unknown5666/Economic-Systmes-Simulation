import React, { useState, useEffect, useCallback, useRef } from 'react';
import ControlPanel from './ControlPanel';
import SystemPanel from './SystemPanel';
import ComparisonView from './ComparisonView';
import ScenarioSelector from './ScenarioSelector';
import AssumptionsPanel from './AssumptionsPanel';
import ReportGenerator from './ReportGenerator';
import AgentInspector from './AgentInspector';
import InsightsPanel from './InsightsPanel';
import { DEFAULT_PARAMETERS } from '../utils/constants';

function cloneDefaultParameters() {
  return JSON.parse(JSON.stringify(DEFAULT_PARAMETERS));
}

function emptyTrackedHistory() {
  return { capitalism: {}, islam: {}, socialism: {} };
}

const TABS = [
  { id: 'live', label: 'Live Dashboard' },
  { id: 'explanation', label: 'Explanation' },
  { id: 'agents', label: 'Agent Stories' },
  { id: 'controls', label: 'Controls' },
  { id: 'assumptions', label: 'Assumptions & Sources' },
];

export default function Dashboard() {
  const [parameters, setParameters] = useState(cloneDefaultParameters);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentYear, setCurrentYear] = useState(0);
  const [metricsHistory, setMetricsHistory] = useState({
    capitalism: {},
    islam: {},
    socialism: {},
  });
  const [trackedHistory, setTrackedHistory] = useState(emptyTrackedHistory);
  const [selectedScenario, setSelectedScenario] = useState('default');
  const [simulationComplete, setSimulationComplete] = useState(false);
  const [activeTab, setActiveTab] = useState('live');

  const workerRef = useRef(null);
  const numYears = parameters.general.num_years;

  useEffect(() => {
    const worker = new Worker(new URL('../engine/simulation.worker.js', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (e) => {
      const { type, year, snapshot, tracked } = e.data;
      if (type === 'progress') {
        setCurrentYear(year);
        setMetricsHistory((prev) => ({
          capitalism: { ...prev.capitalism, [year]: snapshot.capitalism },
          islam: { ...prev.islam, [year]: snapshot.islam },
          socialism: { ...prev.socialism, [year]: snapshot.socialism },
        }));

        if (tracked) {
          setTrackedHistory((prev) => {
            const next = { capitalism: { ...prev.capitalism }, islam: { ...prev.islam }, socialism: { ...prev.socialism } };
            ['capitalism', 'islam', 'socialism'].forEach((sys) => {
              tracked[sys].forEach((agent) => {
                const existing = next[sys][agent.id];
                const wealthHistory = existing ? existing.wealthHistory : [];
                const mergedEvents = existing ? [...existing.events] : [];
                agent.events.forEach((ev) => {
                  if (!mergedEvents.some((e2) => e2.year === ev.year && e2.text === ev.text)) {
                    mergedEvents.push(ev);
                  }
                });
                next[sys][agent.id] = {
                  ...agent,
                  events: mergedEvents,
                  wealthHistory: [...wealthHistory, { year, wealth: agent.wealth }],
                };
              });
            });
            return next;
          });
        }
      } else if (type === 'done') {
        setIsRunning(false);
        setSimulationComplete(true);
      }
    };

    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  const handleStartSimulation = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
    setSimulationComplete(false);
    setCurrentYear(0);
    setMetricsHistory({ capitalism: {}, islam: {}, socialism: {} });
    setTrackedHistory(emptyTrackedHistory());

    workerRef.current.postMessage({
      type: 'start',
      payload: {
        parameters,
        num_agents: parameters.general.num_agents,
        num_years: parameters.general.num_years,
      },
    });
  }, [parameters]);

  const handlePauseSimulation = useCallback(() => {
    if (!isRunning) return;
    if (isPaused) {
      workerRef.current.postMessage({ type: 'resume' });
      setIsPaused(false);
    } else {
      workerRef.current.postMessage({ type: 'pause' });
      setIsPaused(true);
    }
  }, [isRunning, isPaused]);

  const handleResetSimulation = useCallback(() => {
    workerRef.current.postMessage({ type: 'stop' });
    setIsRunning(false);
    setIsPaused(false);
    setCurrentYear(0);
    setSimulationComplete(false);
    setMetricsHistory({ capitalism: {}, islam: {}, socialism: {} });
    setTrackedHistory(emptyTrackedHistory());
  }, []);

  const handleParameterChange = useCallback((system, param, value) => {
    setParameters((prev) => ({
      ...prev,
      [system]: {
        ...prev[system],
        [param]: value,
      },
    }));
  }, []);

  useEffect(() => {
    if (isRunning) {
      handleResetSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parameters]);

  return (
    <div className="dashboard min-h-screen bg-slate-900 text-white p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Systems Simulation Lab</h1>
        <p className="text-gray-400">
          Compare Capitalism, Islam, and Socialism over {numYears.toLocaleString()} years with{' '}
          {parameters.general.num_agents.toLocaleString()} agents. Every parameter below is adjustable — press
          Start after changing anything.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2 mb-6 sticky top-0 z-10 bg-slate-900/95 backdrop-blur py-2 -mx-1 px-1 rounded-lg">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3 text-sm text-gray-400">
          <span>
            Year <span className="text-white font-mono">{currentYear}</span> / {numYears}
          </span>
          <span className={`px-2 py-1 rounded ${isRunning ? (isPaused ? 'bg-yellow-700' : 'bg-green-700') : 'bg-slate-700'}`}>
            {isRunning ? (isPaused ? 'Paused' : 'Running') : 'Idle'}
          </span>
        </div>
      </nav>

      {activeTab === 'controls' && (
        <ControlPanel
          parameters={parameters}
          onParameterChange={handleParameterChange}
          onStart={handleStartSimulation}
          onPause={handlePauseSimulation}
          onReset={handleResetSimulation}
          isRunning={isRunning}
          isPaused={isPaused}
          currentYear={currentYear}
          numYears={numYears}
        />
      )}

      {activeTab === 'assumptions' && <AssumptionsPanel />}

      {activeTab === 'live' && (
        <>
          {!isRunning && currentYear === 0 && (
            <div className="bg-blue-950/40 border border-blue-800 rounded-lg p-4 mb-6 text-sm">
              Head to the <strong>Controls</strong> tab to adjust parameters, then press{' '}
              <strong>Start Simulation</strong> there. Results will appear here live.
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <SystemPanel systemName="capitalism" metrics={metricsHistory.capitalism} currentYear={currentYear} />
            <SystemPanel systemName="islam" metrics={metricsHistory.islam} currentYear={currentYear} />
            <SystemPanel systemName="socialism" metrics={metricsHistory.socialism} currentYear={currentYear} />
          </div>

          <ComparisonView metricsHistory={metricsHistory} maxYear={currentYear} />

          <ScenarioSelector onScenarioSelect={setSelectedScenario} currentScenario={selectedScenario} />

          {simulationComplete && <ReportGenerator metricsHistory={metricsHistory} parameters={parameters} />}
        </>
      )}

      {activeTab === 'explanation' && (
        <InsightsPanel metricsHistory={metricsHistory} parameters={parameters} trackedHistory={trackedHistory} />
      )}

      {activeTab === 'agents' && <AgentInspector trackedHistory={trackedHistory} currentYear={currentYear} />}
    </div>
  );
}
