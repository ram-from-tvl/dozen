import React from 'react';
import { ExternalLink, CheckCircle, XCircle } from 'lucide-react';

export const ConfigPanel = ({ readyData }: { readyData: any }) => {
  if (!readyData) return <div className="glass-card">Loading config...</div>;

  return (
    <div className="glass-card config-panel">
      <h2 className="section-title">System Configuration</h2>
      
      <div className="config-grid">
        <div className="config-item">
          <span className="label">LLM Model</span>
          <span className="value mono">{readyData.llm_model}</span>
        </div>
        
        <div className="config-item">
          <span className="label">Cost Threshold</span>
          <span className="value mono">${readyData.cost_threshold_usd?.toFixed(2)}</span>
        </div>

        <div className="config-item">
          <span className="label">Slack Configured</span>
          <span className="value flex-center config-boolean">
            {readyData.slack_configured ? (
              <><CheckCircle size={16} className="color-success"/> Yes</>
            ) : (
              <><XCircle size={16} className="color-critical"/> No</>
            )}
          </span>
        </div>

        <div className="config-item link-item">
          <span className="label">API Docs</span>
          <a href="http://localhost:5001/docs" target="_blank" rel="noreferrer" className="value flex-center link-value">
            View OpenAPI <ExternalLink size={14} className="ml-2" />
          </a>
        </div>
      </div>
    </div>
  );
};
