export type WasteType = 'mixed' | 'organic' | 'plastic' | 'paper' | 'glass';
export type BinStatus = 'EMPTY' | 'NORMAL' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type PriorityLevel = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type TruckStatus = 'IDLE' | 'IN_TRANSIT' | 'COLLECTING' | 'MAINTENANCE';
export type RouteApprovalStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED';
export type TrafficSeverity = 'LIGHT' | 'MODERATE' | 'HEAVY' | 'BLOCKED';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type UserRole = 'ADMIN' | 'DISPATCHER' | 'ANALYST';

export interface HistoricalReading {
  timestamp: string;
  fillLevel: number;
}

export interface Bin {
  id: string;
  binId: string;
  locationName: string;
  neighborhood: string;
  lat: number;
  lng: number;
  fillLevel: number; // 0 - 100%
  wasteType: WasteType;
  status: BinStatus;
  priority: PriorityLevel;
  estimatedOverflowRisk: number; // 0 - 1
  lastUpdated: string;
  historicalReadings: HistoricalReading[];
  imageUrl?: string;
}

export interface Truck {
  id: string;
  truckId: string;
  driverName: string;
  capacityKg: number;
  currentLoadKg: number;
  fuelLevel: number; // 0 - 100%
  currentLat: number;
  currentLng: number;
  status: TruckStatus;
  assignedRouteId?: string | null;
}

export interface RouteBin {
  binId: string;
  locationName: string;
  neighborhood: string;
  lat: number;
  lng: number;
  fillLevel: number;
  wasteType: WasteType;
  priority: PriorityLevel;
}

export interface Route {
  id: string;
  routeId: string;
  truckId: string;
  truckName: string;
  assignedBinIds: string[];
  orderedBins: RouteBin[];
  totalDistanceKm: number;
  estimatedTimeMin: number;
  capacityUsagePct: number;
  trafficImpact: TrafficSeverity;
  reason: string;
  approvalStatus: RouteApprovalStatus;
  modifiedByHuman: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WasteBreakdown {
  plastic: number; // percentage
  organic: number;
  paper: number;
  glass: number;
  mixed: number;
}

export interface WasteHistory {
  id: string;
  neighborhood: string;
  date: string;
  totalVolumeTons: number;
  recyclingRatePct: number;
  separationRatePct: number;
  landfillDiversionPct: number;
  breakdown: WasteBreakdown;
}

export interface Campaign {
  id: string;
  neighborhood: string;
  wasteIssue: string;
  titleEn: string;
  titleTa: string;
  explanationEn: string;
  explanationTa: string;
  citizenActionEn: string;
  citizenActionTa: string;
  posterCopyEn: string;
  posterCopyTa: string;
  socialMediaEn: string;
  socialMediaTa: string;
  targetGroup: string;
  duration: string;
  expectedImpact: string;
  status: 'DRAFT' | 'APPROVED' | 'PUBLISHED';
  createdAt: string;
}

export interface AgentEvent {
  id: string;
  agentName: 'Bin Density Agent' | 'Routing Agent' | 'Recycling Analytics Agent' | 'Civic Campaign Agent' | 'Orchestrator';
  eventType: string;
  inputSummary: string;
  outputSummary: string;
  toolUsed?: string;
  reasoning: string;
  latencyMs: number;
  timestamp: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
}

export interface TrafficEvent {
  id: string;
  roadName: string;
  neighborhood: string;
  severity: TrafficSeverity;
  description: string;
  active: boolean;
  lat: number;
  lng: number;
}

export interface RoadClosure {
  id: string;
  roadName: string;
  neighborhood: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  description: string;
  active: boolean;
}

export interface SystemAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  entityId?: string;
  entityType?: 'bin' | 'truck' | 'route' | 'agent';
}

export interface AgentStatus {
  id: string;
  name: string;
  role: string;
  status: 'IDLE' | 'PROCESSING' | 'ACTIVE' | 'OFFLINE';
  lastAction: string;
  latencyMs: number;
  eventsCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface SystemMetrics {
  totalBins: number;
  criticalBins: number;
  overflowingBins: number;
  activeTrucks: number;
  availableTrucks: number;
  routesGenerated: number;
  routesAwaitingApproval: number;
  recyclingRatePct: number;
  landfillDiversionPct: number;
  campaignReach: number;
  avgRouteGenerationLatencyMs: number;
}

export type CitizenReportType = 'OVERFLOWING_BIN' | 'ILLEGAL_DUMPING' | 'MISSED_COLLECTION' | 'DAMAGED_BIN' | 'LITTER_HOTSPOT';
export type CitizenReportStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'IN_PROGRESS' | 'RESOLVED';

export interface CitizenReport {
  id: string;
  reportId: string;
  reportType: CitizenReportType;
  title: string;
  description: string;
  neighborhood: string;
  locationName: string;
  lat: number;
  lng: number;
  binId?: string;
  photoUrl?: string;
  status: CitizenReportStatus;
  upvotesCount: number;
  downvotesCount: number;
  reportedBy: string;
  aiClassification?: string;
  createdAt: string;
  updatedAt: string;
}
