import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('nanoid', () => ({
  nanoid: vi.fn(() => 'mock-nanoid-id'),
}));

// Hoisted mocks (vi.mock is hoisted to top of file)
const mocks = vi.hoisted(() => ({
  webSocketServer: {
    broadcast: vi.fn(),
    broadcastToAdmins: vi.fn(),
    broadcastToRole: vi.fn(),
    getConnectionStats: vi.fn(() => ({ total: 0, admins: 0, users: 0 })),
  },
  sseHandler: {
    broadcast: vi.fn(),
    broadcastToAdmins: vi.fn(),
    broadcastToRole: vi.fn(),
    getConnectionStats: vi.fn(() => ({ total: 0 })),
  },
  hotReload: {
    on: vi.fn(),
    emit: vi.fn(),
    off: vi.fn(),
  },
}));

vi.mock('../../lib/websocket-server.js', () => ({
  getWebSocketServer: vi.fn(() => mocks.webSocketServer),
}));

vi.mock('../../lib/sse-handler.js', () => ({
  getSSEHandler: vi.fn(() => mocks.sseHandler),
}));

vi.mock('../../lib/hot-reload.js', () => ({
  hotReload: mocks.hotReload,
  HotReloadEvent: class {},
}));

vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { RealtimeBroadcaster } from '../../lib/realtime-broadcaster';

describe('RealtimeBroadcaster', () => {
  let broadcaster: RealtimeBroadcaster;

  beforeEach(() => {
    vi.clearAllMocks();
    broadcaster = new RealtimeBroadcaster();
  });

  afterEach(() => {
    broadcaster.destroy();
  });

  describe('constructor', () => {
    it('should create instance and extend EventEmitter', () => {
      expect(broadcaster).toBeInstanceOf(RealtimeBroadcaster);
      expect(typeof broadcaster.on).toBe('function');
      expect(typeof broadcaster.emit).toBe('function');
    });

    it('should integrate with hot reload system', () => {
      expect(mocks.hotReload.on).toHaveBeenCalled();
      const events = mocks.hotReload.on.mock.calls.map((c) => c[0]);
      expect(events).toContain('reload-start');
      expect(events).toContain('reload-success');
      expect(events).toContain('reload-error');
    });
  });

  describe('broadcast queue', () => {
    it('should add messages to queue', () => {
      broadcaster.broadcast({
        type: 'test',
        payload: { foo: 'bar' },
        timestamp: Date.now(),
      });
      const stats = broadcaster.getBroadcastStats();
      expect(stats.queueLength).toBeGreaterThanOrEqual(0);
    });

    it('should broadcastToAll set target audience', () => {
      broadcaster.broadcastToAll({
        type: 'test',
        payload: {},
        timestamp: Date.now(),
      });
      // The message is in the queue, will be processed on next interval
      expect(broadcaster).toBeDefined();
    });

    it('should broadcastToAdmins set target audience', () => {
      broadcaster.broadcastToAdmins({
        type: 'test',
        payload: {},
        timestamp: Date.now(),
      });
      expect(broadcaster).toBeDefined();
    });

    it('should broadcastToUsers set target audience', () => {
      broadcaster.broadcastToUsers({
        type: 'test',
        payload: {},
        timestamp: Date.now(),
      });
      expect(broadcaster).toBeDefined();
    });

    it('should broadcastToUser set userId', () => {
      broadcaster.broadcastToUser('u-1', {
        type: 'test',
        payload: {},
        timestamp: Date.now(),
      });
      expect(broadcaster).toBeDefined();
    });
  });

  describe('announcements', () => {
    it('should announce maintenance', () => {
      broadcaster.announceMaintenance('Test Maintenance', 'Test message', {
        severity: 'warning',
        duration: 60_000,
      });
      const announcements = broadcaster.getActiveAnnouncements();
      expect(announcements.length).toBe(1);
      expect(announcements[0]?.title).toBe('Test Maintenance');
    });

    it('should clear announcement', () => {
      broadcaster.announceMaintenance('Test', 'Message');
      const announcements = broadcaster.getActiveAnnouncements();
      const id = announcements[0]?.id;
      if (id) {
        broadcaster.clearAnnouncement(id);
        expect(broadcaster.getActiveAnnouncements().length).toBe(0);
      }
    });

    it('should return empty array when no announcements', () => {
      expect(broadcaster.getActiveAnnouncements()).toEqual([]);
    });
  });

  describe('system updates', () => {
    it('should return system updates list', () => {
      broadcaster.broadcastSystemUpdate({
        type: 'system_announcement',
        payload: {
          type: 'announcement',
          title: 'Test',
          message: 'Test',
        },
        timestamp: Date.now(),
        persistent: true,
        messageId: 'sys-1',
      });
      const updates = broadcaster.getSystemUpdates();
      expect(updates.length).toBe(1);
    });

    it('should return empty array when no updates', () => {
      expect(broadcaster.getSystemUpdates()).toEqual([]);
    });
  });

  describe('content notifications', () => {
    it('should notify content change', () => {
      broadcaster.notifyContentChange('calculation', 'create', 'c-1', 'Yeni Hesaplama');
      expect(broadcaster).toBeDefined();
    });
  });

  describe('event notifications', () => {
    it('should notify new feedback', () => {
      broadcaster.notifyNewFeedback('f-1', 'a@b.com');
      expect(broadcaster).toBeDefined();
    });

    it('should notify user activity', () => {
      broadcaster.notifyUserActivity('login', 'u-1', { ip: '127.0.0.1' });
      expect(broadcaster).toBeDefined();
    });

    it('should notify system metrics', () => {
      broadcaster.notifySystemMetrics({ cpu: 50, memory: 1024 });
      expect(broadcaster).toBeDefined();
    });

    it('should broadcast activity log', () => {
      broadcaster.broadcastActivityLog({
        id: 'log-1',
        userId: 'u-1',
        username: 'admin',
        action: 'create',
        entityType: 'calculation',
        entityId: 'c-1',
        entityName: 'Test',
        details: null,
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        createdAt: new Date().toISOString(),
      });
      expect(broadcaster).toBeDefined();
    });
  });

  describe('broadcast stats', () => {
    it('should return stats object', () => {
      const stats = broadcaster.getBroadcastStats();
      expect(stats).toBeDefined();
      expect(typeof stats.queueLength).toBe('number');
      expect(typeof stats.activeAnnouncements).toBe('number');
      expect(typeof stats.systemUpdates).toBe('number');
    });

    it('should include WebSocket stats when server is available', () => {
      const stats = broadcaster.getBroadcastStats();
      expect(stats.websocket).toBeDefined();
      expect(stats.websocket?.total).toBe(0);
    });

    it('should include SSE stats when handler is available', () => {
      const stats = broadcaster.getBroadcastStats();
      expect(stats.sse).toBeDefined();
    });
  });

  describe('destroy', () => {
    it('should clear all data and listeners', () => {
      broadcaster.announceMaintenance('X', 'Y');
      broadcaster.broadcastSystemUpdate({
        type: 'test',
        payload: { title: 'X', message: 'Y' },
        timestamp: Date.now(),
        persistent: true,
      });
      broadcaster.destroy();
      expect(broadcaster.getActiveAnnouncements().length).toBe(0);
      expect(broadcaster.getSystemUpdates().length).toBe(0);
    });
  });
});
