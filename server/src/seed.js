import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Incident } from './models/Incident.js';
import { Service } from './models/Service.js';
import { User } from './models/User.js';

async function seed() {
  await connectDatabase(env.mongoUri);
  console.log('[Seed] Connected to MongoDB:', env.mongoUri);

  let engineer = await User.findOne({ email: 'engineer@opspulse.dev' });
  if (!engineer) {
    const passwordHash = await User.hashPassword('OpsPulse123!');
    engineer = await User.create({
      name: 'Yashwanth Gowda',
      email: 'engineer@opspulse.dev',
      passwordHash,
      role: 'lead',
    });
    console.log('[Seed] Created demo user: engineer@opspulse.dev / OpsPulse123!');
  } else {
    console.log('[Seed] Demo user already exists: engineer@opspulse.dev');
  }

  const existingServices = await Service.countDocuments();
  if (existingServices > 0) {
    console.log(`[Seed] Skipping service/incident seed (${existingServices} services already exist).`);
    await disconnectDatabase();
    return;
  }

  const services = await Service.insertMany([
    {
      name: 'API Gateway',
      slug: 'api-gateway-production',
      description: 'Primary ingress proxy routing external HTTPS traffic and rate limiting.',
      environment: 'production',
      status: 'operational',
      ownerTeam: 'Platform Core',
      endpointUrl: 'https://api.opspulse.dev/health',
      uptimePercent: 99.98,
      createdBy: engineer._id,
    },
    {
      name: 'Auth Token Service',
      slug: 'auth-token-service-production',
      description: 'JWT issuance, OAuth callbacks, and session verification microservice.',
      environment: 'production',
      status: 'degraded',
      ownerTeam: 'Identity & Security',
      endpointUrl: 'https://auth.opspulse.dev/health',
      uptimePercent: 99.42,
      createdBy: engineer._id,
    },
    {
      name: 'Telemetry Ingestion Worker',
      slug: 'telemetry-ingestion-worker-production',
      description: 'Async Kafka consumer processing cluster metrics and alert webhooks.',
      environment: 'production',
      status: 'operational',
      ownerTeam: 'Observability',
      endpointUrl: 'https://ingest.opspulse.dev/ready',
      uptimePercent: 99.91,
      createdBy: engineer._id,
    },
    {
      name: 'Billing Ledger DB',
      slug: 'billing-ledger-db-production',
      description: 'Primary transactional cluster backing usage metering and invoicing.',
      environment: 'production',
      status: 'operational',
      ownerTeam: 'FinOps',
      endpointUrl: '',
      uptimePercent: 99.99,
      createdBy: engineer._id,
    },
    {
      name: 'Preview Sandbox Runner',
      slug: 'preview-sandbox-runner-staging',
      description: 'Ephemeral container scheduler for PR preview deployments.',
      environment: 'staging',
      status: 'maintenance',
      ownerTeam: 'DevInfra',
      endpointUrl: 'https://sandbox.staging.opspulse.dev/ping',
      uptimePercent: 98.8,
      createdBy: engineer._id,
    },
  ]);

  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60000);

  await Incident.insertMany([
    {
      title: 'Elevated p95 latency on JWT refresh endpoint',
      description:
        'Users in ap-south-1 are experiencing 2.4s p95 latency on /oauth/token refresh calls following the Redis connection pool resize.',
      severity: 'SEV2',
      status: 'investigating',
      service: services[1]._id,
      assigneeName: 'Yashwanth Gowda',
      createdBy: engineer._id,
      createdAt: minsAgo(45),
      timeline: [
        {
          action: 'incident_created',
          message: 'Incident opened (SEV2) for Auth Token Service [production]',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(45),
        },
        {
          action: 'engineer_note',
          message: 'Observed Redis pool saturation at 98% max connections; inspecting idle timeout config.',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(25),
        },
      ],
    },
    {
      title: 'Webhook retry queue backlog exceeding threshold',
      description:
        'Dead-letter retry queue depth crossed 1,500 events due to downstream partner timeout spikes.',
      severity: 'SEV3',
      status: 'open',
      service: services[2]._id,
      assigneeName: 'Ananya Rao',
      createdBy: engineer._id,
      createdAt: minsAgo(90),
      timeline: [
        {
          action: 'incident_created',
          message: 'Incident opened (SEV3) for Telemetry Ingestion Worker [production]',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(90),
        },
      ],
    },
    {
      title: 'Staging cluster node drain during kernel patch',
      description:
        'Scheduled rolling upgrade of Kubernetes worker nodes caused temporary pod rescheduling delays in staging.',
      severity: 'SEV4',
      status: 'identified',
      service: services[4]._id,
      assigneeName: 'Karthik M',
      rootCause: 'PodDisruptionBudget set to minAvailable=100% blocked rapid drain.',
      createdBy: engineer._id,
      createdAt: minsAgo(150),
      timeline: [
        {
          action: 'incident_created',
          message: 'Incident opened (SEV4) for Preview Sandbox Runner [staging]',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(150),
        },
        {
          action: 'incident_updated',
          message: 'Status changed from open to identified · Updated root cause analysis',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(110),
        },
      ],
    },
    {
      title: 'TLS certificate mismatch on edge ingress',
      description:
        'Short-lived ingress cert renewal failed validation on one edge POP, returning 525 errors for 6 minutes.',
      severity: 'SEV1',
      status: 'resolved',
      service: services[0]._id,
      assigneeName: 'Yashwanth Gowda',
      rootCause: 'Cert-manager DNS01 solver hit stale Route53 TXT record cache; forced sync resolved.',
      resolvedAt: minsAgo(180),
      createdBy: engineer._id,
      createdAt: minsAgo(205),
      timeline: [
        {
          action: 'incident_created',
          message: 'Incident opened (SEV1) for API Gateway [production]',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(205),
        },
        {
          action: 'incident_updated',
          message: 'Status changed from open to resolved · Updated root cause analysis',
          authorName: 'Yashwanth Gowda',
          createdAt: minsAgo(180),
        },
      ],
    },
  ]);

  console.log('[Seed] Inserted 5 services and 4 incidents successfully.');
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error('[Seed] Error:', error);
  await disconnectDatabase();
  process.exit(1);
});
