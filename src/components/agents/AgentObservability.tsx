import React from 'react';
import { Bot, Cpu, Zap, Activity, Clock, Terminal, Wrench, CheckCircle2 } from 'lucide-react';
import { AgentStatus, AgentEvent } from '../../types.js';

interface AgentObservabilityProps {
  agentStatuses: AgentStatus[];
  agentEvents: AgentEvent[];
  onTriggerOrchestration: () => void;
}

export const AgentObservability: React.FC<AgentObservabilityProps> = ({
  agentStatuses,
  agentEvents,
  onTriggerOrchestration
}) => {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-emerald-600" />
            MULTI-AGENT SYSTEM OBSERVABILITY CONTROL
          </h2>
          <p className="text-xs text-slate-500">LlamaIndex-style Workflow Architecture & Tool Execution Logs</p>
        </div>

        <button
          onClick={onTriggerOrchestration}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer flex items-center gap-2 shadow-xs"
        >
          <Zap className="w-4 h-4" />
          TRIGGER FULL MULTI-AGENT PIPELINE
        </button>
      </div>

      {/* Agents Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {agentStatuses.map((agent) => (
          <div
            key={agent.id}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-xs space-y-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">{agent.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  {agent.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-1">{agent.role}</p>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800">
              "{agent.lastAction}"
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-2 font-medium">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-cyan-600" /> Latency: {agent.latencyMs}ms</span>
              <span>Executed: {agent.eventsCount} events</span>
            </div>
          </div>
        ))}
      </div>

      {/* LlamaIndex Tool Execution Engine Log */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-600" />
            STATEFUL AGENT EVENT & TOOL EXECUTION TIMELINE
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">Concise User-Safe Reasoning Only</span>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {agentEvents.map((evt) => (
            <div
              key={evt.id}
              className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 transition-all hover:border-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-emerald-800">{evt.agentName}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-bold text-[10px]">
                    {evt.eventType}
                  </span>
                  {evt.toolUsed && (
                    <span className="px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold flex items-center gap-1">
                      <Wrench className="w-3 h-3" /> Tool: {evt.toolUsed}
                    </span>
                  )}
                </div>
                <span className="text-slate-500 text-[10px] font-semibold">
                  {new Date(evt.timestamp).toLocaleTimeString()} • {evt.latencyMs}ms
                </span>
              </div>

              <div className="text-slate-900 font-sans font-semibold">{evt.inputSummary}</div>

              <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[11px] font-sans text-slate-800 shadow-xs">
                <span className="font-bold text-amber-800">Operational Decision Explanation: </span>
                {evt.reasoning}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
