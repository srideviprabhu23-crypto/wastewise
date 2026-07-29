import { GoogleGenAI } from '@google/genai';
import { Route, Truck } from '../../src/types.js';
import { solveVRP, VRPOptimizationRequest, VRPOptimizationResult } from '../routing/vrpSolver.js';
import { store } from '../db/store.js';

export async function processLogisticsRouting(request: VRPOptimizationRequest): Promise<VRPOptimizationResult> {
  const startTime = Date.now();
  
  // Call deterministic Vehicle Routing Engine
  const result = solveVRP(request);

  let operationalReasoning = result.reasoning.join(' ');

  // Enhance operational explanation using Gemini if key available
  if (process.env.GEMINI_API_KEY && result.routes.length > 0) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are the Logistics & Routing Agent for WasteWise municipal dispatch.
Summarize the AI route decision in 2 concise operational sentences for the dispatcher:
- Target Bins: ${result.routes.flatMap(r => r.assignedBinIds).join(', ')}
- Assigned Trucks: ${result.routes.map(r => r.truckName).join(', ')}
- Total Distance: ${result.totalDistanceKm} km
- Traffic Conditions: ${result.routes.map(r => r.trafficImpact).join(', ')}
- Road Closures Active: ${store.roadClosures.filter(rc => rc.active).map(rc => rc.roadName).join(', ') || 'None'}
Return concise operational reasoning without meta-commentary.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      if (response.text) {
        operationalReasoning = response.text.trim();
      }
    } catch (e) {
      console.warn('[RoutingAgent] Gemini route reasoning fallback:', e);
    }
  }

  // Update routes in store
  result.routes.forEach(newRoute => {
    // Check if route already exists or add to store
    const existingIndex = store.routes.findIndex(r => r.id === newRoute.id);
    if (existingIndex >= 0) {
      store.routes[existingIndex] = newRoute;
    } else {
      store.routes.unshift(newRoute);
    }

    // Update truck status
    const truck = store.trucks.find(t => t.truckId === newRoute.truckId);
    if (truck) {
      truck.assignedRouteId = newRoute.id;
    }
  });

  const latencyMs = Date.now() - startTime;

  // Log Agent Event
  store.agentEvents.unshift({
    id: `EVT-${Date.now().toString().slice(-6)}`,
    agentName: 'Routing Agent',
    eventType: 'ROUTE_PROPOSAL_GENERATED',
    inputSummary: `Optimized collection for ${result.routes.reduce((acc, r) => acc + r.assignedBinIds.length, 0)} bins`,
    outputSummary: `Generated ${result.routes.length} route(s). Distance: ${result.totalDistanceKm}km. Est Time: ${result.totalTimeMin}min.`,
    toolUsed: 'optimizeMultiTruckRoutes',
    reasoning: operationalReasoning,
    latencyMs,
    timestamp: new Date().toISOString(),
    status: 'SUCCESS'
  });

  store.saveToDisk();

  return result;
}
