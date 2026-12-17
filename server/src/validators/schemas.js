import { z } from 'zod';
import {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  SERVICE_ENVIRONMENTS,
  SERVICE_STATUSES,
  USER_ROLES,
} from '../constants/enums.js';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const objectIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid resource ID format'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
  role: z.enum(USER_ROLES).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters').max(80),
  description: z.string().trim().max(400).optional().default(''),
  environment: z.enum(SERVICE_ENVIRONMENTS).default('production'),
  status: z.enum(SERVICE_STATUSES).default('operational'),
  ownerTeam: z.string().trim().min(2, 'Owner team is required').max(60),
  endpointUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'Endpoint URL must start with http:// or https://'
    )
    .optional()
    .default(''),
  uptimePercent: z.coerce.number().min(0).max(100).optional().default(99.95),
});

export const updateServiceSchema = createServiceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided for update'
);

export const createIncidentSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(140),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000),
  severity: z.enum(INCIDENT_SEVERITIES).default('SEV3'),
  status: z.enum(INCIDENT_STATUSES).default('open'),
  serviceId: z.string().regex(objectIdRegex, 'Valid serviceId is required'),
  assigneeName: z.string().trim().max(80).optional().default('Unassigned'),
});

export const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(4).max(140).optional(),
    description: z.string().trim().min(10).max(2000).optional(),
    severity: z.enum(INCIDENT_SEVERITIES).optional(),
    status: z.enum(INCIDENT_STATUSES).optional(),
    assigneeName: z.string().trim().max(80).optional(),
    rootCause: z.string().trim().max(1000).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided for update'
  );

export const timelineNoteSchema = z.object({
  message: z
    .string()
    .trim()
    .min(3, 'Update note must be at least 3 characters')
    .max(500),
});
