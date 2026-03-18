import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useSWRConfig } from 'swr';
import { useMetrics } from '../api';

export const MetricsPanel = ({ metricsText }: { metricsText: string | undefined }) => {
  const { mutate } = useSWRConfig();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await mutate('/metrics/summary');
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const parseMetrics = () => {
    if (!metricsText) return [];
    const lines = metricsText.split('\n');
    const tableData: Array<{name: string, value: string}> = [];
    
    for (const line of lines) {
      if (line.startsWith('sentinel_')) {
        const parts = line.split(' ');
        if (parts.length >= 2) {
          tableData.push({ name: parts[0], value: parts[1] });
        }
      }
    }
    return tableData;
  };

  const data = parseMetrics();

  return (
    <div className="glass-card metrics-panel">
      <div className="metrics-header flex-between">
        <h2 className="section-title">Prometheus Metrics</h2>
        <button className="btn-icon" onClick={handleRefresh} disabled={isRefreshing}>
          <RefreshCw size={18} className={isRefreshing ? 'spin' : ''} />
        </button>
      </div>

      <div className="metrics-table-container">
        {data.length > 0 ? (
          <table className="metrics-table mono">
            <thead>
              <tr>
                <th>Metric Name & Labels</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <td className="metric-name">{row.name}</td>
                  <td className="metric-value">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">No sentinel metrics found.</div>
        )}
      </div>
    </div>
  );
};
