import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  events: any[];
}

export const LiveChart: React.FC<Props> = ({ events }) => {
  const chartData = useMemo(() => {
    // Group events by second or time slot for a rough visualization
    const dataStream: any[] = [];
    const reversed = [...events].reverse(); // oldest first
    
    let totalSpend = 0;
    let alertsProcessed = 0;

    reversed.forEach((e) => {
      alertsProcessed += 1;
      totalSpend += (e.spend_usd || 0);

      const timeLabel = new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      dataStream.push({
        name: timeLabel,
        alerts: alertsProcessed,
        spend: totalSpend
      });
    });

    // Provide some baseline empty data if there's nothing yet
    if (dataStream.length === 0) {
      const emptyStream = [];
      const now = new Date();
      for (let i = 14; i >= 0; i--) {
        const t = new Date(now.getTime() - i * 2000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        emptyStream.push({ name: t, alerts: 0, spend: 0 });
      }
      return emptyStream;
    }
    
    // Take the last 15 points
    return dataStream.slice(-15);
  }, [events]);

  return (
    <div className="glass-card h-[300px] flex flex-col pt-2">
      <h3 className="text-slate-800 font-bold mb-4 opacity-80 text-sm tracking-wider uppercase pl-2">
        Alerts Processed vs. Cumulative Cost
      </h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <defs>
                <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#00D4FF" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.1)" vertical={false} />
            <XAxis dataKey="name" stroke="rgba(15,23,42,0.5)" fontSize={12} tickMargin={10} />
            <YAxis stroke="rgba(15,23,42,0.5)" fontSize={12} />
            <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(255,255,255,0.9)', border: '1px solid rgba(15,23,42,0.1)', borderRadius: '8px', color: '#0f172a' }} 
                itemStyle={{ color: '#0f172a' }}
            />
            <Area type="monotone" dataKey="alerts" name="Total Alerts" stroke="#00D4FF" fillOpacity={1} fill="url(#colorAlerts)" />
            <Area type="monotone" dataKey="spend" name="Spend ($)" stroke="#7C3AED" fillOpacity={1} fill="url(#colorSpend)" />
            </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
