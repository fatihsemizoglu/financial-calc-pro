/**
 * Update notification API routes
 */

import { Router } from 'express';
import { getUpdateNotificationServer } from '../lib/update-notifications.js';
import { requireRole } from '../lib/authMiddleware.js';
import { asyncHandler, NotFoundError, InternalServerError } from '../lib/error-handler';

const router = Router();

/**
 * Get available updates
 */
router.get(
  '/check',
  asyncHandler(async (req, res) => {
    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      return res.json([]);
    }

    const activeUpdates = updateServer.getActiveUpdates();
    const status = updateServer.getUpdateStatus();

    return res.json({
      updates: activeUpdates,
      status,
    });
  }),
);

/**
 * Get update status
 */
router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      return res.json({
        activeUpdates: 0,
        maintenanceMode: false,
        scheduledUpdates: 0,
        recentUpdates: [],
      });
    }

    const status = updateServer.getUpdateStatus();
    return res.json(status);
  }),
);

/**
 * Get update progress
 */
router.get(
  '/progress/:updateId',
  asyncHandler(async (req, res) => {
    const { updateId } = req.params;
    const updateServer = getUpdateNotificationServer();

    if (!updateServer) {
      throw new NotFoundError('Update server');
    }

    const progress = updateServer.getUpdateProgress(updateId);
    if (!progress) {
      throw new NotFoundError('Update', updateId);
    }

    return res.json(progress);
  }),
);

/**
 * Admin: Send update notification (admin only)
 */
router.post(
  '/broadcast',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { type, title, message, description, priority, targetAudience, actions } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    const updateId = await updateServer.broadcastUpdate({
      type,
      title,
      message,
      description,
      priority,
      targetAudience,
      actions,
      metadata: {
        version: req.body.version,
        duration: req.body.duration,
        affectedModules: req.body.affectedModules,
      },
    });

    return res.json({ updateId, success: true });
  }),
);

/**
 * Admin: Schedule update (admin only)
 */
router.post(
  '/schedule',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { type, title, message, scheduledTime, targetAudience, priority, enabled } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    const scheduleId = updateServer.scheduleUpdate({
      type,
      title,
      message,
      scheduledTime: new Date(scheduledTime).getTime(),
      targetAudience,
      priority,
      enabled: enabled !== false,
    });

    return res.json({ scheduleId, success: true });
  }),
);

/**
 * Admin: Announce maintenance (admin only)
 */
router.post(
  '/maintenance',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { title, message, duration, severity, startTime, affectedServices } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    const updateId = await updateServer.announceMaintenance(title, message, {
      duration: duration ? new Date(duration).getTime() : undefined,
      severity,
      startTime: startTime ? new Date(startTime).getTime() : undefined,
      affectedServices,
    });

    return res.json({ updateId, success: true });
  }),
);

/**
 * Admin: Send security update (admin only)
 */
router.post(
  '/security',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { title, message, critical } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    const updateId = await updateServer.sendSecurityUpdate(title, message, critical);
    return res.json({ updateId, success: true });
  }),
);

/**
 * Admin: Announce feature (admin only)
 */
router.post(
  '/feature',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { title, message, featureName } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    const updateId = await updateServer.announceFeature(title, message, featureName);
    return res.json({ updateId, success: true });
  }),
);

/**
 * Admin: Send HMR update (admin only)
 */
router.post(
  '/hmr',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { message, affectedModules } = req.body;

    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    await updateServer.sendHMRUpdate(message, affectedModules);
    return res.json({ success: true });
  }),
);

/**
 * Admin: Get scheduled updates (admin only)
 */
router.get(
  '/scheduled',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      return res.json([]);
    }

    const scheduledUpdates = updateServer.getScheduledUpdates();
    return res.json(scheduledUpdates);
  }),
);

/**
 * Admin: Cancel scheduled update (admin only)
 */
router.delete(
  '/scheduled/:id',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateServer = getUpdateNotificationServer();

    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    updateServer.cancelScheduledUpdate(id!);
    return res.json({ success: true });
  }),
);

/**
 * Admin: End maintenance mode (admin only)
 */
router.post(
  '/maintenance/end',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      throw new InternalServerError('Update server not available');
    }

    updateServer.endMaintenance();
    return res.json({ success: true });
  }),
);

/**
 * Check maintenance mode status
 */
router.get(
  '/maintenance/status',
  asyncHandler(async (req, res) => {
    const updateServer = getUpdateNotificationServer();
    if (!updateServer) {
      return res.json({ maintenanceMode: false });
    }

    const isMaintenanceMode = updateServer.isMaintenanceMode();
    return res.json({ maintenanceMode: isMaintenanceMode });
  }),
);

export default router;
