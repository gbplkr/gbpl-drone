import { 
  Camera, 
  FireEvent, 
  FireDetectedObject, 
  FireDashboardStats, 
  FireStatistics,
  FireSeverityLevel,
  EventType,
  SourceType,
  CameraStatus,
  SignalQuality
} from '@/types/fire';

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number = 2) => 
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const severities: FireSeverityLevel[] = ['심각', '중간', '경미'];
const eventTypes: EventType[] = ['화염', '연기', '온도상승', '폭발의심'];
const sources: SourceType[] = ['CCTV', 'Drone'];
const statuses: CameraStatus[] = ['online', 'offline'];
const qualities: SignalQuality[] = ['Good', 'Fair', 'Poor'];

const cameraLocations = [
  { name: '강남역 1번 출구', address: '서울시 강남구 강남대로 396' },
  { name: '삼성동 코엑스 앞', address: '서울시 강남구 영동대로 513' },
  { name: '역삼역 3번 출구', address: '서울시 강남구 역삼로 180' },
  { name: '선릉역 5번 출구', address: '서울시 강남구 테헤란로 340' },
  { name: '논현동 교차로', address: '서울시 강남구 논현로 508' },
];

// Generate cameras
export const cameras: Camera[] = cameraLocations.map((loc, i) => ({
  id: `cam-${i + 1}`,
  name: `CAM-${String(i + 1).padStart(3, '0')}`,
  location: loc.name,
  address: loc.address,
  status: i < 4 ? 'online' : 'offline',
  todayEvents: randomBetween(0, 5),
  fps: randomBetween(24, 30),
  bitrate: randomBetween(2000, 8000),
  resolution: i % 3 === 0 ? '4K' : i % 2 === 0 ? '1080p' : '720p',
  signalQuality: qualities[i % 3],
  gps: { lat: 37.5665 + randomFloat(-0.05, 0.05), lng: 126.978 + randomFloat(-0.05, 0.05) },
  direction: ['북', '동', '남', '서'][i % 4],
  lastError: i >= 4 ? '신호 끊김' : undefined,
}));

// Generate fire events
export const fireEvents: FireEvent[] = Array.from({ length: 5 }, (_, i) => {
  const source = sources[i % 2];
  const camera = cameras[i % cameras.length];
  const hoursAgo = randomBetween(0, 168);
  const date = new Date();
  date.setHours(date.getHours() - hoursAgo);
  
  const flameCount = randomBetween(0, 8);
  const smokeCount = randomBetween(0, 12);
  const objectCount = flameCount + smokeCount;
  
  let severity: FireSeverityLevel = '경미';
  if (flameCount > 4 || smokeCount > 8) severity = '심각';
  else if (flameCount > 2 || smokeCount > 4) severity = '중간';

  const fsriRisk = severity === '심각' ? randomBetween(70, 95) : 
                   severity === '중간' ? randomBetween(40, 69) : randomBetween(10, 39);

  return {
    id: `fire-${i + 1}`,
    source,
    cameraId: source === 'CCTV' ? camera.id : undefined,
    cameraName: source === 'CCTV' ? camera.name : undefined,
    droneId: source === 'Drone' ? `drone-${randomBetween(1, 5)}` : undefined,
    detectionTime: date.toISOString(),
    severity,
    eventType: eventTypes[i % eventTypes.length],
    fsriRisk,
    confidence: randomFloat(0.75, 0.99),
    thumbnailUrl: [
      'https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=400&q=80', // fire/flames
      'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?w=400&q=80', // smoke
      'https://images.unsplash.com/photo-1577563682339-f749e8f8c1d8?w=400&q=80', // fire detection
      'https://images.unsplash.com/photo-1527838832700-5059252407fa?w=400&q=80', // urban fire
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80', // building
    ][i % 5],
    location: camera.location,
    address: camera.address,
    gps: camera.gps,
    altitude: source === 'Drone' ? randomFloat(20, 80) : undefined,
    distance: source === 'Drone' ? randomFloat(10, 50) : undefined,
    duration: randomBetween(30, 600),
    flameCount,
    smokeCount,
    objectCount,
  };
});

// Generate detected objects for events
export const generateFireObjectsForEvent = (eventId: string, objectCount: number): FireDetectedObject[] => {
  return Array.from({ length: objectCount }, (_, i) => {
    const baseTime = new Date();
    baseTime.setSeconds(baseTime.getSeconds() - (objectCount - i) * 2);
    
    return {
      id: `fobj-${eventId}-${i + 1}`,
      eventId,
      objectClass: i % 3 === 0 ? 'flame' : i % 3 === 1 ? 'smoke' : 'heat',
      size: { width: randomBetween(50, 200), height: randomBetween(50, 200) },
      confidence: randomFloat(0.7, 0.99),
      frameNumber: randomBetween(1, 1800),
      boundingBox: {
        x: randomBetween(100, 600),
        y: randomBetween(100, 400),
        width: randomBetween(50, 200),
        height: randomBetween(50, 200),
      },
      timestamp: baseTime.toISOString(),
    };
  });
};

// Dashboard stats
export const fireDashboardStats: FireDashboardStats = {
  activeCameras: cameras.filter(c => c.status === 'online').length,
  todayEvents: fireEvents.filter(e => {
    const eventDate = new Date(e.detectionTime);
    const today = new Date();
    return eventDate.toDateString() === today.toDateString();
  }).length,
  falsePositiveRate: 8.5,
  criticalEvents: fireEvents.filter(e => e.severity === '심각').length,
  recentDroneUploads: fireEvents.filter(e => e.source === 'Drone').slice(0, 5).length,
  onlineCameras: cameras.filter(c => c.status === 'online').length,
  offlineCameras: cameras.filter(c => c.status === 'offline').length,
  errorCameras: cameras.filter(c => c.lastError).length,
};

// Fire statistics
export const fireStatistics: FireStatistics = {
  flame: {
    total: fireEvents.reduce((sum, e) => sum + e.flameCount, 0),
    critical: fireEvents.filter(e => e.severity === '심각').reduce((sum, e) => sum + e.flameCount, 0),
    moderate: fireEvents.filter(e => e.severity === '중간').reduce((sum, e) => sum + e.flameCount, 0),
    minor: fireEvents.filter(e => e.severity === '경미').reduce((sum, e) => sum + e.flameCount, 0),
  },
  smoke: {
    total: fireEvents.reduce((sum, e) => sum + e.smokeCount, 0),
    critical: fireEvents.filter(e => e.severity === '심각').reduce((sum, e) => sum + e.smokeCount, 0),
    moderate: fireEvents.filter(e => e.severity === '중간').reduce((sum, e) => sum + e.smokeCount, 0),
    minor: fireEvents.filter(e => e.severity === '경미').reduce((sum, e) => sum + e.smokeCount, 0),
  },
  other: {
    total: Math.floor(fireEvents.length * 0.1),
    critical: Math.floor(fireEvents.filter(e => e.severity === '심각').length * 0.1),
    moderate: Math.floor(fireEvents.filter(e => e.severity === '중간').length * 0.1),
    minor: Math.floor(fireEvents.filter(e => e.severity === '경미').length * 0.1),
  },
};
