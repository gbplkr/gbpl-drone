export type FireSeverityLevel = '심각' | '중간' | '경미';
export type EventType = '화염' | '연기' | '온도상승' | '폭발의심';
export type SourceType = 'CCTV' | 'Drone';
export type CameraStatus = 'online' | 'offline';
export type SignalQuality = 'Good' | 'Fair' | 'Poor';

export interface Camera {
  id: string;
  name: string;
  location: string;
  address: string;
  status: CameraStatus;
  todayEvents: number;
  fps: number;
  bitrate: number;
  resolution: string;
  signalQuality: SignalQuality;
  gps: { lat: number; lng: number };
  direction: string;
  lastError?: string;
}

export interface FireEvent {
  id: string;
  source: SourceType;
  cameraId?: string;
  cameraName?: string;
  droneId?: string;
  detectionTime: string;
  severity: FireSeverityLevel;
  eventType: EventType;
  fsriRisk: number; // Fire Safety Risk Index (0-100)
  confidence: number;
  thumbnailUrl: string;
  location: string;
  address: string;
  gps: { lat: number; lng: number };
  altitude?: number;
  distance?: number;
  flightPath?: { lat: number; lng: number }[];
  duration: number; // seconds
  flameCount: number;
  smokeCount: number;
  objectCount: number;
}

export interface FireDetectedObject {
  id: string;
  eventId: string;
  objectClass: 'flame' | 'smoke' | 'heat';
  size: { width: number; height: number };
  confidence: number;
  frameNumber: number;
  boundingBox: { x: number; y: number; width: number; height: number };
  timestamp: string;
}

export interface FireDashboardStats {
  activeCameras: number;
  todayEvents: number;
  falsePositiveRate: number;
  criticalEvents: number;
  recentDroneUploads: number;
  onlineCameras: number;
  offlineCameras: number;
  errorCameras: number;
}

export interface FireStatistics {
  flame: { total: number; critical: number; moderate: number; minor: number };
  smoke: { total: number; critical: number; moderate: number; minor: number };
  other: { total: number; critical: number; moderate: number; minor: number };
}

export interface FireReport {
  id: string;
  eventId: string;
  detectionTime: string;
  source: SourceType;
  address: string;
  gps: { lat: number; lng: number };
  equipmentInfo: string;
  inspector: string;
  severity: FireSeverityLevel;
  fsriRisk: number;
  eventType: EventType;
  totalDuration: number;
  riskTrend: { time: string; risk: number }[];
  snapshots: { url: string; label: string; timestamp: string }[];
  smokePattern: string;
  flamePattern: string;
  bboxChange: number;
  confidenceChange: number;
  fsriRationale: string;
  timelineSummary: string;
  recommendations: string[];
}
