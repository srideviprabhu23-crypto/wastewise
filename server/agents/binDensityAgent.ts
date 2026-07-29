import { GoogleGenAI } from '@google/genai';
import { Bin, BinStatus, PriorityLevel } from '../../src/types.js';
import { store } from '../db/store.js';

export interface BinScanInput {
  binId: string;
  fillLevel?: number;
  wasteType?: string;
  imageDescription?: string;
}

export interface BinAnalysisResult {
  binId: string;
  fillLevel: number;
  status: BinStatus;
  priority: PriorityLevel;
  estimatedOverflowRisk: number;
  reasoning: string;
}

export async function processBinDensityAnalysis(input: BinScanInput): Promise<BinAnalysisResult> {
  const startTime = Date.now();
  const existingBin = store.bins.find(b => b.id === input.binId || b.binId === input.binId);
  
  let fillLevel = input.fillLevel !== undefined ? input.fillLevel : (existingBin ? existingBin.fillLevel : 50);
  let reasoning = '';

  // If an image description is provided or key is available, use Gemini to refine visual inspection analysis
  if (input.imageDescription && process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an AI Computer Vision Bin Density Specialist for WasteWise Municipal System.
Analyze this dumpster image observation: "${input.imageDescription}".
Return JSON format strictly:
{
  "estimatedFillLevel": number (0-100),
  "wasteType": "mixed" | "organic" | "plastic" | "paper" | "glass",
  "overflowRisk": number (0.0 to 1.0),
  "visualNotes": "concise description"
}`
      });

      const text = response.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (typeof parsed.estimatedFillLevel === 'number') {
          fillLevel = Math.max(0, Math.min(100, Math.round(parsed.estimatedFillLevel)));
        }
        reasoning = `CV Vision Model: ${parsed.visualNotes || 'Visual inspection complete'}. Overflow risk estimated at ${parsed.overflowRisk}.`;
      }
    } catch (e) {
      console.warn('[BinDensityAgent] Gemini CV vision processing fallback:', e);
    }
  }

  // Fallback / standard analytical rules
  const status = store.getBinStatus(fillLevel);
  const priority = store.getPriority(status);
  const estimatedOverflowRisk = Math.min(1, Math.round((fillLevel / 100) * (fillLevel > 90 ? 1.15 : 1.0) * 100) / 100);

  if (!reasoning) {
    reasoning = `Sensor reading calibrated at ${fillLevel}% capacity. Classified as ${status} status with ${priority} collection priority.`;
  }

  // Update bin state in database store
  if (existingBin) {
    existingBin.fillLevel = fillLevel;
    existingBin.status = status;
    existingBin.priority = priority;
    existingBin.estimatedOverflowRisk = estimatedOverflowRisk;
    existingBin.lastUpdated = new Date().toISOString();
    existingBin.historicalReadings.push({
      timestamp: new Date().toISOString(),
      fillLevel
    });
    if (existingBin.historicalReadings.length > 20) {
      existingBin.historicalReadings.shift();
    }
  }

  const latencyMs = Date.now() - startTime;

  // Record Agent Event in store
  store.agentEvents.unshift({
    id: `EVT-${Date.now().toString().slice(-6)}`,
    agentName: 'Bin Density Agent',
    eventType: 'BIN_DENSITY_EVALUATED',
    inputSummary: `Bin ${input.binId} fill reading: ${fillLevel}%`,
    outputSummary: `Status: ${status} | Priority: ${priority} | Risk: ${estimatedOverflowRisk}`,
    toolUsed: 'getBinStatus',
    reasoning: `Operational assessment: ${reasoning}`,
    latencyMs,
    timestamp: new Date().toISOString(),
    status: status === 'CRITICAL' ? 'WARNING' : 'SUCCESS'
  });

  // Create System Alert if CRITICAL
  if (status === 'CRITICAL') {
    store.alerts.unshift({
      id: `ALT-${Date.now().toString().slice(-5)}`,
      severity: 'CRITICAL',
      title: 'Bin Overflow Warning',
      message: `Bin ${input.binId} in ${existingBin?.locationName || 'municipal sector'} reached CRITICAL ${fillLevel}% capacity.`,
      timestamp: new Date().toISOString(),
      entityId: input.binId,
      entityType: 'bin'
    });
  }

  store.saveToDisk();

  return {
    binId: input.binId,
    fillLevel,
    status,
    priority,
    estimatedOverflowRisk,
    reasoning
  };
}
