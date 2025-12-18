import { Inspection, Shot, DetectedObject, DamageStatistics, SeverityLevel, DamageType, CardinalDirection, AnalysisStatus } from '@/types/inspection';

// Helper to generate random data
const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number = 2) => 
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const severities: SeverityLevel[] = ['심각', '중간', '경미', '정상'];
const directions: CardinalDirection[] = ['동', '서', '남', '북'];
const damageTypes: DamageType[] = ['crack', 'rebar', 'spalling'];

const buildingNames = [
  '강남 타워 A동',
  '서초 오피스텔',
  '역삼 빌딩',
  '삼성동 아파트',
  '청담 주상복합',
  '논현 빌딩',
  '신사동 오피스',
  '압구정 타워',
  '도곡동 아파트',
  '대치동 빌딩',
  '잠실 타워',
  '송파 오피스텔',
];

const addresses = [
  '서울시 강남구 테헤란로 123',
  '서울시 서초구 서초대로 456',
  '서울시 강남구 역삼로 789',
  '서울시 강남구 삼성로 321',
  '서울시 강남구 청담로 654',
  '서울시 강남구 논현로 987',
  '서울시 강남구 신사로 147',
  '서울시 강남구 압구정로 258',
  '서울시 강남구 도곡로 369',
  '서울시 강남구 대치로 741',
  '서울시 송파구 잠실로 852',
  '서울시 송파구 송파대로 963',
];

// Generate inspections
export const inspections: Inspection[] = Array.from({ length: 5 }, (_, i) => {
  const crackCount = randomBetween(0, 15);
  const rebarCount = randomBetween(0, 8);
  const spallingCount = randomBetween(0, 12);
  const totalObjects = crackCount + rebarCount + spallingCount;
  
  let severity: SeverityLevel = '정상';
  if (rebarCount > 3 || crackCount > 10) severity = '심각';
  else if (rebarCount > 1 || crackCount > 5) severity = '중간';
  else if (totalObjects > 5) severity = '경미';

  const daysAgo = randomBetween(0, 60);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  const analysisStatuses: AnalysisStatus[] = ['completed', 'completed', 'completed', 'analyzing', 'pending'];
  const analysisStatus = analysisStatuses[i % analysisStatuses.length];
  
  return {
    id: `insp-${i + 1}`,
    buildingId: `bld-${i + 1}`,
    buildingName: buildingNames[i % buildingNames.length],
    address: addresses[i % addresses.length],
    inspectionDate: date.toISOString().split('T')[0],
    severity,
    shotCount: randomBetween(3, 12),
    totalObjects,
    crackCount,
    rebarCount,
    spallingCount,
    analysisStatus,
    analysisProgress: analysisStatus === 'analyzing' ? randomBetween(20, 80) : analysisStatus === 'completed' ? 100 : 0,
    analysisSettings: {
      confidenceThreshold: 0.5,
      iouThreshold: 0.45,
      imageSize: 640,
    },
    totalFrames: randomBetween(1800, 5400),
  };
});

// Generate shots for each inspection
export const generateShotsForInspection = (inspectionId: string, shotCount: number): Shot[] => {
  return Array.from({ length: shotCount }, (_, i) => {
    const crackCount = randomBetween(0, 5);
    const rebarCount = randomBetween(0, 3);
    const spallingCount = randomBetween(0, 4);
    const objectCount = crackCount + rebarCount + spallingCount;
    
    let severity: SeverityLevel = '정상';
    if (rebarCount > 1 || crackCount > 3) severity = '심각';
    else if (rebarCount > 0 || crackCount > 2) severity = '중간';
    else if (objectCount > 2) severity = '경미';

    const baseTime = new Date();
    baseTime.setHours(9 + Math.floor(i / 2), (i % 2) * 30, 0);

    return {
      id: `shot-${inspectionId}-${i + 1}`,
      inspectionId,
      shotNumber: i + 1,
      timestamp: baseTime.toISOString(),
      severity,
      objectCount,
      thumbnailUrl: [
        'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80', // concrete wall
        'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80', // building exterior
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&q=80', // concrete texture
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80', // building facade
      ][i % 4],
      direction: directions[i % 4],
      altitude: randomFloat(15, 50),
      gps: { lat: 37.5665 + randomFloat(-0.01, 0.01), lng: 126.978 + randomFloat(-0.01, 0.01) },
      distance: randomFloat(5, 20),
      crackCount,
      rebarCount,
      spallingCount,
    };
  });
};

// Generate detected objects for a shot
export const generateObjectsForShot = (shotId: string, objectCount: number): DetectedObject[] => {
  return Array.from({ length: objectCount }, (_, i) => ({
    id: `obj-${shotId}-${i + 1}`,
    shotId,
    objectClass: damageTypes[randomBetween(0, 2)],
    size: { width: randomFloat(10, 100), height: randomFloat(10, 100) },
    confidence: randomFloat(0.75, 0.99),
    frameNumber: randomBetween(1, 1800),
    boundingBox: {
      x: randomFloat(0, 0.8),
      y: randomFloat(0, 0.8),
      width: randomFloat(0.05, 0.2),
      height: randomFloat(0.05, 0.2),
    },
    timestamp: new Date().toISOString(),
  }));
};

// Dashboard statistics
export const dashboardStats = {
  totalBuildings: 156,
  todayInspections: 8,
  highRiskBuildings: 12,
  recentShots: 47,
};

// Damage statistics
export const damageStatistics: DamageStatistics = {
  crack: { total: 234, critical: 45, moderate: 89, minor: 100 },
  rebar: { total: 67, critical: 23, moderate: 28, minor: 16 },
  spalling: { total: 156, critical: 34, moderate: 67, minor: 55 },
};

// Get today's inspections
export const getTodayInspections = () => {
  const today = new Date().toISOString().split('T')[0];
  return inspections.filter(i => i.inspectionDate === today);
};

// Get recent inspections (last 7 days)
export const getRecentInspections = (days: number = 7) => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return inspections.filter(i => new Date(i.inspectionDate) >= cutoff);
};

// Get high risk inspections
export const getHighRiskInspections = () => {
  return inspections.filter(i => i.severity === '심각');
};
