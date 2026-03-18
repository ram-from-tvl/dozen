import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const AlertFeed = ({ currentStatus }: { currentStatus: any }) => {
  const [feed, setFeed] = useState<any[]>([]);

  useEffect(() => {
    if (currentStatus && currentStatus.status !== 'no_alerts_processed_yet') {
      setFeed(prev => {
        // Prevent duplicate consecutive entries by checking the diagnosis
        if (prev.length > 0 && prev[0].plan?.diagnosis === currentStatus.plan?.diagnosis) {
          return prev;
        }
        const updated = [{ ...currentStatus, id: Date.now() }, ...prev];
        return updated.slice(0, 50); // Keep last 50
      });
    }
  }, [currentStatus]);

  if (feed.length === 0) return null;

  return (
    <div className="glass-card feed-card">
      <h2 className="section-title">Alert Feed</h2>
      <div className="feed-list">
        <AnimatePresence>
          {feed.map((item, i) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="feed-item flex-between"
            >
              <div className="feed-left">
                <span className="feed-time mono">
                  {new Date(item.id).toLocaleTimeString([], { hour12: false })}
                </span>
                <span className="feed-diagnosis">{item.plan?.diagnosis.split(' on ')[0]}</span>
              </div>
              <div className="feed-meta">
                <span className={`chip chip-${item.plan?.severity}`}>{item.plan?.severity}</span>
                <span className={`badge action-${item.plan?.action}`}>{item.plan?.action}</span>
                <span className={`badge badge-${item.status}`}>{item.status}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
