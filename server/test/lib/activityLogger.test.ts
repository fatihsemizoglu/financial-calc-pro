import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../storage', () => ({
  storage: {
    createActivityLog: vi.fn(),
  },
}));

vi.mock('../../lib/realtime-broadcaster', () => ({
  getRealtimeBroadcaster: vi.fn(),
}));

vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { storage } from '../../storage';
import { getRealtimeBroadcaster } from '../../lib/realtime-broadcaster';
import { logActivity } from '../../lib/activityLogger';

const mockedStorage = vi.mocked(storage);
const mockedBroadcaster = vi.mocked(getRealtimeBroadcaster);

describe('activityLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('should log activity with basic params', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({
      id: 'log-1',
      userId: 'u-1',
      action: 'create',
      entityType: 'calculation',
    });

    await logActivity({
      userId: 'u-1',
      action: 'create',
      entityType: 'calculation',
      entityId: 'c-1',
      entityName: 'Kredi',
    });

    expect(mockedStorage.createActivityLog).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'u-1',
        action: 'create',
        entityType: 'calculation',
        entityId: 'c-1',
        entityName: 'Kredi',
      }),
    );
  });

  it('should extract IP from x-forwarded-for header', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({
      id: 'log-2',
      action: 'create',
      entityType: 'test',
    });

    await logActivity({
      action: 'create',
      entityType: 'test',
      req: { headers: { 'x-forwarded-for': '198.51.100.5, 10.0.0.1' } },
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.ipAddress).toBe('198.51.100.5');
  });

  it('should extract IP from socket remoteAddress when no header', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({
      id: 'log-3',
      action: 'create',
      entityType: 'test',
    });

    await logActivity({
      action: 'create',
      entityType: 'test',
      req: { socket: { remoteAddress: '192.0.2.1' } },
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.ipAddress).toBe('192.0.2.1');
  });

  it('should extract user-agent from headers', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({ id: 'log-4' });

    await logActivity({
      action: 'create',
      entityType: 'test',
      req: { headers: { 'user-agent': 'Mozilla/5.0' } },
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.userAgent).toBe('Mozilla/5.0');
  });

  it('should handle array user-agent', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({ id: 'log-5' });

    await logActivity({
      action: 'create',
      entityType: 'test',
      req: { headers: { 'user-agent': ['Mozilla/5.0', 'Other'] } },
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.userAgent).toBe('Mozilla/5.0');
  });

  it('should JSON-stringify details', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({ id: 'log-6' });

    await logActivity({
      action: 'update',
      entityType: 'test',
      details: { field: 'value', count: 5 },
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.details).toBe('{"field":"value","count":5}');
  });

  it('should broadcast to real-time when broadcaster available', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({
      id: 'log-7',
      userId: 'u-1',
      action: 'create',
      entityType: 'test',
      entityId: 'e-1',
      entityName: 'Test',
    });
    const mockBroadcast = vi.fn();
    mockedBroadcaster.mockReturnValue({ broadcastActivityLog: mockBroadcast } as any);

    await logActivity({
      userId: 'u-1',
      action: 'create',
      entityType: 'test',
      entityId: 'e-1',
      entityName: 'Test',
    });

    expect(mockBroadcast).toHaveBeenCalled();
  });

  it('should not broadcast when broadcaster returns null', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({ id: 'log-8' });
    mockedBroadcaster.mockReturnValue(null);

    // Should not throw
    await expect(logActivity({ action: 'create', entityType: 'test' })).resolves.not.toThrow();
  });

  it('should silently handle storage errors', async () => {
    mockedStorage.createActivityLog.mockRejectedValue(new Error('DB error'));
    mockedBroadcaster.mockReturnValue(null);

    // Should not throw
    await expect(logActivity({ action: 'create', entityType: 'test' })).resolves.not.toThrow();
  });

  it('should handle null userId gracefully', async () => {
    mockedStorage.createActivityLog.mockResolvedValue({ id: 'log-9' });

    await logActivity({
      userId: null,
      action: 'create',
      entityType: 'test',
    });

    const call = mockedStorage.createActivityLog.mock.calls[0][0];
    expect(call.userId).toBeNull();
  });
});
