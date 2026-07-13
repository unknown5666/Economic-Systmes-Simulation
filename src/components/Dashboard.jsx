import React, { useState, useEffect, useCallback, useRef } from 'react';
import ControlPanel from './ControlPanel';
import SystemPanel from './SystemPanel';
import ComparisonView from './ComparisonView';
import ScenarioSelector from './ScenarioSelector';
import AssumptionsPanel from './AssumptionsPanel';
import ReportGenerator from './ReportGenerator';
import { DEFAULT_PARAMETERS } from '../utils/constants';

const NUM_YEARS = 1000;

function cloneDefaultParameters() {
  return JSON.parse(JSON.stringify(DEFAULT_PARAMETERS));
}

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
  const [selectedScenario, setSelectedScenario] = useState('default');
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [simulationComplete, setSimulationComplete] = useState(false);

  const workerRef = useRef(null);

  useEffect(() => {
    const worker = new Worker(new URL('../engine/simulation.worker.js', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (e) => {
      const { type, year, snapshot } = e.data;
      if (type === 'progress') {
        setCurrentYear(year);
        setMetricsHistory((prev) => ({
          capitalism: { ...prev.capitalism, [year]: snapshot.capitalism },
          islam: { ...prev.islam, [year]: snapshot.islam },
          socialism: { ...prev.socialism, [year]: snapshot.socialism },
        }));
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

    workerRef.current.postMessage({
      type: 'start',
      payload: {
        parameters,
        num_agents: parameters.general.num_agents,
        num_years: NUM_YEARS,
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
    <div className="dashboard min-h-screen bg-slate-900 text-white p-6">
      <h1 className="text-4xl font-bold mb-2">Systems Simulation Lab</h1>
      <p className="text-gray-400 mb-6">
        Compare Capitalism, Islam, and Socialism over 1000 years with {parameters.general.num_agents.toLocaleString()} agents
      </p>

      <ControlPanel
        parameters={parameters}
        onParameterChange={handleParameterChange}
        onStart={handleStartSimulation}
        onPause={handlePauseSimulation}
        onReset={handleResetSimulation}
        isRunning={isRunning}
        isPaused={isPaused}
        currentYear={currentYear}
        numYears={NUM_YEARS}
      />

      <button
        onClick={() => setShowAssumptions(!showAssumptions)}
        className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
      >
        {showAssumptions ? 'Hide' : 'Show'} Assumptions & Sources
      </button>

      {showAssumptions && <AssumptionsPanel />}

      <div className="grid grid-cols-3 gap-6 mb-8">
        <SystemPanel systemName="capitalism" metrics={metricsHistory.capitalism} currentYear={currentYear} />
        <SystemPanel systemName="islam" metrics={metricsHistory.islam} currentYear={currentYear} />
        <SystemPanel systemName="socialism" metrics={metricsHistory.socialism} currentYear={currentYear} />
      </div>

      <ComparisonView metricsHistory={metricsHistory} maxYear={currentYear} />

      <ScenarioSelector onScenarioSelect={setSelectedScenario} currentScenario={selectedScenario} />

      {simulationComplete && <ReportGenerator metricsHistory={metricsHistory} parameters={parameters} />}
    </div>
  );
}
