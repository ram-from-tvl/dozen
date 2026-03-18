import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Play, ShieldAlert, DollarSign } from 'lucide-react';

export const StatCards = ({ metricsText }: { metricsText: string | undefined }) => {
  const [stats, setStats] = useState({
    alerts: 0,
    executed: 0,
    aborted: 0,
    spend: 0
  });

  useEffect(() => {
    if (metricsText) {
      const parseMetric = (name: string) => {
        let sum = 0;
        const regex = new RegExp(`^${name}(?:\\{[^}]*\\})?\\s+([0-9.]+)`, 'gm');
        let m;
        while ((m = regex.exec(metricsText)) !== null) {
          sum += parseFloat(m[1]);
        }
        return sum;
      };
      
      setStats({
        alerts: parseMetric('sentinel_alerts_total'),
        executed: parseMetric('sentinel_actions_executed_total'),
        aborted: parseMetric('sentinel_actions_aborted_total'),
        spend: parseMetric('sentinel_cost_impact_usd')
      });
    }
  }, [metricsText]);

  const cards = [
    { label: 'Alerts Received', value: stats.alerts, icon: <Activity />, prefix: '' },
    { label: 'Actions Executed', value: stats.executed, icon: <Play />, prefix: '' },
    { label: 'Actions Aborted', value: stats.aborted, icon: <ShieldAlert />, prefix: '' },
    { label: 'Month-to-date Spend', value: stats.spend.toFixed(2), icon: <DollarSign />, prefix: '$' },
  ];

  return (
    <div className="stat-cards-grid">
      {cards.map((card, idx) => (
        <motion.div 
          key={card.label} 
          className="glass-card stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
        >
          <div className="stat-icon flex-center">{card.icon}</div>
          <div className="stat-content">
            <h3 className="stat-label">{card.label}</h3>
              <div className="stat-value mono">
                  {card.prefix}{card.value}
              </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
