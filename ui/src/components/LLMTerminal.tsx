import React, { useEffect, useState, useRef } from 'react';
import { Terminal } from 'lucide-react';

interface Props {
  currentEvent: any;
}

export const LLMTerminal: React.FC<Props> = ({ currentEvent }) => {
  const [typedPlan, setTypedPlan] = useState<string>('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Typewriter effect to make it look like the AI is currently thinking and streaming output
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    if (currentEvent) {
      setTypedPlan('');
      
      const fullText = JSON.stringify({
         diagnosis: currentEvent.diagnosis,
         action: currentEvent.action,
         targetId: currentEvent.target_id,
         severity: currentEvent.severity
       }, null, 2);
       
      let i = 0;
      const typeNextChar = () => {
         if (i < fullText.length) {
            setTypedPlan(prev => prev + fullText.charAt(i));
            i++;
            timeoutRef.current = setTimeout(typeNextChar, 10);
         }
      };
      
      typeNextChar();
    }
  }, [currentEvent]);

  return (
    <div className="glass-card flex flex-col h-full bg-[#0a0f1eb3] overflow-hidden">
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3 shrink-0">
        <Terminal size={18} className="text-cyan-400" />
        <span className="text-sm font-mono text-cyan-400 tracking-wider">DOZEN_AI // LLM_THINKING</span>
      </div>
      
      <div className="flex-1 overflow-y-auto font-mono text-xs text-green-400 whitespace-pre leading-relaxed p-1">
        {currentEvent ? (
           <>
              <div className="text-slate-400 opacity-60 mb-2">
                 {'>'} Analyzing webhook payload for alert: {currentEvent.alert_name}<br/>
                 {'>'} Requesting Gradient inference (llama3-8b-instruct)...<br/>
                 {'>'} Inference returned JSON:
              </div>
              <div>{typedPlan}<span className="animate-pulse bg-green-400 w-2 h-3 inline-block ml-1 align-middle"></span></div>
           </>
        ) : (
           <div className="animate-pulse opacity-50 text-slate-400">{'>'} Waiting for incoming alerts...</div>
        )}
      </div>
    </div>
  );
};
