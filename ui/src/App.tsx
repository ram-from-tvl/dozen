import { useState } from 'react';
import './App.css';
import { TopBar } from './components/TopBar';
import { StatCards } from './components/StatCards';
import { LastTriage } from './components/LastTriage';

import { ConfigPanel } from './components/ConfigPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { LiveMap } from './components/LiveMap';
import { LiveChart } from './components/LiveChart';
import { LLMTerminal } from './components/LLMTerminal';
import { useHealth, useReady, useMetrics, useSharedEventState } from './api';

import { OceanBackground } from './components/OceanBackground';

function App() {
  const { data: health, error: healthError } = useHealth();
  const { data: ready } = useReady();
  const { data: metricsText } = useMetrics();
  
  // Real-time Event Hook via WebSockets & SQLite
  const { events, error: socketError } = useSharedEventState();
  
  // The latest single event from the top of the history list
  const currentEvent = events.length > 0 ? events[0] : null;
  // Synthesize legacy statusData structure for backwards compatibility with existing components
  const statusData = currentEvent ? {
    status: currentEvent.status,
    plan: {
      diagnosis: currentEvent.diagnosis,
      action: currentEvent.action,
      targetId: currentEvent.target_id,
      severity: currentEvent.severity
    },
    result: { status: "tracked via DB" },
    reason: currentEvent.reason,
    spend_usd: currentEvent.spend_usd,
    _meta_alertname: currentEvent.alert_name
  } : null;

  const [activeTab, setActiveTab] = useState<'dashboard' | 'config' | 'metrics'>('dashboard');

  const isDisconnected = healthError || (health && health.status !== 'ok') || socketError;

  return (
    <div className="app-container">
      <OceanBackground />
      {isDisconnected && (
        <div className="banner-disconnected flex-center bg-red-900/80 text-white font-bold tracking-widest p-2 z-50 fixed w-full top-0">
          BACKEND DISCONNECTED. WAITING FOR WEBSOCKET...
        </div>
      )}
      
      <div className={isDisconnected ? "mt-8" : ""}>
        <TopBar readyData={ready} statusData={statusData} isDisconnected={isDisconnected} setActiveTab={setActiveTab} activeTab={activeTab} />
      </div>

      <main className="container main-content w-full max-w-7xl mx-auto px-4 pb-12">
        {activeTab === 'dashboard' && (
          <div className="pb-20">
            {/* Top Stat Row */}
            <div className="mb-6">
              <StatCards metricsText={metricsText} />
            </div>

            {/* Map and Graph Row */}
            <div className="dashboard-row h-[500px] lg:h-[320px]">
              <div className="panel-5 h-full min-h-[320px]">
                <LiveMap events={events} />
              </div>
              <div className="panel-7 h-full min-h-[320px]">
                <LiveChart events={events} />
              </div>
            </div>

            {/* Triage and Terminal Row */}
            <div className="dashboard-row">
              <div className="panel-7">
                <LastTriage statusData={statusData} />
              </div>
              <div className="panel-5 shadow-2xl rounded-2xl overflow-hidden border border-white/10" style={{minHeight: '250px'}}>
                <LLMTerminal currentEvent={currentEvent} />
              </div>
            </div>

          </div>
        )}

        {activeTab === 'config' && <ConfigPanel readyData={ready} />}
        {activeTab === 'metrics' && <MetricsPanel metricsText={metricsText} />}
      </main>
    </div>
  );
}

export default App;
