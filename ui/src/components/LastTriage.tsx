import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, RotateCcw, Maximize, Minus, CheckCircle, AlertTriangle, ShieldOff, Eye, ServerOff } from 'lucide-react';

const ActionIcon = ({ action }: { action: string }) => {
  switch (action) {
    case 'restart-droplet': return <RefreshCw size={14} />;
    case 'reboot-droplet': return <RotateCcw size={14} />;
    case 'resize-droplet': return <Maximize size={14} />;
    case 'noop': return <Minus size={14} />;
    default: return <Minus size={14} />;
  }
};

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'executed': return <CheckCircle size={14} />;
    case 'noop': return <Eye size={14} />;
    case 'aborted': return <ShieldOff size={14} />;
    case 'error': return <AlertTriangle size={14} />;
    default: return <CheckCircle size={14} />;
  }
};

export const LastTriage = ({ statusData }: { statusData: any }) => {
  if (!statusData || statusData.status === 'no_alerts_processed_yet') {
    return (
      <div className="glass-card flex-center empty-state">
        <ServerOff size={48} className="empty-icon" />
        <h3 className="empty-title">All Systems Calm</h3>
        <p className="empty-desc">No alerts processed yet. Waiting for signals...</p>
      </div>
    );
  }

  const { status, plan, reason, spend_usd } = statusData;
  const { diagnosis, action, targetId, severity } = plan || {};

  return (
    <div className="glass-card triage-card">
      <div className="triage-header flex-between">
        <h2 className="section-title">Latest Triage Event</h2>
        <span className={`badge badge-${status}`}>
          <StatusIcon status={status} /> {status}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={diagnosis}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="triage-body"
        >
          <div className="triage-diagnosis">
            <h4 className="label">Diagnosis</h4>
            <p className="diagnosis-text">{diagnosis}</p>
          </div>

          <div className="triage-meta flex-between">
            <div className="meta-group">
              <span className="label">Action</span>
              <span className={`badge action-${action}`}>
                <ActionIcon action={action} /> {action}
              </span>
            </div>
            
            <div className="meta-group">
              <span className="label">Target</span>
              <span className="mono bold">{targetId}</span>
            </div>

            <div className="meta-group">
              <span className="label">Severity</span>
              <span className={`chip chip-${severity}`}>{severity}</span>
            </div>
          </div>

          {(reason || spend_usd !== undefined) && (
            <div className="triage-footer flex-between">
              {reason && <div className="reason-text"><AlertTriangle size={14}/> {reason}</div>}
              {spend_usd !== undefined && status === 'executed' && (
                <div className="spend-text">Cost impact: ${spend_usd.toFixed(2)}</div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
