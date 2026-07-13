import React, { useMemo } from 'react';

const SYSTEM_LABELS = { capitalism: 'Capitalism', democracy: 'Democracy', islam: 'Islam', socialism: 'Socialism' };

function pct(v) {
  return `${(v * 100).toFixed(1)}%`;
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
