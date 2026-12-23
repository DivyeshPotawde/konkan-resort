'use strict';
/** Entry point: `npm start` or `node server/index.js`. */
const path = require('path');
const config = require('./src/config');
const { createApp } = require('./src/app');

const server = createApp(config);

server.listen(config.port, () => {
  const url = `http://localhost:${config.port}`;
  console.log(`Konkan Resort running at ${url}`);
  console.log(`Submissions: ${path.join(config.dataDir, 'submissions.jsonl')}`);
  console.log(`Dashboard:   ${url}/admin  (token in ${path.join(config.dataDir, 'admin-token.txt')})`);
});

const shutdown = signal => {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
