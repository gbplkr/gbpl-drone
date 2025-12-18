export type SeverityLevel = '심각' | '중간' | '경미' | '정상';
export type DamageType = 'crack' | 'rebar' | 'spalling';
export type CardinalDirection = '동' | '서' | '남' | '북';

export interface Building {
  id: string;
  name: string;
  address: string;
  totalInspections: number;
  lastInspectionDate: string;
}

export type AnalysisStatus = 'pending' | 'analyzing' | 'completed';

export interface AnalysisSettings {
  confidenceThreshold: number;
  iouThreshold: number;
  imageSize: number;
}

export interface Inspection {
  id: string;
  buildingId: string;
  buildingName: string;
  address: string;
  inspectionDate: string;
  severity: SeverityLevel;
  shotCount: number;
  totalObjects: number;
  crackCount: number;
  rebarCount: number;
  spallingCount: number;
  analysisStatus: AnalysisStatus;
  analysisProgress?: number;
  analysisSettings?: AnalysisSettings;
  videoUrl?: string;
  totalFrames?: number;
}

export interface Shot {
  id: string;
  inspectionId: string;
  shotNumber: number;
  timestamp: string;
  severity: SeverityLevel;
  objectCount: number;
  thumbnailUrl: string;
  direction: CardinalDirection;
  altitude: number;
  gps: { lat: number; lng: number };
  distance: number;
  crackCount: number;
  rebarCount: number;
  spallingCount: number;
}

export interface DetectedObject {
  id: string;
  shotId: string;
  objectClass: DamageType;
  size: { width: number; height: number };
  confidence: number;
  frameNumber: number;
  boundingBox: { x: number; y: number; width: number; height: number };
  timestamp: string;
}

export interface DamageStatistics {
  crack: { total: number; critical: number; moderate: number; minor: number };
  rebar: { total: number; critical: number; moderate: number; minor: number };
  spalling: { total: number; critical: number; moderate: number; minor: number };
}

export interface Report {
  id: string;
  inspectionId: string;
  shotId: string;
  buildingName: string;
  inspectionDate: string;
  shotNumber: number;
  inspector: string;
  droneModel: string;
  altitude: number;
  distance: number;
  gps: { lat: number; lng: number };
  totalObjects: number;
  totalEvents: number;
  severityDistribution: { critical: number; moderate: number; minor: number; normal: number };
  riskGrade: string;
  recommendations: string[];
}
