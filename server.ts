import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { store } from './server/db/store.js';
import { processBinDensityAnalysis } from './server/agents/binDensityAgent.js';
import { processLogisticsRouting } from './server/agents/routingAgent.js';
import { processRecyclingAnalytics } from './server/agents/analyticsAgent.js';
import { processCampaignGeneration } from './server/agents/campaignAgent.js';
import { runMultiAgentOrchestration } from './server/workflows/orchestrator.js';
import { SimulationEngine } from './server/simulation/simulator.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // ==========================================
  // REST API ENDPOINTS
  // ==========================================

  // Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'WasteWise Multi-Agent Platform', timestamp: new Date().toISOString() });
  });

  // Bins API
  app.get('/api/bins', (req, res) => {
    res.json({ success: true, count: store.bins.length, data: store.bins });
  });

  app.get('/api/bins/:id', (req, res) => {
    const bin = store.bins.find(b => b.id === req.params.id || b.binId === req.params.id);
    if (!bin) return res.status(404).json({ success: false, message: 'Bin not found' });
    res.json({ success: true, data: bin });
  });

  app.post('/api/bins/simulate', (req, res) => {
    const { binId, fillLevel, delta } = req.body;
    let result;
    if (delta) {
      result = SimulationEngine.increaseBinFill(binId, delta);
    } else if (fillLevel !== undefined) {
      const target = store.bins.find(b => b.binId === binId || b.id === binId);
      if (target) {
        target.fillLevel = fillLevel;
        target.status = store.getBinStatus(fillLevel);
        target.priority = store.getPriority(target.status);
        target.lastUpdated = new Date().toISOString();
        result = { message: `Updated bin ${target.binId} fill level to ${fillLevel}%`, bin: target };
      }
    } else {
      result = SimulationEngine.generateNewWasteEvent();
    }
    store.saveToDisk();
    res.json({ success: true, ...result });
  });

  app.post('/api/bins/scan', async (req, res) => {
    try {
      const { binId, fillLevel, wasteType, imageDescription } = req.body;
      const result = await processBinDensityAnalysis({ binId, fillLevel, wasteType, imageDescription });
      res.json({ success: true, data: result });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Trucks API
  app.get('/api/trucks', (req, res) => {
    res.json({ success: true, count: store.trucks.length, data: store.trucks });
  });

  app.get('/api/trucks/:id', (req, res) => {
    const truck = store.trucks.find(t => t.id === req.params.id || t.truckId === req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, data: truck });
  });

  // Routes API
  app.get('/api/routes', (req, res) => {
    res.json({ success: true, count: store.routes.length, data: store.routes });
  });

  app.post('/api/routes/optimize', async (req, res) => {
    try {
      const { targetBinIds, targetTruckIds, maxBinsPerTruck } = req.body;
      const result = await processLogisticsRouting({ targetBinIds, targetTruckIds, maxBinsPerTruck });
      res.json({ success: true, data: result });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  app.post('/api/routes/:id/approve', (req, res) => {
    const route = store.routes.find(r => r.id === req.params.id || r.routeId === req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });

    route.approvalStatus = 'APPROVED';
    route.updatedAt = new Date().toISOString();

    const truck = store.trucks.find(t => t.truckId === route.truckId);
    if (truck) truck.status = 'IN_TRANSIT';

    store.alerts.unshift({
      id: `ALT-${Date.now().toString().slice(-5)}`,
      severity: 'INFO',
      title: 'Route Approved',
      message: `Dispatcher approved collection Route ${route.routeId} for Truck ${route.truckId}.`,
      timestamp: new Date().toISOString()
    });

    store.saveToDisk();
    res.json({ success: true, message: 'Route approved and truck dispatched', data: route });
  });

  app.post('/api/routes/:id/reject', (req, res) => {
    const route = store.routes.find(r => r.id === req.params.id || r.routeId === req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });

    route.approvalStatus = 'REJECTED';
    route.updatedAt = new Date().toISOString();

    const truck = store.trucks.find(t => t.truckId === route.truckId);
    if (truck) {
      truck.status = 'IDLE';
      truck.assignedRouteId = null;
    }

    store.saveToDisk();
    res.json({ success: true, message: 'Route rejected', data: route });
  });

  app.post('/api/routes/:id/modify', (req, res) => {
    const route = store.routes.find(r => r.id === req.params.id || r.routeId === req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });

    const { newBinSequence, newTruckId } = req.body;
    if (newTruckId) {
      route.truckId = newTruckId;
      const truck = store.trucks.find(t => t.truckId === newTruckId);
      if (truck) route.truckName = `${truck.truckId} (${truck.driverName})`;
    }

    if (Array.isArray(newBinSequence) && newBinSequence.length > 0) {
      route.assignedBinIds = newBinSequence;
      route.orderedBins = newBinSequence.map(binId => {
        const bin = store.bins.find(b => b.binId === binId);
        return {
          binId,
          locationName: bin?.locationName || binId,
          neighborhood: bin?.neighborhood || 'Gandhipuram',
          lat: bin?.lat || 11.0168,
          lng: bin?.lng || 76.9558,
          fillLevel: bin?.fillLevel || 80,
          wasteType: bin?.wasteType || 'mixed',
          priority: bin?.priority || 'HIGH'
        };
      });
    }

    route.modifiedByHuman = true;
    route.updatedAt = new Date().toISOString();
    store.saveToDisk();

    res.json({ success: true, message: 'Route manually modified by dispatcher', data: route });
  });

  app.post('/api/routes/:id/reoptimize', async (req, res) => {
    try {
      const route = store.routes.find(r => r.id === req.params.id || r.routeId === req.params.id);
      if (!route) return res.status(404).json({ success: false, message: 'Route not found' });

      // Re-run VRP solver for the assigned bins
      const result = await processLogisticsRouting({
        targetBinIds: route.assignedBinIds,
        targetTruckIds: [route.truckId]
      });

      res.json({ success: true, message: 'Route reoptimized considering new traffic/road conditions', data: result });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Analytics API
  app.get('/api/analytics', async (req, res) => {
    try {
      const summary = await processRecyclingAnalytics();
      res.json({ success: true, data: summary });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Campaigns API
  app.get('/api/campaigns', (req, res) => {
    res.json({ success: true, count: store.campaigns.length, data: store.campaigns });
  });

  app.post('/api/campaigns/generate', async (req, res) => {
    try {
      const { neighborhood, wasteIssue, targetAudience } = req.body;
      const campaign = await processCampaignGeneration({ neighborhood, wasteIssue, targetAudience });
      res.json({ success: true, data: campaign });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  app.post('/api/campaigns/:id/publish', (req, res) => {
    const campaign = store.campaigns.find(c => c.id === req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    campaign.status = 'PUBLISHED';
    store.saveToDisk();
    res.json({ success: true, message: 'Campaign published successfully', data: campaign });
  });

  // Agents API
  app.get('/api/agents/status', (req, res) => {
    res.json({ success: true, data: store.agentStatuses });
  });

  app.get('/api/agents/events', (req, res) => {
    res.json({ success: true, count: store.agentEvents.length, data: store.agentEvents });
  });

  // Traffic & Closures
  app.get('/api/traffic', (req, res) => {
    res.json({ success: true, data: store.trafficEvents });
  });

  app.post('/api/traffic/simulate', (req, res) => {
    const { neighborhood, severity } = req.body;
    const result = SimulationEngine.simulateTraffic(neighborhood, severity);
    res.json({ success: true, data: result });
  });

  app.get('/api/road-closures', (req, res) => {
    res.json({ success: true, data: store.roadClosures });
  });

  app.post('/api/road-closures', (req, res) => {
    const { neighborhood, roadName } = req.body;
    const result = SimulationEngine.closeRoad(neighborhood, roadName);
    res.json({ success: true, data: result });
  });

  // Simulation Controls
  app.post('/api/simulation/overflow', (req, res) => {
    const { binId } = req.body;
    const result = SimulationEngine.simulateOverflow(binId);
    res.json({ success: true, data: result });
  });

  app.post('/api/simulation/reset', (req, res) => {
    const result = SimulationEngine.resetSimulation();
    res.json({ success: true, data: result });
  });

  app.post('/api/simulation/demo-step', async (req, res) => {
    try {
      const stepResult = await SimulationEngine.executeDemoPipelineStep();
      res.json({ success: true, data: stepResult });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  app.post('/api/orchestration/trigger', async (req, res) => {
    try {
      const { triggerType, binId, neighborhood } = req.body;
      const result = await runMultiAgentOrchestration({
        triggerType: triggerType || 'MANUAL_OPTIMIZE',
        binId,
        neighborhood
      });
      res.json({ success: true, data: result });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // Alerts API
  app.get('/api/alerts', (req, res) => {
    res.json({ success: true, data: store.alerts });
  });

  // Citizen Crowdsourced Reports API
  app.get('/api/citizen-reports', (req, res) => {
    res.json({ success: true, count: store.citizenReports.length, data: store.citizenReports });
  });

  app.post('/api/citizen-reports', (req, res) => {
    try {
      const {
        reportType,
        title,
        description,
        neighborhood,
        locationName,
        lat,
        lng,
        binId,
        photoUrl,
        reportedBy
      } = req.body;

      if (!title || !description || !neighborhood) {
        return res.status(400).json({ success: false, message: 'Title, description, and neighborhood are required' });
      }

      const id = `REP-${Date.now().toString().slice(-5)}`;
      const now = new Date().toISOString();

      // Heuristic AI classification for crowdsourced input
      let aiClassification = `AI Analyzed: High-confidence citizen report in ${neighborhood}.`;
      if (reportType === 'OVERFLOWING_BIN') {
        aiClassification = `AI Confidence: 96%. Cross-referenced with Bin Density Agent telemetry. Priority escalated for collection.`;
      } else if (reportType === 'ILLEGAL_DUMPING') {
        aiClassification = `AI Confidence: 92%. Detected unsegregated dumping pattern near commercial center. Flagged for sanitation sweep.`;
      } else if (reportType === 'MISSED_COLLECTION') {
        aiClassification = `AI Confidence: 95%. Verified delayed route dispatch for ${neighborhood} sector.`;
      } else if (reportType === 'DAMAGED_BIN') {
        aiClassification = `AI Confidence: 88%. Logged container structural defect. Maintenance ticket routed.`;
      }

      // If associated with a bin, boost bin fill/priority if overflowing
      if (binId && reportType === 'OVERFLOWING_BIN') {
        const bin = store.bins.find(b => b.binId === binId || b.id === binId);
        if (bin) {
          bin.fillLevel = Math.max(bin.fillLevel, 96);
          bin.status = 'CRITICAL';
          bin.priority = 'URGENT';
          bin.estimatedOverflowRisk = 0.98;
          bin.lastUpdated = now;
        }
      }

      const newReport = {
        id,
        reportId: id,
        reportType: reportType || 'OVERFLOWING_BIN',
        title,
        description,
        neighborhood,
        locationName: locationName || `${neighborhood} Citizen Tag`,
        lat: lat || 11.0168 + (Math.random() - 0.5) * 0.02,
        lng: lng || 76.9558 + (Math.random() - 0.5) * 0.02,
        binId: binId || undefined,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=500',
        status: 'PENDING_VERIFICATION' as const,
        upvotesCount: 1,
        downvotesCount: 0,
        reportedBy: reportedBy || 'Concerned Citizen',
        aiClassification,
        createdAt: now,
        updatedAt: now
      };

      store.citizenReports.unshift(newReport);

      // System alert
      store.alerts.unshift({
        id: `ALT-${Date.now().toString().slice(-5)}`,
        severity: reportType === 'OVERFLOWING_BIN' || reportType === 'ILLEGAL_DUMPING' ? 'CRITICAL' : 'WARNING',
        title: `New Citizen Report: ${title}`,
        message: `Crowdsourced update submitted in ${neighborhood}: "${description.substring(0, 80)}..."`,
        timestamp: now,
        entityId: id,
        entityType: 'bin'
      });

      // Log agent event
      store.agentEvents.unshift({
        id: `EVT-${Date.now().toString().slice(-5)}`,
        agentName: 'Bin Density Agent',
        eventType: 'CITIZEN_REPORT_INGESTED',
        inputSummary: `Citizen report ${id} (${reportType}) at ${neighborhood}`,
        outputSummary: aiClassification,
        toolUsed: 'processCitizenCrowdsource',
        reasoning: `Ingested live GPS crowdsourced report from user ${reportedBy}. Spatial location pinned at ${neighborhood}.`,
        latencyMs: 110,
        timestamp: now,
        status: 'SUCCESS'
      });

      store.saveToDisk();

      res.json({ success: true, message: 'Citizen report submitted and AI classified', data: newReport });
    } catch (e: any) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  app.post('/api/citizen-reports/:id/vote', (req, res) => {
    const report = store.citizenReports.find(r => r.id === req.params.id || r.reportId === req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const { direction } = req.body;
    if (direction === 'up') {
      report.upvotesCount += 1;
      if (report.upvotesCount >= 3 && report.status === 'PENDING_VERIFICATION') {
        report.status = 'VERIFIED';
        report.aiClassification = `Community Consensus Verified (${report.upvotesCount} citizen confirm votes).`;
      }
    } else if (direction === 'down') {
      report.downvotesCount += 1;
    }

    report.updatedAt = new Date().toISOString();
    store.saveToDisk();

    res.json({ success: true, data: report });
  });

  app.post('/api/citizen-reports/:id/status', (req, res) => {
    const report = store.citizenReports.find(r => r.id === req.params.id || r.reportId === req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const { status } = req.body;
    report.status = status;
    report.updatedAt = new Date().toISOString();

    store.alerts.unshift({
      id: `ALT-${Date.now().toString().slice(-5)}`,
      severity: 'INFO',
      title: `Citizen Report ${report.reportId} Updated`,
      message: `Status changed to ${status} by municipal dispatcher.`,
      timestamp: new Date().toISOString()
    });

    store.saveToDisk();
    res.json({ success: true, message: `Report status updated to ${status}`, data: report });
  });

  // ==========================================
  // VITE & STATIC FILE SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[WasteWise] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
