import { SimulationEngine } from './SimulationEngine.js';

let engine = null;
let running = false;
let paused = false;
let resumeResolve = null;

function waitWhilePaused() {
  return new Promise((resolve) => {
    const check = () => {
      if (!paused) {
        resolve();
      } else {
        resumeResolve = () => resolve();
      }
    };
    check();
  });
}

function trackedSnapshot() {
  return {
    capitalism: engine.get_tracked_agents('capitalism'),
    democracy: engine.get_tracked_agents('democracy'),
    islam: engine.get_tracked_agents('islam'),
    socialism: engine.get_tracked_agents('socialism'),
  };
}

async function runLoop(num_years) {
  const initialSnapshot = engine.calculate_metrics(0);
  postMessage({ type: 'progress', year: 0, snapshot: initialSnapshot, tracked: trackedSnapshot() });

  for (let year = 1; year <= num_years && running; year++) {
    if (paused) await waitWhilePaused();
    if (!running) break;

    engine.step_year_capitalism(year);
    engine.step_year_democracy(year);
    engine.step_year_islam(year);
    engine.step_year_socialism(year);
    const snapshot = engine.calculate_metrics(year);

    postMessage({ type: 'progress', year, snapshot, tracked: trackedSnapshot() });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  if (running) postMessage({ type: 'done' });
}

self.onmessage = async (e) => {
  const { type, payload } = e.data;

  if (type === 'start') {
    engine = new SimulationEngine(payload.parameters, payload.num_agents);
    running = true;
    paused = false;
    runLoop(payload.num_years);
  } else if (type === 'pause') {
    paused = true;
  } else if (type === 'resume') {
    paused = false;
    if (resumeResolve) {
      resumeResolve();
      resumeResolve = null;
    }
  } else if (type === 'stop') {
    running = false;
    paused = false;
    if (resumeResolve) {
      resumeResolve();
      resumeResolve = null;
    }
  }
};
