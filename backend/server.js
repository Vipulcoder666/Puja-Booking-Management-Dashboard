const app = require('./src/app');
const env = require('./src/config/env');
const { connectDatabase, disconnectDatabase } = require('./src/config/db');
const { Booking } = require('./src/models/Booking');
const Admin = require('./src/models/Admin');
const { buildSeedBookings } = require('./src/scripts/seed');

async function seedIfInMemory() {
  if (!env.useInMemoryDb) return;
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    await Admin.create({
      name: env.adminName,
      email: env.adminEmail.toLowerCase(),
      password: env.adminPassword,
      role: 'superadmin',
    });
  }
  const bookingCount = await Booking.countDocuments();
  if (bookingCount === 0) {
    await Booking.insertMany(buildSeedBookings());
    console.log('Seeded in-memory MongoDB with 22 sample Puja bookings.');
  }
}

async function startServer() {
  try {
    await connectDatabase();
    await seedIfInMemory();
    const server = app.listen(env.port, () => {
      console.log(`Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async () => {
      console.log('Shutting down server...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
