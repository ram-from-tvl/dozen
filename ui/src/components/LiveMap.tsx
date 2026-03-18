import React from 'react';
import { Server, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

interface Props {
  events: any[];
}

export const LiveMap: React.FC<Props> = ({ events }) => {
  const dropletNames = [
    "nyc3-db-01", "nyc3-k8s-wk1", "nyc3-api-01",
    "sfo3-web-01", "sfo3-k8s-wk2", "sfo3-redis",
    "fra1-web-02", "fra1-lb-01", "fra1-api-02"
  ];
  const totalNodes = dropletNames.length;
  
  // Determine the current health status of a given infrastructure node based on recent telemetry.
  const getStatusForNode = (index: number) => {
    // Determine target ID mapped to the current node index.
    let targetIdsToCheck = [`12345678${index}`];
    
    // Explicitly map the active demo instance to the central node (index 4).
    if (index === 4) targetIdsToCheck.push(import.meta.env.VITE_DEMO_DROPLET_ID || "559247201");
    // Assign a legacy testing identifier to node 0 for backward compatibility verification.
    if (index === 0) targetIdsToCheck.push("123456789");

    // Retrieve the most recent telemetry event associated with the identified targets.
    const recentEvent = events.find((e) => targetIdsToCheck.includes(String(e.target_id)));
    
    if (!recentEvent) return 'healthy';
    
    const timeSinceEvent = Date.now() - new Date(recentEvent.timestamp).getTime();
    if (timeSinceEvent > 30000) return 'healthy'; // Recovered after 30 seconds

    if (recentEvent.severity === 'critical' && recentEvent.status !== 'executed') return 'critical';
    if (recentEvent.severity === 'warning' && recentEvent.status !== 'executed') return 'warning';
    
    return 'resolving'; // executing or handled
  };

  return (
    <div className="glass-card flex flex-col h-full">
      <h3 className="flex items-center gap-2 mb-4 text-slate-800 text-lg font-bold">
        <Server size={20} className="text-accent-primary" />
        Infrastructure Live Map
      </h3>
      <div className="infra-grid pb-2">
        {Array.from({ length: totalNodes }).map((_, i) => {
          const status = getStatusForNode(i);
          let bgClass = "bg-white/5 border-white/10 text-slate-300";
          let Icon = Server;
          let label = "Healthy";

          if (status === 'critical') {
             bgClass = "bg-red-500/20 border-red-500/50 text-red-400 dot-error shadow-[0_0_15px_rgba(2ef,68,68,0.5)]";
             Icon = AlertOctagon;
             label = "Critical";
          } else if (status === 'warning') {
             bgClass = "bg-amber-500/20 border-amber-500/50 text-amber-400";
             Icon = AlertTriangle;
             label = "Warning";
          } else if (status === 'resolving') {
             bgClass = "bg-teal-500/20 border-teal-500/50 text-teal-400 dot-healthy shadow-[0_0_10px_rgba(20,184,166,0.3)]";
             Icon = CheckCircle2;
             label = "Remediating";
          } else {
             bgClass = "bg-white/5 border-white/10 text-cyan-500 opacity-60 hover:opacity-100 hover:border-cyan-500/30 transition-all";
             // Optional: pulse a specific node randomly to simulate "pinging"
             if (i === new Date().getSeconds() % 9) {
                 bgClass += " shadow-[0_0_10px_rgba(0,212,255,0.4)] border-cyan-500/50 text-cyan-300";
             }
          }

          return (
            <div key={i} className={`infra-node block p-4 flex flex-col items-center justify-center rounded-2xl border transition-all duration-700 ${bgClass}`} style={{gap: '8px'}}>
              <Icon size={32} className="drop-shadow-sm" />
              <div className="text-sm font-bold tracking-widest text-slate-800 mt-2">{dropletNames[i]}</div>
              <div className="text-[10px] uppercase tracking-widest font-extrabold text-slate-500">{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
