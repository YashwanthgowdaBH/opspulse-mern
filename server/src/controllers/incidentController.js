import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Lists incidents with filtering by status, severity, serviceId, and keyword search.
 * GET /api/incidents
 */
export const listIncidents = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.severity) {
    filter.severity = req.query.severity;
  }
  if (req.query.serviceId) {
    filter.service = req.query.serviceId;
  }
  if (req.query.q) {
    const pattern = new RegExp(req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { assigneeName: pattern },
    ];
  }

  const incidents = await Incident.find(filter)
    .sort({ createdAt: -1 })
    .populate('service', 'name environment status ownerTeam')
    .populate('createdBy', 'name email');

  res.json({
    success: true,
    data: { incidents },
  });
});

/**
 * Computes dashboard KPI metrics across services and incidents.
 * GET /api/incidents/stats
 */
export const getIncidentStats = asyncHandler(async (_req, res) => {
  const [
    totalServices,
    operationalServices,
    degradedOrOutageServices,
    totalIncidents,
    activeIncidents,
    criticalActiveIncidents,
    resolvedIncidents,
  ] = await Promise.all([
    Service.countDocuments(),
    Service.countDocuments({ status: 'operational' }),
    Service.countDocuments({ status: { $in: ['degraded', 'outage'] } }),
    Incident.countDocuments(),
    Incident.countDocuments({ status: { $ne: 'resolved' } }),
    Incident.countDocuments({
      status: { $ne: 'resolved' },
      severity: { $in: ['SEV1', 'SEV2'] },
    }),
    Incident.find({ status: 'resolved', resolvedAt: { $ne: null } }).select(
      'createdAt resolvedAt'
    ),
  ]);

  let avgResolutionMinutes = 0;
  if (resolvedIncidents.length > 0) {
    const totalMinutes = resolvedIncidents.reduce((sum, item) => {
      const diffMs = Math.max(0, new Date(item.resolvedAt) - new Date(item.createdAt));
      return sum + diffMs / 60000;
    }, 0);
    avgResolutionMinutes = Math.round(totalMinutes / resolvedIncidents.length);
  }

  res.json({
    success: true,
    data: {
      stats: {
        totalServices,
        operationalServices,
        degradedOrOutageServices,
        totalIncidents,
        activeIncidents,
        criticalActiveIncidents,
        resolvedCount: resolvedIncidents.length,
        avgResolutionMinutes,
      },
    },
  });
});

/**
 * Retrieves a single incident by ID with service and author details.
 * GET /api/incidents/:id
 */
export const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate('service', 'name environment status ownerTeam')
    .populate('createdBy', 'name email');

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.json({
    success: true,
    data: { incident },
  });
});

/**
 * Creates a new incident and appends an initial timeline event.
 * POST /api/incidents
 */
export const createIncident = asyncHandler(async (req, res) => {
  const { title, description, severity, status, serviceId, assigneeName } = req.body;

  const service = await Service.findById(serviceId);
  if (!service) {
    throw new AppError('Referenced service was not found', 404);
  }

  const incident = await Incident.create({
    title,
    description,
    severity,
    status,
    service: service._id,
    assigneeName,
    createdBy: req.user._id,
    resolvedAt: status === 'resolved' ? new Date() : null,
    timeline: [
      {
        action: 'incident_created',
        message: `Incident opened (${severity}) for ${service.name} [${service.environment}]`,
        authorName: req.user.name,
      },
    ],
  });

  await incident.populate('service', 'name environment status ownerTeam');
  await incident.populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    data: { incident },
  });
});

/**
 * Updates incident properties and logs status/severity/assignment changes to timeline.
 * PATCH /api/incidents/:id
 */
export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  const updates = req.body;
  const changes = [];

  if (updates.status !== undefined && updates.status !== incident.status) {
    changes.push(`Status changed from ${incident.status} to ${updates.status}`);
    incident.status = updates.status;
    incident.resolvedAt = updates.status === 'resolved' ? new Date() : null;
  }

  if (updates.severity !== undefined && updates.severity !== incident.severity) {
    changes.push(`Severity updated from ${incident.severity} to ${updates.severity}`);
    incident.severity = updates.severity;
  }

  if (
    updates.assigneeName !== undefined &&
    updates.assigneeName !== incident.assigneeName
  ) {
    changes.push(`Assigned to ${updates.assigneeName || 'Unassigned'}`);
    incident.assigneeName = updates.assigneeName || 'Unassigned';
  }

  if (updates.title !== undefined) {
    incident.title = updates.title;
  }
  if (updates.description !== undefined) {
    incident.description = updates.description;
  }
  if (updates.rootCause !== undefined) {
    if (updates.rootCause !== incident.rootCause && updates.rootCause.trim()) {
      changes.push('Updated root cause analysis');
    }
    incident.rootCause = updates.rootCause;
  }

  if (changes.length > 0) {
    incident.timeline.push({
      action: 'incident_updated',
      message: changes.join(' · '),
      authorName: req.user.name,
    });
  }

  await incident.save();
  await incident.populate('service', 'name environment status ownerTeam');
  await incident.populate('createdBy', 'name email');

  res.json({
    success: true,
    data: { incident },
  });
});

/**
 * Adds a custom investigation or mitigation note to an incident's timeline.
 * POST /api/incidents/:id/timeline
 */
export const addTimelineNote = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  incident.timeline.push({
    action: 'engineer_note',
    message: req.body.message,
    authorName: req.user.name,
  });

  await incident.save();
  await incident.populate('service', 'name environment status ownerTeam');
  await incident.populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    data: { incident },
  });
});

/**
 * Deletes an incident record.
 * DELETE /api/incidents/:id
 */
export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  await incident.deleteOne();
  res.json({
    success: true,
    message: 'Incident deleted successfully',
  });
});
