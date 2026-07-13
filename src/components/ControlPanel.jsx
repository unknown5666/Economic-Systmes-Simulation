import React, { useState } from 'react';

function pct(v) {
  return `${(v * 100).toFixed(1)}%`;
}
function money(v) {
  return `$${Number(v).toLocaleString()}`;
}
function num(v) {
  return `${Math.round(v)}`;
}

// Every slider needed a `format` and a `desc` (plain-English explanation of
// what the number means and what happens when you move it) because the
// whole point of this panel is that nothing is a mystery input.
const FIELD_DEFS = {
  capitalism: [
    { key: 'base_wage', label: 'Base Wage', min: 10000, max: 100000, step: 1000, format: money, desc: 'Typical yearly wage for an average-productivity worker before tax.' },
    { key: 'interest_rate', label: 'Interest Rate on Wealth', min: 0, max: 0.15, step: 0.005, format: pct, desc: 'Annual return the wealthy earn just from holding capital. Higher = wealth compounds faster.' },
    { key: 'income_tax_rate', label: 'Income Tax Rate', min: 0, max: 0.6, step: 0.01, format: pct, desc: 'Nominal tax rate on wages before evasion is applied.' },
    { key: 'capital_gains_tax', label: 'Capital Gains Tax', min: 0, max: 0.6, step: 0.01, format: pct, desc: 'Tax rate on investment wealth, also reduced by evasion.' },
    { key: 'tax_evasion_rate', label: 'Tax Evasion Rate', min: 0, max: 0.6, step: 0.05, format: pct, desc: 'Share of tax that skilled agents avoid paying. Higher = government collects less.' },
    { key: 'baseline_unemployment', label: 'Baseline Unemployment', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Normal-times chance an agent is out of work each year.' },
    { key: 'crisis_unemployment_bonus', label: 'Crisis Unemployment Bonus', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Extra unemployment added every 20 years to simulate a business cycle downturn.' },
    { key: 'wealth_threshold', label: 'Regulatory Capture Wealth Threshold', min: 50000, max: 2000000, step: 50000, format: money, desc: 'Wealth level above which an agent can benefit from regulatory capture.' },
    { key: 'min_venture_capital', label: 'Min. Venture Capital', min: 5000, max: 200000, step: 5000, format: money, desc: 'Wealth an agent needs before they can start a business.' },
    { key: 'innovation_rate', label: 'Innovation Rate', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'Yearly chance a wealthy-enough agent starts a new enterprise.' },
    { key: 'regulatory_capture_interval', label: 'Regulatory Capture Interval', min: 5, max: 50, step: 5, format: (v) => `${v} yrs`, desc: 'How often (in years) wealthy agents can lock in a lower effective tax rate.' },
    { key: 'regulatory_capture_discount', label: 'Regulatory Capture Discount', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'How much tax the wealthy skip when regulatory capture triggers.' },
    { key: 'welfare_replacement_rate', label: 'Welfare Replacement Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of the poverty-line income gap that welfare fills in for poor agents.' },
    { key: 'debt_interest_rate', label: 'Debt Interest Rate', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Interest charged on agents who carry debt.' },
    { key: 'debt_default_threshold', label: 'Debt Default Threshold', min: 0.1, max: 1, step: 0.05, format: pct, desc: 'Debt-to-wealth ratio at which an agent defaults.' },
    { key: 'debt_default_loss', label: 'Debt Default Wealth Loss', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of wealth wiped out when an agent defaults on debt.' },
    { key: 'high_gini_threshold', label: 'High Inequality Threshold (Gini)', min: 0.3, max: 0.9, step: 0.01, format: (v) => v.toFixed(2), desc: 'Gini level above which below-average agents suffer a productivity penalty (social friction).' },
    { key: 'high_gini_productivity_penalty', label: 'High Inequality Productivity Penalty', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'How much productivity below-average agents lose once inequality crosses the threshold.' },
    { key: 'wealthy_return_bonus', label: 'Wealthy Investment Return Bonus', min: 0, max: 2, step: 0.05, format: pct, desc: 'Extra return on capital as wealth approaches the wealth threshold (better investment access). The engine of "rich get richer".' },
    { key: 'education_wealth_link', label: 'Education–Wealth Link', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much a child\'s education and skills are bought by family wealth. Near 100% = born poor, stay poor.' },
    { key: 'policy_capture_strength', label: 'Policy Capture Strength', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much the top 10%\'s wealth share erodes welfare and cuts their own effective taxes (lobbying, campaign money).' },
    { key: 'poverty_borrowing_share', label: 'Poverty Borrowing Share', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of an income shortfall the poor must borrow at high interest — feeds the debt trap.' },
    { key: 'resource_competition_interval', label: 'Resource War Interval', min: 5, max: 50, step: 5, format: (v) => `${v} yrs`, desc: 'How often capitalist nation-states clash over markets and resources.' },
    { key: 'war_spoils_rate', label: 'War Spoils (Elite Gain)', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Wealth gain captured by the elite each resource conflict (war contracts, seized assets).' },
    { key: 'war_cost_rate', label: 'War Cost (Everyone Else)', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Wealth lost by ordinary people each resource conflict.' },
    { key: 'war_casualty_rate', label: 'War Casualty Rate (Poor)', min: 0, max: 0.05, step: 0.001, format: pct, desc: 'Chance a poor working-age agent dies in each resource conflict — the poor fight the wars.' },
    { key: 'pension_contribution_rate', label: 'Pension Contribution Rate', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Payroll share workers pay into the pension pool.' },
    { key: 'pension_replacement_rate', label: 'Pension Replacement Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Maximum pension as a share of the base wage. Paid pro-rata if the pool runs short (aging population).' },
  ],
  democracy: [
    { key: 'base_wage', label: 'Base Wage', min: 10000, max: 100000, step: 1000, format: money, desc: 'Typical yearly wage for an average-productivity worker before tax.' },
    { key: 'interest_rate', label: 'Interest Rate on Wealth', min: 0, max: 0.15, step: 0.005, format: pct, desc: 'Annual return on capital for ordinary savers.' },
    { key: 'wealthy_return_bonus', label: 'Wealthy Investment Return Bonus', min: 0, max: 2, step: 0.05, format: pct, desc: 'Extra return the rich earn — smaller than capitalism thanks to stronger financial regulation.' },
    { key: 'base_tax_rate', label: 'Base Income Tax Rate', min: 0, max: 0.6, step: 0.01, format: pct, desc: 'Tax rate paid at the bottom of the progressive schedule.' },
    { key: 'top_tax_rate', label: 'Top Income Tax Rate', min: 0, max: 0.85, step: 0.01, format: pct, desc: 'Tax rate approached by the highest earners. Elections shift this up or down over time.' },
    { key: 'tax_evasion_rate', label: 'Tax Evasion Rate', min: 0, max: 0.6, step: 0.05, format: pct, desc: 'Share of taxes successfully avoided — lower than capitalism due to enforcement.' },
    { key: 'baseline_unemployment', label: 'Baseline Unemployment', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Normal-times chance a worker is out of work each year.' },
    { key: 'welfare_replacement_rate', label: 'Welfare Replacement Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of the poverty-line income gap filled by the safety net.' },
    { key: 'unemployment_insurance_rate', label: 'Unemployment Insurance Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Benefits for the unemployed as a share of the base wage.' },
    { key: 'election_interval', label: 'Election Interval', min: 2, max: 10, step: 1, format: (v) => `${v} yrs`, desc: 'Years between national elections.' },
    { key: 'democratic_responsiveness', label: 'Democratic Responsiveness', min: 0, max: 1, step: 0.05, format: pct, desc: 'How strongly policy responds when voters face high inequality or low trust.' },
    { key: 'lobbying_strength', label: 'Lobbying Strength', min: 0, max: 1, step: 0.05, format: pct, desc: 'How hard wealthy interests pull policy back their way after every election.' },
    { key: 'corruption_rate', label: 'Corruption Rate', min: 0, max: 0.2, step: 0.005, format: pct, desc: 'Share of wealth lost annually to corruption — lower than socialism\'s planning corruption.' },
    { key: 'public_services_return', label: 'Public Services Return', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of tax revenue returned to all citizens equally as public services (healthcare, education, transit).' },
    { key: 'innovation_rate', label: 'Innovation Rate', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'Yearly chance a wealthy-enough agent starts a business.' },
    { key: 'education_wealth_link', label: 'Education–Wealth Link', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much family wealth buys education despite public schooling. Lower = more equal opportunity.' },
    { key: 'pension_contribution_rate', label: 'Pension Contribution Rate', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Payroll share workers pay into the public pension pool.' },
    { key: 'pension_replacement_rate', label: 'Pension Replacement Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Maximum public pension as a share of the base wage.' },
  ],
  islam: [
    { key: 'base_wage', label: 'Base Wage', min: 10000, max: 100000, step: 1000, format: money, desc: 'Typical yearly wage for an average-productivity worker.' },
    { key: 'profit_share_rate', label: 'Profit-Share Return Rate', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'Replaces interest: return earned via profit-and-loss sharing instead of Riba (interest).' },
    { key: 'zakat_rate', label: 'Zakat Rate', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'Annual wealth tax owed on wealth above the nisab threshold.' },
    { key: 'nisab_threshold', label: 'Nisab Threshold', min: 5000, max: 200000, step: 5000, format: money, desc: 'Minimum wealth before zakat becomes payable — protects the poor.' },
    { key: 'guaranteed_minimum', label: 'Guaranteed Minimum Income', min: 0, max: 50000, step: 1000, format: money, desc: 'Income floor topped up from the zakat pool for anyone falling below it.' },
    { key: 'zakat_enforcement_rate', label: 'Zakat Enforcement', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of owed zakat that is actually collected. Historically closer to 60-70%.' },
    { key: 'waqf_participation_rate', label: 'Waqf Participation Rate', min: 0, max: 0.5, step: 0.01, format: pct, desc: 'Chance a wealthy agent voluntarily donates surplus income to a charitable endowment (waqf) each year.' },
    { key: 'waqf_donation_share', label: 'Waqf Donation Share', min: 0, max: 0.5, step: 0.01, format: pct, desc: 'Share of surplus income donated when an agent participates in waqf.' },
    { key: 'waqf_to_poor_share', label: 'Waqf → Direct-to-Poor Share', min: 0, max: 1, step: 0.05, format: pct, desc: 'Portion of the waqf pool sent directly to the poor (rest goes to infrastructure).' },
    { key: 'family_pooling_rate', label: 'Family Wealth Pooling Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Chance a family pools resources to support a struggling member each year.' },
    { key: 'family_pooling_support_share', label: 'Family Pooling Support Share', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much of the family surplus goes to the member in need.' },
    { key: 'riba_evasion_rate', label: 'Riba (Interest) Evasion Rate', min: 0, max: 0.5, step: 0.05, format: pct, desc: 'Chance some agents still find interest-like side income despite the prohibition.' },
    { key: 'riba_evasion_bonus_rate', label: 'Riba Evasion Bonus', min: 0, max: 0.1, step: 0.01, format: pct, desc: 'Extra wealth gained by agents who evade the riba prohibition.' },
    { key: 'inheritance_charity_share', label: 'Inheritance → Charity Share', min: 0, max: 0.5, step: 0.01, format: pct, desc: 'Fraction of an estate directed to charity (waqf) instead of heirs (Islamic inheritance law caps this near 1/3).' },
    { key: 'non_muslim_population_share', label: 'Non-Muslim Population Share', min: 0, max: 0.5, step: 0.01, format: pct, desc: 'Share of the population that is non-Muslim and pays jizya instead of zakat.' },
    { key: 'jizya_rate', label: 'Jizya Rate (Tax on Non-Muslims)', min: 0, max: 0.1, step: 0.005, format: pct, desc: 'Annual tax on income paid by non-Muslim citizens in lieu of zakat, historically in exchange for exemption from military service.' },
    { key: 'education_wealth_link', label: 'Education–Wealth Link', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much family wealth buys education. Waqf-funded madrasas historically kept this moderate.' },
  ],
  socialism: [
    { key: 'base_wage', label: 'Base Wage (Pre-Pooling)', min: 10000, max: 100000, step: 1000, format: money, desc: 'Nominal wage before all income is pooled and redistributed equally.' },
    { key: 'inefficiency_loss_rate', label: 'Planning Inefficiency Loss', min: 0, max: 0.5, step: 0.05, format: pct, desc: 'Share of total income lost to central-planning bureaucracy and miscalculation.' },
    { key: 'motivation_penalty_interval', label: 'Motivation Penalty Interval', min: 5, max: 50, step: 5, format: (v) => `${v} yrs`, desc: 'How often productivity is docked because equal pay removes incentive.' },
    { key: 'motivation_penalty_rate', label: 'Motivation Penalty Rate', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'How much productivity drops each time the motivation penalty triggers.' },
    { key: 'innovation_rate_multiplier', label: 'Innovation Rate Multiplier', min: 0, max: 1.5, step: 0.05, format: (v) => `${v.toFixed(2)}x`, desc: 'Innovation relative to capitalism — usually lower since there is less profit incentive.' },
    { key: 'venture_return_rate', label: 'Venture Return Rate', min: 0, max: 0.2, step: 0.01, format: pct, desc: 'Return earned on state-sanctioned enterprise capital.' },
    { key: 'corruption_rate', label: 'Corruption Rate', min: 0, max: 0.4, step: 0.01, format: pct, desc: 'Share of every agent\'s wealth siphoned off annually by the planning authority.' },
    { key: 'brain_drain_rate', label: 'Brain Drain Rate', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Share of the highest-productivity agents who emigrate each brain-drain interval.' },
    { key: 'brain_drain_interval', label: 'Brain Drain Interval', min: 5, max: 50, step: 5, format: (v) => `${v} yrs`, desc: 'How often the brain-drain emigration event happens.' },
    { key: 'central_planning_error_loss', label: 'Central Planning Error Loss', min: 0, max: 0.3, step: 0.01, format: pct, desc: 'Wealth lost economy-wide during periodic planning miscalculations.' },
    { key: 'leveling_threshold_multiplier', label: 'Leveling Threshold (x Avg. Wealth)', min: 1, max: 3, step: 0.1, format: (v) => `${v.toFixed(1)}x`, desc: 'Wealth above this multiple of the average is considered "excess" and confiscated.' },
    { key: 'leveling_confiscation_rate', label: 'Leveling Confiscation Rate', min: 0, max: 1, step: 0.05, format: pct, desc: 'Share of "excess" wealth confiscated and redistributed to everyone else.' },
    { key: 'education_wealth_link', label: 'Education–Wealth Link', min: 0, max: 1, step: 0.05, format: pct, desc: 'How much family wealth buys education. Universal state schooling keeps this near zero.' },
  ],
  political_conflict: [
    { key: 'conflict_probability', label: 'Conflict Probability (per year)', min: 0, max: 0.2, step: 0.01, format: pct, desc: 'Chance, each year, that political conflict/unrest breaks out in a given system.' },
    { key: 'conflict_severity', label: 'Conflict Wealth Loss', min: 0, max: 0.6, step: 0.01, format: pct, desc: 'Share of wealth destroyed for everyone when conflict happens.' },
    { key: 'conflict_trust_loss', label: 'Conflict Trust Loss', min: 0, max: 40, step: 1, format: num, desc: 'Points of trust-in-system lost by every agent during a conflict (scale 0-100).' },
    { key: 'conflict_mortality_bonus', label: 'Conflict Mortality Risk', min: 0, max: 0.2, step: 0.01, format: pct, desc: 'Extra chance an agent dies during a conflict year.' },
    { key: 'conflict_unemployment_bonus', label: 'Conflict Unemployment Shock', min: 0, max: 0.4, step: 0.01, format: pct, desc: 'Extra chance an agent loses their job during a conflict year.' },
    { key: 'conflict_min_gap_years', label: 'Minimum Years Between Conflicts', min: 1, max: 30, step: 1, format: (v) => `${v} yrs`, desc: 'Cooldown period — conflicts cannot occur again within this many years of the last one.' },
  ],
  general: [
    { key: 'num_agents', label: 'Population Size', min: 100, max: 5000, step: 100, format: num, desc: 'Number of simulated people in each system at the start. Larger = smoother statistics but slower simulation.' },
    { key: 'num_years', label: 'Years to Simulate', min: 20, max: 2000, step: 10, format: (v) => `${v} yrs`, desc: 'How many years the simulation runs before stopping.' },
    { key: 'poverty_line', label: 'Poverty Line (Income)', min: 5000, max: 50000, step: 1000, format: money, desc: 'Annual income below which an agent is counted as poor.' },
    { key: 'consumption_rate', label: 'Consumption Rate', min: 0.3, max: 1, step: 0.05, format: pct, desc: 'Share of income agents spend (rather than save) each year.' },
    { key: 'min_working_age', label: 'Minimum Working Age', min: 14, max: 25, step: 1, format: (v) => `${v} yrs`, desc: 'Age at which agents enter the workforce.' },
    { key: 'retirement_age', label: 'Retirement Age', min: 55, max: 80, step: 1, format: (v) => `${v} yrs`, desc: 'Age at which agents stop working and draw a pension. Hard-capped at 80 — nobody works past that.' },
    { key: 'base_mortality_rate', label: 'Base Mortality Rate', min: 0, max: 0.05, step: 0.002, format: pct, desc: 'Baseline yearly chance of death, rising further with old age.' },
    { key: 'avg_children_per_family', label: 'Average Children per Family', min: 0, max: 5, step: 0.1, format: (v) => v.toFixed(1), desc: 'Expected number of children an adult has over their fertile years (roughly ages 20-40). Drives population growth.' },
    { key: 'marriage_rate', label: 'Marriage Rate (per year)', min: 0, max: 0.4, step: 0.01, format: pct, desc: 'Yearly chance an unmarried eligible adult (age 20-45) gets married.' },
    { key: 'marriage_success_rate', label: 'Average Marriage Success Rate', min: 0.3, max: 1, step: 0.01, format: pct, desc: 'Chance a marriage survives each year rather than ending in divorce. Lower = more divorce.' },
    { key: 'divorce_trust_penalty', label: 'Divorce Trust Penalty', min: 0, max: 30, step: 1, format: num, desc: 'Trust-in-system points lost when a marriage ends in divorce.' },
    { key: 'crime_rate_base', label: 'Base Crime Rate', min: 0, max: 0.2, step: 0.01, format: pct, desc: 'Crime rate assumed even with no poverty or inequality present.' },
    { key: 'crime_poverty_weight', label: 'Crime Sensitivity to Poverty', min: 0, max: 0.6, step: 0.02, format: pct, desc: 'How much each point of poverty rate adds to crime rate.' },
    { key: 'crime_inequality_weight', label: 'Crime Sensitivity to Inequality', min: 0, max: 0.6, step: 0.02, format: pct, desc: 'How much each point of Gini (inequality) adds to crime rate.' },
    { key: 'crime_trust_relief_weight', label: 'Crime Relief from Trust', min: 0, max: 0.4, step: 0.02, format: pct, desc: 'How much high social trust reduces crime rate.' },
  ],
};

const SECTION_META = {
  capitalism: { title: 'Capitalism', color: 'red' },
  democracy: { title: 'Democracy (Social Democracy)', color: 'amber' },
  islam: { title: 'Islam', color: 'green' },
  socialism: { title: 'Socialism', color: 'blue' },
  political_conflict: { title: 'Political Conflict (all systems)', color: 'orange' },
  general: { title: 'Population & Society (all systems)', color: 'purple' },
};

const COLOR_CLASSES = {
  red: { text: 'text-red-400', bg: 'bg-red-950/40', border: 'border-red-800' },
  amber: { text: 'text-amber-400', bg: 'bg-amber-950/40', border: 'border-amber-800' },
  green: { text: 'text-green-400', bg: 'bg-green-950/40', border: 'border-green-800' },
  blue: { text: 'text-blue-400', bg: 'bg-blue-950/40', border: 'border-blue-800' },
  orange: { text: 'text-orange-400', bg: 'bg-orange-950/40', border: 'border-orange-800' },
  purple: { text: 'text-purple-400', bg: 'bg-purple-950/40', border: 'border-purple-800' },
};

function ParamField({ def, value, onChange }) {
  const isInt = Number.isInteger(def.step) && Number.isInteger(value);
  return (
    <label className="block mb-4">
      <div className="flex justify-between items-baseline mb-1">
        <span className="font-medium text-sm">{def.label}</span>
        <span className="text-sm text-gray-300 font-mono">{def.format(value)}</span>
      </div>
      <input
        type="range"
        min={def.min}
        max={def.max}
        step={def.step}
        value={value}
        onChange={(e) => onChange(isInt ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
        className="w-full"
      />
      <p className="text-xs text-gray-400 mt-1">{def.desc}</p>
    </label>
  );
}

function Section({ sectionKey, parameters, onParameterChange, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const meta = SECTION_META[sectionKey];
  const colors = COLOR_CLASSES[meta.color];
  const fields = FIELD_DEFS[sectionKey];
  const values = parameters[sectionKey];

  return (
    <div className={`rounded-lg border ${colors.border} ${colors.bg} overflow-hidden`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center px-4 py-3 text-left"
      >
        <h3 className={`font-bold ${colors.text}`}>{meta.title}</h3>
        <span className="text-gray-400 text-sm">{open ? '▲ collapse' : '▼ expand'}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 max-h-[32rem] overflow-y-auto">
          {fields.map((def) => (
            <ParamField
              key={def.key}
              def={def}
              value={values[def.key]}
              onChange={(v) => onParameterChange(sectionKey, def.key, v)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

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
    <div className="control-panel bg-slate-800 p-6 rounded-lg mb-8 shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Simulation Controls</h2>

      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={onStart}
          disabled={isRunning && !isPaused}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 rounded font-semibold"
        >
          {isRunning && !isPaused ? 'Running...' : 'Start Simulation'}
        </button>
        <button
          onClick={onPause}
          disabled={!isRunning}
          className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-500 rounded font-semibold"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button onClick={onReset} className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded font-semibold">
          Reset
        </button>
      </div>

      <div className="mb-6">
        <p className="text-lg">
          Current Year: <span className="font-bold">{currentYear} / {numYears}</span>
        </p>
        <div className="w-full bg-slate-700 rounded h-2 mt-2">
          <div
            className="bg-blue-600 h-2 rounded transition-all"
            style={{ width: `${numYears ? (currentYear / numYears) * 100 : 0}%` }}
          ></div>
        </div>
      </div>

      <p className="text-sm text-gray-400 mb-4">
        Every knob below is a real parameter fed straight into the simulation engine — nothing here is cosmetic.
        Change anything and press Start to re-run with your new assumptions.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Section sectionKey="general" parameters={parameters} onParameterChange={onParameterChange} defaultOpen />
        <Section sectionKey="political_conflict" parameters={parameters} onParameterChange={onParameterChange} defaultOpen />
        <Section sectionKey="capitalism" parameters={parameters} onParameterChange={onParameterChange} />
        <Section sectionKey="democracy" parameters={parameters} onParameterChange={onParameterChange} />
        <Section sectionKey="islam" parameters={parameters} onParameterChange={onParameterChange} />
        <Section sectionKey="socialism" parameters={parameters} onParameterChange={onParameterChange} />
      </div>
    </div>
  );
}
