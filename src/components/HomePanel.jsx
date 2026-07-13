import React from 'react';

const SYSTEM_CARDS = [
  {
    name: 'Capitalism',
    colors: 'bg-red-950/40 border-red-800 text-red-400',
    summary:
      'Free markets with private capital. Wealth earns compounding returns — and the richer you are, the better the returns you can access. Welfare exists but erodes as the rich capture policy. Education follows family wealth, so class positions harden across generations. Nation-states periodically clash over resources: elites capture the spoils, everyone else pays.',
  },
  {
    name: 'Democracy',
    colors: 'bg-amber-950/40 border-amber-800 text-amber-400',
    summary:
      'A democratic mixed economy (social democracy). Markets still run production, but progressive taxes, unemployment insurance, public pensions, and public education redistribute opportunity. Elections push policy toward what voters need — while lobbying by the wealthy constantly pulls it back.',
  },
  {
    name: 'Islam',
    colors: 'bg-green-950/40 border-green-800 text-green-400',
    summary:
      'The classical Islamic economic model: zakat (an annual wealth tax on the rich funding a guaranteed minimum for the poor), waqf charitable endowments, prohibition of riba (interest), mandatory inheritance splitting with a charity share, and strong family wealth pooling. Wealth can grow, but a floor holds under everyone.',
  },
  {
    name: 'Socialism',
    colors: 'bg-blue-950/40 border-blue-800 text-blue-400',
    summary:
      'Central planning with equal distribution: all income is pooled and shared equally, which eliminates inequality — at the cost of planning inefficiency, weakened motivation, corruption, and emigration of top performers.',
  },
];

export default function HomePanel({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-3">What is this?</h2>
        <p className="text-gray-300 mb-3">
          This is an <strong>agent-based economic simulator</strong>. It creates four identical societies of
          simulated people ("agents") — each person has an age, wealth, productivity, education, a family, and a
          job — and then runs each society for up to 1,000 years under a different set of economic rules:{' '}
          <strong className="text-red-400">Capitalism</strong>,{' '}
          <strong className="text-amber-400">Democracy</strong> (a democratic welfare state),{' '}
          <strong className="text-green-400">Islam</strong> (the classical zakat/waqf model), and{' '}
          <strong className="text-blue-400">Socialism</strong> (central planning).
        </p>
        <p className="text-gray-300 mb-3">
          People in the simulation work (from the minimum working age until retirement — never past 80), earn,
          consume, save, pay taxes or zakat, marry, divorce, have children, retire on pensions, live through
          economic crashes, pandemics, wars and political unrest, and die. Children inherit their parents' wealth —
          and, depending on the system, their parents' place in society.
        </p>
        <p className="text-gray-300">
          The point is to <strong>watch what each rulebook does to the same population over centuries</strong>:
          who gets rich, who stays poor, how unequal things get, whether a child born poor can ever climb out, and
          what happens to trust, crime, families, and stability along the way.
        </p>
      </div>

      <div className="bg-slate-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-3">The four systems</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SYSTEM_CARDS.map((s) => (
            <div key={s.name} className={`rounded-lg border p-4 ${s.colors.split(' ').slice(0, 2).join(' ')}`}>
              <h3 className={`font-bold mb-2 ${s.colors.split(' ')[2]}`}>{s.name}</h3>
              <p className="text-sm text-gray-300">{s.summary}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-3">How to use it</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-300">
          <li>
            <strong>Pick a scenario (optional):</strong> on the <button onClick={() => onNavigate('live')} className="text-blue-400 underline">Live Dashboard</button>,
            choose a preset like <em>Golden Age of Islam (Khilafa)</em>, <em>Gilded Age Capitalism</em>, or{' '}
            <em>Nordic Social Democracy</em> — it sets every slider to values matching that era.
          </li>
          <li>
            <strong>Adjust anything:</strong> open <button onClick={() => onNavigate('controls')} className="text-blue-400 underline">Controls</button> and
            change any of the ~80 parameters — tax rates, zakat enforcement, lobbying strength, retirement age,
            birth rates, how often wars happen. Nothing is cosmetic; every slider feeds the engine.
          </li>
          <li>
            <strong>Press Start Simulation</strong> (in Controls) and switch to the Live Dashboard to watch all
            four societies evolve year by year.
          </li>
          <li>
            <strong>Read the results:</strong> the <em>Explanation</em> tab turns the numbers into plain language;{' '}
            <em>Agent Stories</em> follows individual people through their whole lives (jobs, marriages,
            businesses, disasters); <em>Assumptions &amp; Sources</em> documents every rule and its limitations.
          </li>
          <li>
            <strong>Export:</strong> when a run finishes, download the full results as CSV or a PDF report from the
            bottom of the Live Dashboard.
          </li>
        </ol>
      </div>

      <div className="bg-slate-800 p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-3">What's the purpose?</h2>
        <p className="text-gray-300 mb-3">
          Arguments about economic systems usually stay abstract. This lab makes them concrete: the same people,
          the same starting wealth, the same disasters — only the rules differ. If capitalism's inequality
          compounds, you'll see the top-10% share climb and mobility die. If zakat and waqf really hold a floor
          under the poor, you'll see the poverty line hold through crises. If central planning's inefficiencies
          compound, you'll watch them.
        </p>
        <p className="text-gray-300">
          <strong>It is a thought experiment, not a prophecy.</strong> Every assumption is simplified, visible,
          and adjustable — if you disagree with one, change the slider and see how much it matters. That's the
          whole point.
        </p>
      </div>
    </div>
  );
}
