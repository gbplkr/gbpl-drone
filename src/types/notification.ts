export type NotificationSource = 'wall' | 'fire' | 'system';
export type NotificationSeverity = '심각' | '중간' | '경미';

export interface Notification {
  id: string;
  source: NotificationSource;
  eventType: string;
  timestamp: string;
  severity: NotificationSeverity;
  description: string;
  thumbnailUrl?: string;
  linkTo?: string;
  isRead: boolean;
}
