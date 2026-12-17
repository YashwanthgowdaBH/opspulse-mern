/**
 * Shared domain enum constants used across Mongoose schemas and API validators.
 */
export const USER_ROLES = ['engineer', 'lead', 'admin'];

export const SERVICE_ENVIRONMENTS = ['production', 'staging', 'development'];

export const SERVICE_STATUSES = [
  'operational',
  'degraded',
  'outage',
  'maintenance',
];

export const INCIDENT_SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4'];

export const INCIDENT_STATUSES = [
  'open',
  'investigating',
  'identified',
  'resolved',
];
