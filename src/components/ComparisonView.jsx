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

export default function ComparisonView({ metricsHistory, maxYear }) {
  const prepareChartData = useMemo(() => {
    return (metricKey) => {
      const data = [];
      for (let year = 0; year <= maxYear; year++) {
        const point = { year };
        if (metricsHistory.capitalism[year]) point.capitalism = metricsHistory.capitalism[year][metricKey];
        if (metricsHistory.islam[year]) point.islam = metricsHistory.islam[year][metricKey];
        if (metricsHistory.socialism[year]) point.socialism = metricsHistory.socialism[year][metricKey];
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
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Poverty Rate (%)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={prepareChartData('poverty_rate')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
            <Legend />
            <Area type="monotone" dataKey="capitalism" fill="#ef4444" stroke="#ef4444" fillOpacity={0.3} />
            <Area type="monotone" dataKey="islam" fill="#22c55e" stroke="#22c55e" fillOpacity={0.3} />
            <Area type="monotone" dataKey="socialism" fill="#3b82f6" stroke="#3b82f6" fillOpacity={0.3} />
          </AreaChart>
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
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} />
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
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} />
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
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} />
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
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} />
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
            <Area type="monotone" dataKey="capitalism" fill="#ef4444" stroke="#ef4444" fillOpacity={0.3} />
            <Area type="monotone" dataKey="islam" fill="#22c55e" stroke="#22c55e" fillOpacity={0.3} />
            <Area type="monotone" dataKey="socialism" fill="#3b82f6" stroke="#3b82f6" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-xl font-bold mb-4">Marriage vs. Divorce Rate (%)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prepareChartData('marriage_rate')}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
            <Legend />
            <Line type="monotone" dataKey="capitalism" stroke="#ef4444" dot={false} name="Marriage (Capitalism)" />
            <Line type="monotone" dataKey="islam" stroke="#22c55e" dot={false} name="Marriage (Islam)" />
            <Line type="monotone" dataKey="socialism" stroke="#3b82f6" dot={false} name="Marriage (Socialism)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
