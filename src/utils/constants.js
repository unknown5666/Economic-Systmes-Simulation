// Single source of truth for the simulated systems: order, labels, chart
// colors. UI components iterate this instead of hard-coding system names.
export const SYSTEMS = [
  { key: 'capitalism', label: 'Capitalism', color: '#ef4444' },
  { key: 'democracy', label: 'Democracy', color: '#f59e0b' },
  { key: 'islam', label: 'Islam', color: '#22c55e' },
  { key: 'socialism', label: 'Socialism', color: '#3b82f6' },
];

export const DEFAULT_PARAMETERS = {
  capitalism: {
    base_wage: 40000,
    interest_rate: 0.05,
    // The wealthy get access to better investment vehicles (private equity,
    // hedge funds, favorable credit) — their capital compounds faster than
    // a retail saver's. This is the engine of "rich get richer".
    wealthy_return_bonus: 1.0,
    income_tax_rate: 0.30,
    capital_gains_tax: 0.20,
    tax_evasion_rate: 0.35,
    baseline_unemployment: 0.05,
    crisis_unemployment_bonus: 0.10,
    wealth_threshold: 500000,
    min_venture_capital: 50000,
    innovation_rate: 0.02,
    regulatory_capture_interval: 20,
    regulatory_capture_discount: 0.02,
    welfare_replacement_rate: 0.6,
    debt_interest_rate: 0.12,
    debt_default_threshold: 0.5,
    debt_default_loss: 0.5,
    // Share of an income shortfall the poor must borrow to survive
    // (payday loans, credit cards) — feeds the debt trap.
    poverty_borrowing_share: 0.5,
    high_gini_threshold: 0.60,
    high_gini_productivity_penalty: 0.02,
    // How strongly a child's education tracks parental wealth (private
    // schools, tutors, legacy admissions). Near 1 = born poor, stay poor.
    education_wealth_link: 0.75,
    // Policy capture: the richer the top 10%, the more policy tilts their
    // way — welfare erodes and effective taxes on the rich drift down.
    policy_capture_strength: 0.5,
    // Nation-state resource competition: capitalist states periodically
    // fight (militarily or economically) over markets and resources.
    // Elites capture the spoils; costs and casualties fall on everyone else.
    resource_competition_interval: 15,
    war_spoils_rate: 0.06,
    war_cost_rate: 0.05,
    war_casualty_rate: 0.005,
    // Pension: payroll-funded, modest replacement (private savings expected
    // to fill the gap — which the poor don't have).
    pension_contribution_rate: 0.06,
    pension_replacement_rate: 0.40,
  },

  democracy: {
    base_wage: 40000,
    interest_rate: 0.04,
    wealthy_return_bonus: 0.25,
    // Progressive taxation: effective rate climbs from base toward top as
    // income rises above the base wage.
    base_tax_rate: 0.25,
    top_tax_rate: 0.50,
    tax_evasion_rate: 0.15,
    baseline_unemployment: 0.06,
    welfare_replacement_rate: 0.80,
    unemployment_insurance_rate: 0.60,
    min_venture_capital: 50000,
    innovation_rate: 0.018,
    // Elections every N years: if inequality or distrust is high, policy
    // shifts toward redistribution; lobbying by the wealthy pushes back.
    election_interval: 4,
    democratic_responsiveness: 0.5,
    lobbying_strength: 0.3,
    corruption_rate: 0.02,
    // Share of collected taxes returned to citizens as universally shared
    // public services (healthcare, education, infrastructure). This is what
    // separates a welfare state from taxes disappearing into a void.
    public_services_return: 0.6,
    // Public education weakens the parental-wealth link.
    education_wealth_link: 0.25,
    pension_contribution_rate: 0.15,
    pension_replacement_rate: 0.60,
  },

  islam: {
    base_wage: 40000,
    profit_share_rate: 0.03,
    zakat_rate: 0.025,
    nisab_threshold: 50000,
    guaranteed_minimum: 10000,
    zakat_enforcement_rate: 0.95,
    waqf_participation_rate: 0.075,
    waqf_donation_share: 0.10,
    waqf_to_poor_share: 0.60,
    waqf_to_infrastructure_share: 0.40,
    family_pooling_rate: 0.20,
    family_pooling_support_share: 0.5,
    riba_evasion_rate: 0.20,
    riba_evasion_bonus_rate: 0.04,
    inheritance_charity_share: 0.33,
    non_muslim_population_share: 0.10,
    jizya_rate: 0.025,
    jizya_exemption_below_poverty: true,
    // Madrasa/waqf-funded education reduced (but didn't erase) the
    // advantage of wealthy families.
    education_wealth_link: 0.35,
  },

  socialism: {
    base_wage: 40000,
    inefficiency_loss_rate: 0.20,
    motivation_penalty_interval: 20,
    motivation_penalty_rate: 0.10,
    innovation_rate_multiplier: 0.5,
    min_venture_capital: 50000,
    venture_return_rate: 0.05,
    corruption_rate: 0.10,
    brain_drain_rate: 0.05,
    brain_drain_interval: 20,
    central_planning_error_loss: 0.10,
    leveling_threshold_multiplier: 1.2,
    leveling_confiscation_rate: 0.5,
    // Universal state education nearly severs the parental-wealth link.
    education_wealth_link: 0.10,
  },

  political_conflict: {
    conflict_probability: 0.03,
    conflict_severity: 0.15,
    conflict_trust_loss: 15,
    conflict_mortality_bonus: 0.03,
    conflict_unemployment_bonus: 0.08,
    conflict_min_gap_years: 5,
  },

  general: {
    num_agents: 1000,
    num_years: 1000,
    initial_gini: 0.65,
    poverty_line: 20000,
    // Nobody works before this age or after retirement_age (hard-capped at
    // 80 in the engine regardless of the slider).
    min_working_age: 18,
    retirement_age: 65,
    crime_rate_base: 0.03,
    crime_poverty_weight: 0.25,
    crime_inequality_weight: 0.15,
    crime_trust_relief_weight: 0.10,
    resource_depletion_divisor: 1000,
    baseline_resources: 100,
    social_stability_weights: { trust: 0.4, crime: 0.4, family: 0.2 },
    consumption_rate: 0.75,
    avg_children_per_family: 2.1,
    base_mortality_rate: 0.01,
    marriage_rate: 0.12,
    marriage_success_rate: 0.85,
    divorce_trust_penalty: 8,
  },
};

export const CRISES = [
  { year: 40, type: 'economic_crash', severity: 0.20 },
  { year: 60, type: 'pandemic', severity: 0.05 },
  { year: 80, type: 'economic_crash', severity: 0.25 },
  { year: 100, type: 'climate_disaster', severity: 0.30 },
  { year: 120, type: 'war_conflict', severity: 0.15 },
  { year: 140, type: 'pandemic', severity: 0.08 },
  { year: 150, type: 'tech_displacement', severity: 0.40 },
  { year: 160, type: 'economic_crash', severity: 0.20 },
];

// Scenario presets: named bundles of parameter overrides applied on top of
// DEFAULT_PARAMETERS. Each `overrides` object is deep-merged section by
// section, so a preset only needs to list what it changes.
export const SCENARIO_PRESETS = [
  {
    id: 'default',
    label: 'Default Parameters',
    description: 'The baseline assumptions listed in Assumptions & Sources — a reasonable modern-era starting point for all four systems.',
    overrides: {},
  },
  {
    id: 'islam_golden_age',
    label: 'Golden Age of Islam (Khilafa, 750–1258)',
    description:
      'Abbasid-era settings: strong zakat collection, flourishing waqf endowments funding schools and hospitals, large protected non-Muslim population paying a light jizya, strong family structures and high birth rates.',
    overrides: {
      islam: {
        zakat_enforcement_rate: 0.85,
        waqf_participation_rate: 0.25,
        waqf_donation_share: 0.15,
        non_muslim_population_share: 0.35,
        jizya_rate: 0.015,
        guaranteed_minimum: 12000,
        family_pooling_rate: 0.35,
        family_pooling_support_share: 0.6,
        education_wealth_link: 0.30,
        riba_evasion_rate: 0.10,
      },
      general: {
        avg_children_per_family: 2.6,
        marriage_rate: 0.20,
        marriage_success_rate: 0.95,
      },
    },
  },
  {
    id: 'gilded_age',
    label: 'Gilded Age Capitalism (1870–1900)',
    description:
      'Pre-regulation capitalism: almost no income tax, no welfare state, rampant evasion, robber-baron returns on capital, education fully gated by family wealth, and aggressive resource competition between powers.',
    overrides: {
      capitalism: {
        income_tax_rate: 0.05,
        capital_gains_tax: 0.02,
        tax_evasion_rate: 0.50,
        welfare_replacement_rate: 0.05,
        interest_rate: 0.08,
        wealthy_return_bonus: 0.8,
        education_wealth_link: 0.95,
        policy_capture_strength: 0.85,
        baseline_unemployment: 0.08,
        pension_replacement_rate: 0.05,
        war_spoils_rate: 0.10,
        resource_competition_interval: 10,
      },
    },
  },
  {
    id: 'nordic_democracy',
    label: 'Nordic Social Democracy',
    description:
      'High-trust democratic welfare state: steep progressive taxes, generous safety net and pensions, nearly free public education, weak lobbying, minimal corruption.',
    overrides: {
      democracy: {
        top_tax_rate: 0.60,
        base_tax_rate: 0.30,
        tax_evasion_rate: 0.08,
        welfare_replacement_rate: 0.90,
        unemployment_insurance_rate: 0.75,
        lobbying_strength: 0.10,
        corruption_rate: 0.01,
        education_wealth_link: 0.10,
        pension_replacement_rate: 0.70,
        democratic_responsiveness: 0.7,
      },
    },
  },
  {
    id: 'soviet_socialism',
    label: 'Soviet-Style Socialism (1950–1980)',
    description:
      'Command economy under heavy bureaucracy: large planning losses, systemic corruption, recurring shortages from planning errors, and persistent emigration of skilled workers.',
    overrides: {
      socialism: {
        inefficiency_loss_rate: 0.30,
        corruption_rate: 0.15,
        brain_drain_rate: 0.08,
        brain_drain_interval: 15,
        central_planning_error_loss: 0.15,
        leveling_confiscation_rate: 0.8,
        motivation_penalty_rate: 0.15,
      },
    },
  },
  {
    id: 'modern_mixed',
    label: 'Modern Mixed Economies (2000s)',
    description:
      'Today-ish settings: moderate taxes and welfare in capitalism, functioning but lobbied democracy, partial zakat enforcement, reformed market socialism.',
    overrides: {
      capitalism: {
        tax_evasion_rate: 0.25,
        welfare_replacement_rate: 0.5,
        policy_capture_strength: 0.6,
        education_wealth_link: 0.6,
      },
      democracy: {
        lobbying_strength: 0.45,
        welfare_replacement_rate: 0.7,
      },
      islam: {
        zakat_enforcement_rate: 0.6,
      },
      socialism: {
        inefficiency_loss_rate: 0.15,
        corruption_rate: 0.08,
        innovation_rate_multiplier: 0.7,
      },
      general: {
        avg_children_per_family: 1.8,
      },
    },
  },
];
