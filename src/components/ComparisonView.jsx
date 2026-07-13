import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { SYSTEMS } from '../utils/constants';

function systemLines() {
  return SYSTEMS.map((s) => (
    <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} dot={false} name={s.label} />
  ));
}

function systemAreas() {
  return SYSTEMS.map((s) => (
    <Area key={s.key} type="monotone" dataKey={s.key} fill={s.color} stroke={s.color} fillOpacity={0.25} name={s.label} />
  ));
}

export default function ComparisonView({ metricsHistory, maxYear }) {
  const prepareChartData = useMemo(() => {
    return (metricKey) => {
      const data = [];
      for (let year = 0; year <= maxYear; year++) {
        const point = { year };
        SYSTEMS.forEach((s) => {
          if (metricsHistory[s.key] && metricsHistory[s.key][year]) {
            point[s.key] = metricsHistory[s.key][year][metricKey];
          }
        });
        data.push(point);
      }
      return data;
    };
  }, [metricsHistory, maxYear]);

  if (maxYear === 0) {
    return (
      <div className="bg-slate-800 p-6 rounded-lg mb-8 text-gray-400">
        Start the simulation to see comparison charts.
      </div>
    );
  }

  return (
    <div className="comparison-view space-y-8">
      <div>
        <h3 className="text-xl font-bold mb-4">Wealth Inequality (Gini Coefficient)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('gini')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Poverty Rate (% of Adults)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={prepareChartData('poverty_rate')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
            <Legend />
            {systemAreas()}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Population</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('population')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Top 10% Wealth Share (%)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('top_10_share')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis domain={[0, 100]} />
            <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Intergenerational Mobility Lock-In (inheritance ↔ wealth correlation — higher = born poor, stay poor)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('mobility')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis domain={[0, 1]} />
            <Tooltip formatter={(value) => value.toFixed(2)} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Average Age (Years)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('life_expectancy')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${value.toFixed(1)} years`} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Social Stability Index (0-100)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('social_stability')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis domain={[0, 1]} />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(0)}`} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">GDP per Capita ($)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('gdp_per_capita')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Crime Rate (%)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={prepareChartData('crime_rate')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
            <Legend />
            {systemAreas()}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Marriage Rate (%)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('marriage_rate')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
            <Legend />
            {systemLines()}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
