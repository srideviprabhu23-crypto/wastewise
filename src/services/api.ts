import {
  Bin,
  Truck,
  Route,
  WasteHistory,
  Campaign,
  AgentEvent,
  TrafficEvent,
  RoadClosure,
  SystemAlert,
  AgentStatus
} from '../types.js';

const API_BASE = '/api';

export const api = {
  // Bins
  async getBins(): Promise<{ success: boolean; data: Bin[] }> {
    const res = await fetch(`${API_BASE}/bins`);
    return await res.json();
  },

  async getBin(id: string): Promise<{ success: boolean; data: Bin }> {
    const res = await fetch(`${API_BASE}/bins/${id}`);
    return await res.json();
  },

  async simulateBinFill(binId?: string, delta?: number): Promise<any> {
    const res = await fetch(`${API_BASE}/bins/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ binId, delta })
    });
    return await res.json();
  },

  async scanBinImage(binId: string, imageDescription: string): Promise<any> {
    const res = await fetch(`${API_BASE}/bins/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ binId, imageDescription })
    });
    return await res.json();
  },

  // Trucks
  async getTrucks(): Promise<{ success: boolean; data: Truck[] }> {
    const res = await fetch(`${API_BASE}/trucks`);
    return await res.json();
  },

  // Routes
  async getRoutes(): Promise<{ success: boolean; data: Route[] }> {
    const res = await fetch(`${API_BASE}/routes`);
    return await res.json();
  },

  async optimizeRoutes(targetBinIds?: string[]): Promise<any> {
    const res = await fetch(`${API_BASE}/routes/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetBinIds })
    });
    return await res.json();
  },

  async approveRoute(routeId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/routes/${routeId}/approve`, {
      method: 'POST'
    });
    return await res.json();
  },

  async rejectRoute(routeId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/routes/${routeId}/reject`, {
      method: 'POST'
    });
    return await res.json();
  },

  async modifyRoute(routeId: string, newBinSequence?: string[], newTruckId?: string): Promise<any> {
    const res = await fetch(`${API_BASE}/routes/${routeId}/modify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newBinSequence, newTruckId })
    });
    return await res.json();
  },

  async reoptimizeRoute(routeId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/routes/${routeId}/reoptimize`, {
      method: 'POST'
    });
    return await res.json();
  },

  // Analytics
  async getAnalytics(): Promise<any> {
    const res = await fetch(`${API_BASE}/analytics`);
    return await res.json();
  },

  // Campaigns
  async getCampaigns(): Promise<{ success: boolean; data: Campaign[] }> {
    const res = await fetch(`${API_BASE}/campaigns`);
    return await res.json();
  },

  async generateCampaign(neighborhood: string, wasteIssue?: string): Promise<any> {
    const res = await fetch(`${API_BASE}/campaigns/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ neighborhood, wasteIssue })
    });
    return await res.json();
  },

  async publishCampaign(campaignId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/campaigns/${campaignId}/publish`, {
      method: 'POST'
    });
    return await res.json();
  },

  // Agent Status & Events
  async getAgentStatuses(): Promise<{ success: boolean; data: AgentStatus[] }> {
    const res = await fetch(`${API_BASE}/agents/status`);
    return await res.json();
  },

  async getAgentEvents(): Promise<{ success: boolean; data: AgentEvent[] }> {
    const res = await fetch(`${API_BASE}/agents/events`);
    return await res.json();
  },

  // Simulation & Traffic
  async simulateOverflow(binId = 'BIN-005'): Promise<any> {
    const res = await fetch(`${API_BASE}/simulation/overflow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ binId })
    });
    return await res.json();
  },

  async simulateTraffic(neighborhood = 'Gandhipuram'): Promise<any> {
    const res = await fetch(`${API_BASE}/traffic/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ neighborhood, severity: 'HEAVY' })
    });
    return await res.json();
  },

  async closeRoad(neighborhood = 'RS Puram', roadName = 'DB Road North Axis'): Promise<any> {
    const res = await fetch(`${API_BASE}/road-closures`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ neighborhood, roadName })
    });
    return await res.json();
  },

  async resetSimulation(): Promise<any> {
    const res = await fetch(`${API_BASE}/simulation/reset`, {
      method: 'POST'
    });
    return await res.json();
  },

  async executeDemoStep(): Promise<any> {
    const res = await fetch(`${API_BASE}/simulation/demo-step`, {
      method: 'POST'
    });
    return await res.json();
  },

  async triggerOrchestration(triggerType = 'MANUAL_OPTIMIZE'): Promise<any> {
    const res = await fetch(`${API_BASE}/orchestration/trigger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggerType })
    });
    return await res.json();
  },

  // Alerts
  async getAlerts(): Promise<{ success: boolean; data: SystemAlert[] }> {
    const res = await fetch(`${API_BASE}/alerts`);
    return await res.json();
  },

  // Traffic & Road Closures
  async getTraffic(): Promise<{ success: boolean; data: TrafficEvent[] }> {
    const res = await fetch(`${API_BASE}/traffic`);
    return await res.json();
  },

  async getRoadClosures(): Promise<{ success: boolean; data: RoadClosure[] }> {
    const res = await fetch(`${API_BASE}/road-closures`);
    return await res.json();
  },

  // Citizen Reports
  async getCitizenReports(): Promise<{ success: boolean; data: any[] }> {
    const res = await fetch(`${API_BASE}/citizen-reports`);
    return await res.json();
  },

  async createCitizenReport(reportData: any): Promise<any> {
    const res = await fetch(`${API_BASE}/citizen-reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reportData)
    });
    return await res.json();
  },

  async voteCitizenReport(id: string, direction: 'up' | 'down'): Promise<any> {
    const res = await fetch(`${API_BASE}/citizen-reports/${id}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    return await res.json();
  },

  async updateCitizenReportStatus(id: string, status: string): Promise<any> {
    const res = await fetch(`${API_BASE}/citizen-reports/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return await res.json();
  }
};
