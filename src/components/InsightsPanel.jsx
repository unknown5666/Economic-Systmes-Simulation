import React, { useMemo } from 'react';
import { SYSTEMS } from '../utils/constants';

const SYSTEM_LABELS = { capitalism: 'Capitalism', democracy: 'Democracy', islam: 'Islam', socialism: 'Socialism' };
const SYSTEM_COLORS = Object.fromEntries(SYSTEMS.map((s) => [s.key, s.color]));

function pct(v) {
  return `${(v * 100).toFixed(1)}%`;
}

function money(v) {
  return `$${Math.round(v).toLocaleString()}`;
}

// What "best for people" means here: each metric from the final simulated
// year, weighted by how directly it affects ordinary lives. Weights sum to 1.
// `label` is used in the weight legend; `prose` is the lowercase phrase used
// inside generated sentences.
const WINNER_METRICS = [
  { key: 'poverty_rate', label: 'Poverty rate', prose: 'poverty rate', weight: 0.18, higherIsBetter: false, fmt: pct },
  { key: 'gdp_per_capita', label: 'Average wealth', prose: 'average wealth', weight: 0.14, higherIsBetter: true, fmt: money },
  { key: 'social_stability', label: 'Social stability', prose: 'social stability', weight: 0.12, higherIsBetter: true, fmt: pct },
  { key: 'crime_rate', label: 'Crime rate', prose: 'crime rate', weight: 0.1, higherIsBetter: false, fmt: pct },
  { key: 'gini', label: 'Inequality (Gini)', prose: 'inequality (Gini)', weight: 0.1, higherIsBetter: false, fmt: (v) => v.toFixed(2) },
  { key: 'healthcare_access', label: 'Healthcare access', prose: 'healthcare access', weight: 0.1, higherIsBetter: true, fmt: pct },
  { key: 'unemployment_rate', label: 'Unemployment', prose: 'unemployment', weight: 0.08, higherIsBetter: false, fmt: pct },
  { key: 'education_level', label: 'Education level', prose: 'education level', weight: 0.07, higherIsBetter: true, fmt: (v) => v.toFixed(2) },
  {
    key: 'mobility',
    label: 'Born-poor-stay-poor link',
    prose: 'the born-poor-stay-poor link',
    weight: 0.06,
    higherIsBetter: false,
    fmt: (v) => v.toFixed(2),
  },
  { key: 'population_growth', label: 'Population survival', prose: 'population survival', weight: 0.05, higherIsBetter: true, fmt: (v) => `${v.toFixed(2)}×` },
];

// The metric where a system fell furthest behind its rivals: lowest
// normalized score, ties broken toward the more important metric.
function worstMetric(entry) {
  const worst = entry.contributions.reduce((a, b) =>
    b.normalized < a.normalized || (b.normalized === a.normalized && b.weight > a.weight) ? b : a
  );
  return worst.normalized < 0.5 ? worst : null;
}

// Rank the four systems on a 0-100 wellbeing score built from their
// final-year metrics, normalized against each other (min-max per metric).
function computeRanking(metricsHistory) {
  const finals = {};
  for (const key of Object.keys(SYSTEM_LABELS)) {
    const history = metricsHistory[key] || {};
    const years = Object.keys(history).map(Number).sort((a, b) => a - b);
    if (years.length < 2) continue;
    const first = history[years[0]];
    const last = history[years[years.length - 1]];
    finals[key] = {
      ...last,
      population_growth: first.population > 0 ? last.population / first.population : 0,
    };
  }

  const keys = Object.keys(finals);
  if (keys.length < 2) return null;

  const ranking = keys.map((key) => ({ key, score: 0, contributions: [], final: finals[key] }));

  for (const metric of WINNER_METRICS) {
    const values = keys.map((k) => finals[k][metric.key] ?? 0);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min;
    for (const entry of ranking) {
      const raw = finals[entry.key][metric.key] ?? 0;
      let normalized = span === 0 ? 0.5 : (raw - min) / span;
      if (!metric.higherIsBetter) normalized = 1 - normalized;
      entry.score += normalized * metric.weight;
      entry.contributions.push({ ...metric, raw, normalized });
    }
  }

  for (const entry of ranking) {
    entry.score = Math.round(entry.score * 100);
    entry.collapsed = entry.final.population < 10;
    entry.contributions.sort((a, b) => b.normalized * b.weight - a.normalized * a.weight);
  }

  // A society that died out can't win, whatever its per-capita numbers say.
  ranking.sort((a, b) => (a.collapsed !== b.collapsed ? (a.collapsed ? 1 : -1) : b.score - a.score));
  return ranking;
}

function buildVerdict(ranking) {
  const winner = ranking[0];
  const runnerUp = ranking[1];
  const name = SYSTEM_LABELS[winner.key];

  const strengths = winner.contributions.filter((c) => c.normalized >= 0.5).slice(0, 3);
  const weakness = worstMetric(winner);

  const parts = [];
  parts.push(
    `With the current parameters, ${name} delivered the best overall life for its people, scoring ` +
      `${winner.score}/100 against ${runnerUp.score}/100 for second-place ${SYSTEM_LABELS[runnerUp.key]}.`
  );
  if (strengths.length > 0) {
    parts.push(
      `It won mainly on ${strengths
        .map((s) => `${s.prose} (${s.fmt(s.raw)})`)
        .join(', ')} — the areas where it beat or matched every rival.`
    );
  }
  if (weakness) {
    parts.push(`Its weakest point relative to the others was ${weakness.prose}, ending at ${weakness.fmt(weakness.raw)}.`);
  }
  return parts.join(' ');
}

function loserNote(entry) {
  if (entry.collapsed) {
    return `Its population effectively collapsed (${entry.final.population.toLocaleString()} people left), so no per-person metric can redeem it.`;
  }
  const worst = worstMetric(entry);
  return worst
    ? `Fell furthest behind on ${worst.prose}, at ${worst.fmt(worst.raw)}.`
    : 'A close, balanced runner-up across the board.';
}

function WinnerSection({ ranking }) {
  if (!ranking) return null;
  const winner = ranking[0];

  return (
    <div className="mb-8">
      <div
        className="rounded-lg p-5 mb-4 border"
        style={{ borderColor: SYSTEM_COLORS[winner.key], backgroundColor: `${SYSTEM_COLORS[winner.key]}14` }}
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🏆</span>
          <h3 className="text-2xl font-bold" style={{ color: SYSTEM_COLORS[winner.key] }}>
            Winner: {SYSTEM_LABELS[winner.key]}
          </h3>
        </div>
        <p className="text-sm text-gray-200">{buildVerdict(ranking)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-3">
        {ranking.map((entry, i) => (
          <div key={entry.key} className="bg-slate-900/60 rounded-lg p-4">
            <div className="flex items-baseline justify-between mb-1">
              <span className="font-bold" style={{ color: SYSTEM_COLORS[entry.key] }}>
                #{i + 1} {SYSTEM_LABELS[entry.key]}
              </span>
              <span className="text-xl font-bold">{entry.score}</span>
            </div>
            <div className="h-2 bg-slate-700 rounded overflow-hidden mb-2">
              <div
                className="h-full rounded"
                style={{ width: `${entry.score}%`, backgroundColor: SYSTEM_COLORS[entry.key] }}
              />
            </div>
            <p className="text-xs text-gray-400">{loserNote(entry)}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500">
        The score is a weighted mix of final-year outcomes, normalized across the four systems:{' '}
        {WINNER_METRICS.map((m) => `${m.label} ${Math.round(m.weight * 100)}%`).join(', ')}. Change the
        parameters and a different system can win — that is the point of the simulator.
      </p>
    </div>
  );
}

function trendWord(delta, goodDirection = 'down') {
  if (Math.abs(delta) < 0.005) return 'stayed roughly flat';
  const rose = delta > 0;
  const label = rose ? 'rose' : 'fell';
  const isGood = goodDirection === 'down' ? !rose : rose;
  return `${label} ${isGood ? '(a positive sign)' : '(a warning sign)'}`;
}

function buildSystemStory(systemKey, metricsHistory, parameters, trackedHistory) {
  const history = metricsHistory[systemKey] || {};
  const years = Object.keys(history).map(Number).sort((a, b) => a - b);
  if (years.length < 2) return null;

  const first = history[years[0]];
  const last = history[years[years.length - 1]];
  const params = parameters[systemKey];
  const general = parameters.general;

  const lines = [];

  lines.push(
    `Population went from ${first.population.toLocaleString()} to ${last.population.toLocaleString()} people over ` +
      `${years[years.length - 1]} years, averaging about ${general.avg_children_per_family.toFixed(1)} children per ` +
      `family and a base mortality rate of ${pct(general.base_mortality_rate)} per year.`
  );

  lines.push(
    `Wealth inequality (Gini) went from ${first.gini.toFixed(2)} to ${last.gini.toFixed(2)} — it ${trendWord(
      last.gini - first.gini
    )}.`
  );

  lines.push(
    `The poverty rate ${trendWord(last.poverty_rate - first.poverty_rate)}, moving from ${pct(
      first.poverty_rate
    )} to ${pct(last.poverty_rate)} of the population.`
  );

  lines.push(
    `Crime rate — modeled here as rising with poverty and inequality and easing with social trust — ended at ` +
      `${pct(last.crime_rate)} (started at ${pct(first.crime_rate)}).`
  );

  lines.push(
    `${pct(last.marriage_rate)} of adults were married by the end, with a lifetime divorce rate of ${pct(
      last.divorce_rate
    )}, reflecting the ${pct(general.marriage_success_rate)} chance a marriage survives any given year.`
  );

  if (systemKey === 'capitalism') {
    lines.push(
      `Capital compounded at ${pct(params.interest_rate)} a year — up to ${pct(
        params.interest_rate * (1 + params.wealthy_return_bonus)
      )} for the wealthiest, since better investments come with wealth — while ${pct(
        params.tax_evasion_rate
      )} of taxes went uncollected through evasion. By year ${years[years.length - 1]}, the top 10% held ` +
        `${last.top_10_share.toFixed(1)}% of all wealth versus the bottom 50%'s ${last.bottom_50_share.toFixed(1)}%.`
    );
    lines.push(
      `A child's education tracked family wealth at ${pct(params.education_wealth_link)} strength, and policy ` +
        `capture eroded welfare as the top 10% grew richer — the intergenerational mobility figure of ` +
        `${last.mobility.toFixed(2)} means being born poor largely decided staying poor. Every ` +
        `${params.resource_competition_interval} years, nation-states fought over resources: the elite gained ` +
        `${pct(params.war_spoils_rate)} while everyone else lost ${pct(params.war_cost_rate)}.`
    );
  }
  if (systemKey === 'democracy') {
    lines.push(
      `Progressive taxes ran from ${pct(params.base_tax_rate)} at the bottom to ${pct(params.top_tax_rate)} at ` +
        `the top, funding welfare that replaced ${pct(params.welfare_replacement_rate)} of the poverty gap, ` +
        `unemployment insurance at ${pct(params.unemployment_insurance_rate)} of the base wage, and a public ` +
        `pension of ${pct(params.pension_replacement_rate)} of the base wage. By the end, the top 10% held ` +
        `${last.top_10_share.toFixed(1)}% of wealth versus ${last.bottom_50_share.toFixed(1)}% for the bottom 50%.`
    );
    lines.push(
      `Elections every ${params.election_interval} years pushed policy toward voters when inequality or distrust ` +
        `climbed (responsiveness ${pct(params.democratic_responsiveness)}), while lobbying (strength ` +
        `${pct(params.lobbying_strength)}) pulled it back toward the wealthy — the permanent tug-of-war of ` +
        `democratic policy-making.`
    );
  }
  if (systemKey === 'islam') {
    lines.push(
      `Zakat (a ${pct(params.zakat_rate)} wealth tax above a $${params.nisab_threshold.toLocaleString()} threshold) was ` +
        `collected at ${pct(params.zakat_enforcement_rate)} enforcement, funding a guaranteed minimum income of ` +
        `$${params.guaranteed_minimum.toLocaleString()}. Non-Muslims (${pct(
          params.non_muslim_population_share
        )} of the population) paid jizya at ${pct(params.jizya_rate)} instead. By the end, the top 10% held ` +
        `${last.top_10_share.toFixed(1)}% of wealth versus ${last.bottom_50_share.toFixed(1)}% for the bottom 50%.`
    );
  }
  if (systemKey === 'socialism') {
    lines.push(
      `Central planning lost ${pct(params.inefficiency_loss_rate)} of income to inefficiency and ${pct(
        params.corruption_rate
      )} of wealth to corruption every year, while the highest performers faced a ${pct(
        params.brain_drain_rate
      )} chance of leaving every ${params.brain_drain_interval} years. Wealth ended almost equal by design: top 10% ` +
        `held ${last.top_10_share.toFixed(1)}% versus ${last.bottom_50_share.toFixed(1)}% for the bottom 50%.`
    );
  }

  const conflict = parameters.political_conflict;
  lines.push(
    `Political conflict had a ${pct(conflict.conflict_probability)} chance of erupting each year (at least ` +
      `${conflict.conflict_min_gap_years} years apart), each time wiping out ${pct(
        conflict.conflict_severity
      )} of wealth and ${conflict.conflict_trust_loss} points of trust in the system.`
  );

  const tracked = trackedHistory[systemKey] || {};
  const agentsWithEvents = Object.values(tracked).filter((a) => a.events && a.events.length > 0);
  if (agentsWithEvents.length > 0) {
    const example = agentsWithEvents.reduce((a, b) => (b.events.length > a.events.length ? b : a));
    const highlight = example.events
      .slice(-3)
      .map((e) => `year ${e.year} at age ${e.age}: ${e.text.toLowerCase()}`)
      .join('; ');
    lines.push(`For example, Agent #${example.id} experienced: ${highlight}.`);
  }

  return lines;
}

export default function InsightsPanel({ metricsHistory, parameters, trackedHistory }) {
  const stories = useMemo(
    () => ({
      capitalism: buildSystemStory('capitalism', metricsHistory, parameters, trackedHistory),
      democracy: buildSystemStory('democracy', metricsHistory, parameters, trackedHistory),
      islam: buildSystemStory('islam', metricsHistory, parameters, trackedHistory),
      socialism: buildSystemStory('socialism', metricsHistory, parameters, trackedHistory),
    }),
    [metricsHistory, parameters, trackedHistory]
  );

  const ranking = useMemo(() => computeRanking(metricsHistory), [metricsHistory]);

  const hasAnyStory = Object.values(stories).some(Boolean);

  if (!hasAnyStory) {
    return (
      <div className="bg-slate-800 p-6 rounded-lg mb-8 text-gray-400">
        Run the simulation for at least a couple of years to get a plain-language explanation of what happened.
      </div>
    );
  }

  return (
    <div className="bg-slate-800 p-6 rounded-lg mb-8 shadow-lg">
      <h2 className="text-2xl font-bold mb-2">What Actually Happened (In Plain Words)</h2>
      <p className="text-sm text-gray-400 mb-6">
        This is an automatically generated, non-technical explanation of the numbers above — what changed, and which
        parameters most plausibly caused it.
      </p>

      <WinnerSection ranking={ranking} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(stories).map(([key, lines]) =>
          lines ? (
            <div key={key} className="bg-slate-900/60 rounded-lg p-4">
              <h3 className="font-bold text-lg mb-2">{SYSTEM_LABELS[key]}</h3>
              <ul className="text-sm space-y-3 list-disc list-inside">
                {lines.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}
