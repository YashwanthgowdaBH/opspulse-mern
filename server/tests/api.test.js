import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Incident } from '../src/models/Incident.js';
import { Service } from '../src/models/Service.js';
import { User } from '../src/models/User.js';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
    srv.on('error', reject);
  });
}

async function resolveMongodBinary() {
  const candidates = [
    process.env.MONGOD_PATH,
    'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    'mongod',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate === 'mongod') return candidate;
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try next path
    }
  }
  return 'mongod';
}

function waitForPort(port, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      socket.once('connect', () => {
        socket.end();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for mongod on port ${port}`));
        } else {
          setTimeout(attempt, 150);
        }
      });
    };
    attempt();
  });
}

describe('OpsPulse REST API Integration Tests', () => {
  let app;
  let mongodProc = null;
  let tempDbDir = null;

  before(async () => {
    process.env.NODE_ENV = 'test';
    let mongoUri = process.env.MONGO_TEST_URI;

    if (!mongoUri) {
      const port = await getFreePort();
      tempDbDir = await fs.mkdtemp(path.join(os.tmpdir(), 'opspulse-mongo-'));
      const mongodBin = await resolveMongodBinary();
      mongodProc = spawn(mongodBin, [
        '--dbpath',
        tempDbDir,
        '--port',
        String(port),
        '--bind_ip',
        '127.0.0.1',
      ]);
      await waitForPort(port);
      mongoUri = `mongodb://127.0.0.1:${port}/opspulse_test`;
    }

    await connectDatabase(mongoUri);
    app = createApp();
  });

  after(async () => {
    await disconnectDatabase();
    if (mongodProc) {
      mongodProc.kill();
      await new Promise((resolve) => mongodProc.once('exit', resolve));
    }
    if (tempDbDir) {
      await fs.rm(tempDbDir, { recursive: true, force: true });
    }
  });

  beforeEach(async () => {
    await Promise.all([
      Incident.deleteMany({}),
      Service.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  async function registerEngineer(overrides = {}) {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Engineer',
        email: 'test@opspulse.dev',
        password: 'Password123!',
        ...overrides,
      });
    return res;
  }

  it('GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('handles user registration, duplicate rejection, login, and /me auth guard', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const reg = await registerEngineer();
    assert.equal(reg.status, 201);
    assert.ok(reg.body.data.token);
    assert.equal(reg.body.data.user.email, 'test@opspulse.dev');
    assert.equal(reg.body.data.user.passwordHash, undefined);

    const dup = await registerEngineer();
    assert.equal(dup.status, 409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'test@opspulse.dev',
      password: 'WrongPassword!',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'test@opspulse.dev',
      password: 'Password123!',
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.data.token);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${goodLogin.body.data.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.name, 'Test Engineer');
  });

  it('validates service creation, status updates, and relational delete protection', async () => {
    const reg = await registerEngineer();
    const token = reg.body.data.token;

    const invalidSvc = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'A',
        ownerTeam: 'Core',
        endpointUrl: 'not-a-url',
      });
    assert.equal(invalidSvc.status, 400);
    assert.ok(Array.isArray(invalidSvc.body.details));

    const created = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Checkout API',
        ownerTeam: 'Payments',
        environment: 'production',
        status: 'operational',
        endpointUrl: 'https://checkout.example.com/health',
      });
    assert.equal(created.status, 201);
    const serviceId = created.body.data.service.id;

    const updated = await request(app)
      .patch(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'degraded' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.service.status, 'degraded');

    const inc = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Checkout timeouts in eu-west',
        description: 'Upstream payment gateway returning 504 on 12% of requests.',
        severity: 'SEV1',
        serviceId,
      });
    assert.equal(inc.status, 201);

    const blockedDelete = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(blockedDelete.status, 409);

    const delInc = await request(app)
      .delete(`/api/incidents/${inc.body.data.incident.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delInc.status, 200);

    const allowedDelete = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(allowedDelete.status, 200);
  });

  it('tracks incident lifecycle, filtering, timeline notes, and stats aggregation', async () => {
    const reg = await registerEngineer();
    const token = reg.body.data.token;

    const svc = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Auth Proxy',
        ownerTeam: 'Identity',
        environment: 'production',
      });
    const serviceId = svc.body.data.service.id;

    const inc1 = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Redis pool exhausted on auth proxy',
        description: 'Connection pool reached max 200 clients during traffic surge.',
        severity: 'SEV2',
        serviceId,
        assigneeName: 'Yashwanth',
      });
    assert.equal(inc1.status, 201);
    assert.equal(inc1.body.data.incident.timeline.length, 1);

    const incidentId = inc1.body.data.incident.id;

    const noteRes = await request(app)
      .post(`/api/incidents/${incidentId}/timeline`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Increased pool limit to 500 and restarted replicas.' });
    assert.equal(noteRes.status, 201);
    assert.equal(noteRes.body.data.incident.timeline.length, 2);

    const resolveRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'resolved',
        rootCause: 'Connection leak in stale OAuth middleware',
      });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.incident.status, 'resolved');
    assert.ok(resolveRes.body.data.incident.resolvedAt);
    assert.equal(resolveRes.body.data.incident.timeline.length, 3);

    const searchRes = await request(app)
      .get('/api/incidents?q=Redis&status=resolved')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.incidents.length, 1);

    const statsRes = await request(app)
      .get('/api/incidents/stats')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.stats.totalServices, 1);
    assert.equal(statsRes.body.data.stats.resolvedCount, 1);
    assert.equal(statsRes.body.data.stats.activeIncidents, 0);
  });
});
