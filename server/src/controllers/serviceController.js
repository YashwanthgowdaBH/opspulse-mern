import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Lists all monitored services with optional environment/status filters.
 * GET /api/services
 */
export const listServices = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.environment) {
    filter.environment = req.query.environment;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const services = await Service.find(filter)
    .sort({ environment: 1, name: 1 })
    .populate('createdBy', 'name email');

  res.json({
    success: true,
    data: { services },
  });
});

/**
 * Creates a new monitored cloud service.
 * POST /api/services
 */
export const createService = asyncHandler(async (req, res) => {
  const { name, description, environment, status, ownerTeam, endpointUrl, uptimePercent } =
    req.body;

  const baseSlug = slugify(name) || 'service';
  const slug = `${baseSlug}-${environment}`;

  const existing = await Service.findOne({ slug });
  if (existing) {
    throw new AppError(
      `Service "${name}" already exists in ${environment}`,
      409
    );
  }

  const service = await Service.create({
    name,
    slug,
    description,
    environment,
    status,
    ownerTeam,
    endpointUrl,
    uptimePercent,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: { service },
  });
});

/**
 * Updates a monitored cloud service's metadata or health status.
 * PATCH /api/services/:id
 */
export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const updatableFields = [
    'name',
    'description',
    'environment',
    'status',
    'ownerTeam',
    'endpointUrl',
    'uptimePercent',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      service[field] = req.body[field];
    }
  }

  if (req.body.name !== undefined || req.body.environment !== undefined) {
    service.slug = `${slugify(service.name) || 'service'}-${service.environment}`;
  }

  await service.save();
  res.json({
    success: true,
    data: { service },
  });
});

/**
 * Deletes a monitored service if no incidents reference it.
 * DELETE /api/services/:id
 */
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const linkedIncidents = await Incident.countDocuments({ service: service._id });
  if (linkedIncidents > 0) {
    throw new AppError(
      `Cannot delete service with ${linkedIncidents} linked incident(s). Delete or reassign them first.`,
      409
    );
  }

  await service.deleteOne();
  res.json({
    success: true,
    message: 'Service deleted successfully',
  });
});
