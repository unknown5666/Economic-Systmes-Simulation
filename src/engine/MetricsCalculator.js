function calculate_correlation(xs, ys) {
  const n = xs.length;
  if (n < 2) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    cov += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }
  if (varX === 0 || varY === 0) return 0;
  return cov / Math.sqrt(varX * varY);
}

export const MetricsCalculator = {
  gini_coefficient: (agents) => {
    const sorted_wealth = agents.map((a) => Math.max(0, a.wealth)).sort((a, b) => a - b);
    const n = sorted_wealth.length;
    const total = sorted_wealth.reduce((a, b) => a + b, 0);
    if (total === 0) return 0;
    const sum_diff = sorted_wealth.reduce((sum, w, i) => sum + (2 * (i + 1) - n - 1) * w, 0);
    return sum_diff / (n * total);
  },

  // Adults only: children have no income by design, so counting them would
  // just re-measure the birth rate.
  poverty_rate: (agents, poverty_line) => {
    const adults = agents.filter((a) => a.age >= 18);
    if (adults.length === 0) return 0;
    const poor = adults.filter((a) => a.income < poverty_line).length;
    return poor / adults.length;
  },

  life_expectancy: (agents) => {
    if (agents.length === 0) return 0;
    return agents.reduce((sum, a) => sum + a.age, 0) / agents.length;
  },

  social_stability: (agents, poverty_line, weights) => {
    if (agents.length === 0) return 0;
    const avg_trust = agents.reduce((sum, a) => sum + Math.max(0, Math.min(100, a.trust_in_system)), 0) / agents.length;
    const crime_proxy = agents.filter((a) => a.age >= 18 && a.age < 65 && a.income < poverty_line).length / agents.length;
    const family_stability = agents.filter((a) => a.family_size >= 3).length / agents.length;

    return (avg_trust / 100) * weights.trust + (1 - crime_proxy) * weights.crime + family_stability * weights.family;
  },

  crime_rate: (agents, poverty_rate, gini, params) => {
    if (agents.length === 0) return 0;
    const avg_trust = agents.reduce((sum, a) => sum + Math.max(0, Math.min(100, a.trust_in_system)), 0) / agents.length;
    const trust_relief = (avg_trust / 100) * params.crime_trust_relief_weight;
    const rate =
      params.crime_rate_base +
      poverty_rate * params.crime_poverty_weight +
      gini * params.crime_inequality_weight -
      trust_relief;
    return Math.max(0, Math.min(1, rate));
  },

  marriage_rate: (agents) => {
    if (agents.length === 0) return 0;
    const eligible = agents.filter((a) => a.age >= 20);
    if (eligible.length === 0) return 0;
    return eligible.filter((a) => a.married).length / eligible.length;
  },

  divorce_rate: (agents) => {
    if (agents.length === 0) return 0;
    const everMarried = agents.filter((a) => a.married || a.times_divorced > 0);
    if (everMarried.length === 0) return 0;
    return everMarried.filter((a) => a.times_divorced > 0).length / everMarried.length;
  },

  avg_children_per_agent: (agents) => {
    if (agents.length === 0) return 0;
    return agents.reduce((sum, a) => sum + a.children.length, 0) / agents.length;
  },

  gdp_per_capita: (agents) => {
    if (agents.length === 0) return 0;
    const total_wealth = agents.reduce((sum, a) => sum + a.wealth, 0);
    return total_wealth / agents.length;
  },

  top_10_percent_wealth_share: (agents) => {
    const sorted = [...agents].sort((a, b) => b.wealth - a.wealth);
    const top_10 = sorted.slice(0, Math.ceil(sorted.length * 0.1));
    const top_10_wealth = top_10.reduce((sum, a) => sum + a.wealth, 0);
    const total_wealth = agents.reduce((sum, a) => sum + a.wealth, 0);
    return total_wealth === 0 ? 0 : (top_10_wealth / total_wealth) * 100;
  },

  bottom_50_percent_wealth_share: (agents) => {
    const sorted = [...agents].sort((a, b) => a.wealth - b.wealth);
    const bottom_50 = sorted.slice(0, Math.ceil(sorted.length * 0.5));
    const bottom_50_wealth = bottom_50.reduce((sum, a) => sum + a.wealth, 0);
    const total_wealth = agents.reduce((sum, a) => sum + a.wealth, 0);
    return total_wealth === 0 ? 0 : (bottom_50_wealth / total_wealth) * 100;
  },

  intergenerational_mobility: (agents) => {
    const with_parents = agents.filter((a) => a.inheritance_received > 0);
    if (with_parents.length < 2) return 0.5;
    return calculate_correlation(
      with_parents.map((a) => a.inheritance_received),
      with_parents.map((a) => a.wealth)
    );
  },

  // Working-age only: children and retirees aren't "unemployed", they're
  // out of the labor force.
  unemployment_rate: (agents) => {
    const workforce = agents.filter((a) => a.age >= 18 && a.age <= 64);
    if (workforce.length === 0) return 0;
    const unemployed = workforce.filter((a) => a.employment === false).length;
    return unemployed / workforce.length;
  },

  healthcare_access: (agents, poverty_line) => {
    if (agents.length === 0) return 0;
    const with_access = agents.filter((a) => a.wealth > poverty_line * 0.5).length;
    return with_access / agents.length;
  },

  education_level: (agents) => {
    if (agents.length === 0) return 0;
    return agents.reduce((sum, a) => sum + a.education_level, 0) / agents.length;
  },

  resource_depletion: (agents, year, baseline_resources, divisor) => {
    if (agents.length === 0) return baseline_resources;
    const consumption_rate = agents.reduce((sum, a) => sum + a.consumption, 0) / agents.length / divisor;
    return Math.max(0, baseline_resources - consumption_rate * year);
  },

  calculate_all: (agents, generalParams, year) => {
    const poverty_line = generalParams.poverty_line;
    const gini = MetricsCalculator.gini_coefficient(agents);
    const poverty_rate = MetricsCalculator.poverty_rate(agents, poverty_line);
    return {
      year,
      population: agents.length,
      gini,
      poverty_rate,
      life_expectancy: MetricsCalculator.life_expectancy(agents),
      social_stability: MetricsCalculator.social_stability(agents, poverty_line, generalParams.social_stability_weights),
      gdp_per_capita: MetricsCalculator.gdp_per_capita(agents),
      top_10_share: MetricsCalculator.top_10_percent_wealth_share(agents),
      bottom_50_share: MetricsCalculator.bottom_50_percent_wealth_share(agents),
      mobility: MetricsCalculator.intergenerational_mobility(agents),
      unemployment_rate: MetricsCalculator.unemployment_rate(agents),
      healthcare_access: MetricsCalculator.healthcare_access(agents, poverty_line),
      education_level: MetricsCalculator.education_level(agents),
      crime_rate: MetricsCalculator.crime_rate(agents, poverty_rate, gini, generalParams),
      marriage_rate: MetricsCalculator.marriage_rate(agents),
      divorce_rate: MetricsCalculator.divorce_rate(agents),
      avg_children: MetricsCalculator.avg_children_per_agent(agents),
      resource_depletion: MetricsCalculator.resource_depletion(
        agents,
        year,
        generalParams.baseline_resources,
        generalParams.resource_depletion_divisor
      ),
    };
  },
};
