import React from 'react';
import { Settings, Activity } from 'lucide-react';
import { Logo } from './Logo';

export const TopBar = ({ readyData, statusData, isDisconnected, activeTab, setActiveTab }: any) => {
  let dotClass = 'dot-inactive';
  if (!isDisconnected) {
    if (statusData?.status === 'executed' || statusData?.status === 'noop') {
      dotClass = 'dot-healthy';
    } else if (statusData?.status === 'error' || statusData?.status === 'aborted') {
      dotClass = 'dot-error';
    }
  }

  return (
    <header className="top-bar">
      <div className="container flex-between top-bar-inner">
        <div className="brand flex-center">
          <Logo />
          <h1 className="brand-title">DOzen</h1>
          <div className="status-pill flex-center">
            <div className={`pulse-dot ${dotClass}`} />
            <span className="status-text">{isDisconnected ? 'Disconnected' : 'Live'}</span>
          </div>
        </div>

        <div className="ready-config">
          {readyData && (
            <div className="config-hints">
              <span className="hint-item"><span className="hint-label">Model:</span>{readyData.llm_model}</span>
              <span className="hint-item"><span className="hint-label">Limit:</span>${readyData.cost_threshold_usd}</span>
            </div>
          )}
        </div>

        <nav className="nav-tabs">
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Activity size={18} /> Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'config' ? 'active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            <Settings size={18} /> Config
          </button>
          <button 
            className={`tab-btn ${activeTab === 'metrics' ? 'active' : ''}`}
            onClick={() => setActiveTab('metrics')}
          >
            <Activity size={18} /> Metrics
          </button>
        </nav>
      </div>
    </header>
  );
};
