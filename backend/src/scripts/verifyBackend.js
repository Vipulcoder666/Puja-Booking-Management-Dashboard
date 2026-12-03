const http = require('http');
const app = require('../app');
const env = require('../config/env');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const { Booking } = require('../models/Booking');
const Admin = require('../models/Admin');
const { buildSeedBookings } = require('./seed');

function request(port, method, path, { token, body } = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function run() {
  process.env.USE_IN_MEMORY_DB = 'true';
  env.useInMemoryDb = true;

  await connectDatabase();
  await Admin.create({
    name: env.adminName,
    email: env.adminEmail.toLowerCase(),
    password: env.adminPassword,
    role: 'superadmin',
  });
  await Booking.insertMany(buildSeedBookings());

  const server = app.listen(0);
  const { port } = server.address();

  try {
    // 1. Health
    const health = await request(port, 'GET', '/api/health');
    assert(health.status === 200 && health.json.success, 'Health check failed');

    // 2. Unauthenticated rejection
    const unauth = await request(port, 'GET', '/api/bookings');
    assert(unauth.status === 401, 'Expected 401 for unauthenticated request');

    // 3. Login
    const login = await request(port, 'POST', '/api/auth/login', {
      body: { email: env.adminEmail, password: env.adminPassword },
    });
    assert(login.status === 200 && login.json.data.token, 'Admin login failed');
    const token = login.json.data.token;

    // 4. Stats
    const stats = await request(port, 'GET', '/api/dashboard/stats', { token });
    assert(stats.status === 200 && stats.json.data.totalBookings === 22, 'Expected 22 bookings in stats');

    // 5. Analytics
    const analytics = await request(port, 'GET', '/api/dashboard/analytics', { token });
    assert(
      analytics.status === 200 &&
        Array.isArray(analytics.json.data.bookingTrends) &&
        analytics.json.data.statusDistribution.length === 4,
      'Analytics response invalid'
    );

    // 6. Search, Filter, Sort, Pagination
    const list = await request(
      port,
      'GET',
      '/api/bookings?search=Rudrabhishek&status=Confirmed&sortBy=amount&sortOrder=desc&page=1&limit=5',
      { token }
    );
    assert(list.status === 200 && list.json.data.length >= 1, 'Filtered booking list failed');

    // 7. Create Booking
    const created = await request(port, 'POST', '/api/bookings', {
      token,
      body: {
        devoteeName: 'Test Devotee',
        email: 'test.devotee@example.in',
        phone: '+91 98765 43210',
        pujaName: 'Ganesh Puja',
        scheduledDate: new Date().toISOString(),
        amount: 2100,
      },
    });
    assert(created.status === 201 && created.json.data.bookingId, 'Create booking failed');
    const createdId = created.json.data.bookingId;

    // 8. Invalid status update rejected
    const badStatus = await request(port, 'PATCH', `/api/bookings/${createdId}/status`, {
      token,
      body: { status: 'InvalidStatus' },
    });
    assert(badStatus.status === 400, 'Expected 400 for invalid status');

    // 9. Valid status update persisted
    const goodStatus = await request(port, 'PATCH', `/api/bookings/${createdId}/status`, {
      token,
      body: { status: 'Confirmed', note: 'Verified via test' },
    });
    assert(
      goodStatus.status === 200 &&
        goodStatus.json.data.status === 'Confirmed' &&
        goodStatus.json.data.statusHistory.length === 2,
      'Status update or history failed'
    );

    // 10. Update booking details
    const updated = await request(port, 'PUT', `/api/bookings/${createdId}`, {
      token,
      body: { gotra: 'Kashyap' },
    });
    assert(updated.status === 200 && updated.json.data.gotra === 'Kashyap', 'Update booking failed');

    // 11. Delete booking
    const deleted = await request(port, 'DELETE', `/api/bookings/${createdId}`, { token });
    assert(deleted.status === 200, 'Delete booking failed');

    console.log('ALL BACKEND VERIFICATION CHECKS PASSED (11/11).');
  } finally {
    server.close();
    await disconnectDatabase();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
