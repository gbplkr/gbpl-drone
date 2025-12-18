import { Notification } from '@/types/notification';

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateTimestamp = (hoursAgo: number) => {
  const date = new Date();
  date.setHours(date.getHours() - hoursAgo);
  return date.toISOString();
};

export const notifications: Notification[] = [
  {
    id: 'notif-1',
    source: 'fire',
    eventType: '화재 감지',
    timestamp: generateTimestamp(0),
    severity: '심각',
    description: 'CAM-003에서 화염이 감지되었습니다. 즉시 확인이 필요합니다.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=100&q=60',
    linkTo: '/fire/event/fire-1',
    isRead: false,
  },
  {
    id: 'notif-2',
    source: 'wall',
    eventType: '고위험 손상 발견',
    timestamp: generateTimestamp(1),
    severity: '심각',
    description: '강남 타워 A동 외벽에서 철근 노출이 감지되었습니다.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=100&q=60',
    linkTo: '/wall/inspection/insp-1',
    isRead: false,
  },
  {
    id: 'notif-3',
    source: 'fire',
    eventType: '연기 감지',
    timestamp: generateTimestamp(2),
    severity: '중간',
    description: 'CAM-007에서 연기가 감지되었습니다. 확인 바랍니다.',
    linkTo: '/fire/event/fire-3',
    isRead: false,
  },
  {
    id: 'notif-4',
    source: 'system',
    eventType: '카메라 오프라인',
    timestamp: generateTimestamp(3),
    severity: '중간',
    description: 'CAM-012 연결이 끊어졌습니다. 네트워크 상태를 확인하세요.',
    isRead: true,
  },
  {
    id: 'notif-5',
    source: 'wall',
    eventType: '드론 업로드 완료',
    timestamp: generateTimestamp(4),
    severity: '경미',
    description: '삼성동 빌딩 외벽 점검 영상 업로드가 완료되었습니다.',
    linkTo: '/wall/inspection/insp-2',
    isRead: true,
  },
];

export const getUnreadCount = () => notifications.filter(n => !n.isRead).length;
