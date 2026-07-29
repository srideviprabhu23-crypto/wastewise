import { processBinDensityAnalysis } from '../agents/binDensityAgent.js';
import { processLogisticsRouting } from '../agents/routingAgent.js';
import { processRecyclingAnalytics } from '../agents/analyticsAgent.js';
import { processCampaignGeneration } from '../agents/campaignAgent.js';
import { store } from '../db/store.js';

export interface WorkflowEventInput {
  triggerType: 'BIN_OVERFLOW' | 'TRAFFIC_CHANGE' | 'ROAD_CLOSURE' | 'DEMO_PIPELINE' | 'MANUAL_OPTIMIZE';
  binId?: string;
  neighborhood?: string;
}

export class ToolRegistry {
  public static getBinStatus(binId?: string) {
    if (binId) return store.bins.find(b => b.binId === binId || b.id === binId);
    return store.bins;
  }

  public static getNearbyBins(lat: number, lng: number, maxDistKm = 3) {
    return store.bins.filter(b => {
      const d = Math.sqrt(Math.pow(b.lat - lat, 2) + Math.pow(b.lng - lng, 2)) * 111;
      return d <= maxDistKm;
    });
  }

  public static getTruckStatus(truckId?: string) {
    if (truckId) return store.trucks.find(t => t.truckId === truckId || t.id === truckId);
    return store.trucks;
  }

  public static getTrafficStatus(neighborhood?: string) {
    if (neighborhood) return store.trafficEvents.filter(t => t.neighborhood === neighborhood);
    return store.trafficEvents;
  }

  public static getRoadClosures(neighborhood?: string) {
    if (neighborhood) return store.roadClosures.filter(rc => rc.neighborhood === neighborhood);
    return store.roadClosures;
  }

  public static async optimizeMultiTruckRoutes(targetBinIds?: string[]) {
    return await processLogisticsRouting({ targetBinIds });
  }

  public static async getWasteAnalytics() {
    return await processRecyclingAnalytics();
  }

  public static async generateCampaign(neighborhood: string) {
    return await processCampaignGeneration({ neighborhood });
  }

  public static saveAgentState() {
    store.saveToDisk();
    return { status: 'PERSISTED', timestamp: new Date().toISOString() };
  }

  public static retrieveAgentState() {
    return {
      binsCount: store.bins.length,
      trucksCount: store.trucks.length,
      routesCount: store.routes.length,
      lastEvent: store.agentEvents[0] || null
    };
  }
}

export async function runMultiAgentOrchestration(eventInput: WorkflowEventInput) {
  const orchestratorStartTime = Date.now();
  console.log(`[Orchestrator] Triggered workflow event: ${eventInput.triggerType}`);

  const executionSteps: { agent: string; action: string; outcome: string; latencyMs: number }[] = [];

  // Step 1: Bin Density Analysis
  let targetBinId = eventInput.binId;
  if (!targetBinId) {
    // pick top critical bin or default BIN-005
    const crit = store.bins.find(b => b.status === 'CRITICAL');
    targetBinId = crit ? crit.binId : 'BIN-005';
  }

  const s1Start = Date.now();
  const binResult = await processBinDensityAnalysis({ binId: targetBinId, fillLevel: 97 });
  executionSteps.push({
    agent: 'Bin Density Agent',
    action: `Evaluated ${targetBinId}`,
    outcome: `Status: ${binResult.status}, Priority: ${binResult.priority}, Fill: ${binResult.fillLevel}%`,
    latencyMs: Date.now() - s1Start
  });

  // Step 2: Routing Agent Invocation
  const s2Start = Date.now();
  const routingResult = await processLogisticsRouting({ targetBinIds: [targetBinId] });
  executionSteps.push({
    agent: 'Routing Agent',
    action: `Calculated multi-truck VRP solution`,
    outcome: `Generated ${routingResult.routes.length} route(s), Total distance: ${routingResult.totalDistanceKm} km`,
    latencyMs: Date.now() - s2Start
  });

  // Step 3: Recycling Analytics Evaluation
  const s3Start = Date.now();
  const analyticsResult = await processRecyclingAnalytics();
  const targetNeighborhood = eventInput.neighborhood || 'RS Puram';
  executionSteps.push({
    agent: 'Recycling Analytics Agent',
    action: `Compiled 30-day waste breakdown`,
    outcome: `Landfill diversion: ${analyticsResult.overallLandfillDiversionPct}%, High risk zone: ${targetNeighborhood}`,
    latencyMs: Date.now() - s3Start
  });

  // Step 4: Civic Campaign Agent Generation
  const s4Start = Date.now();
  const campaignResult = await processCampaignGeneration({ neighborhood: targetNeighborhood });
  executionSteps.push({
    agent: 'Civic Campaign Agent',
    action: `Created campaign for ${targetNeighborhood}`,
    outcome: `Title: "${campaignResult.titleEn}" / "${campaignResult.titleTa}"`,
    latencyMs: Date.now() - s4Start
  });

  const totalLatencyMs = Date.now() - orchestratorStartTime;

  // Record Orchestrator Event
  store.agentEvents.unshift({
    id: `EVT-${Date.now().toString().slice(-6)}`,
    agentName: 'Orchestrator',
    eventType: 'WORKFLOW_PIPELINE_EXECUTED',
    inputSummary: `Workflow triggered by ${eventInput.triggerType}`,
    outputSummary: `Execution completed across 4 agents in ${totalLatencyMs}ms. Route pending human approval.`,
    toolUsed: 'saveAgentState',
    reasoning: `Executed full LlamaIndex workflow pipeline: Bin Density -> Routing -> Analytics -> Campaign.`,
    latencyMs: totalLatencyMs,
    timestamp: new Date().toISOString(),
    status: 'SUCCESS'
  });

  ToolRegistry.saveAgentState();

  return {
    triggerType: eventInput.triggerType,
    totalLatencyMs,
    executionSteps,
    binResult,
    routingResult,
    analyticsResult,
    campaignResult
  };
}
