import { once } from 'node:events';
import { app } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase, pingDatabase } from './config/db.js';

try {
  await connectDatabase(config.MONGODB_URI);
  if (!(await pingDatabase())) throw new Error('Database ping failed.');

  const server = app.listen(config.PORT, config.HOST);
  await once(server, 'listening');
  console.log(`LifeDrop API listening on http://${config.HOST}:${config.PORT}`);

  function shutdown() {
    server.close(async (error) => {
      try {
        await disconnectDatabase();
        if (error) process.exitCode = 1;
      } catch {
        console.error('Database shutdown failed.');
        process.exitCode = 1;
      }
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error(`API startup failed (${error.code || error.name}). Check MongoDB and the configured address.`);
  await disconnectDatabase();
  process.exitCode = 1;
}
