import app from './app.js';
import { scheduleDeviceChecks } from './services/initialDeviceCheck.js';

const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`NIMS backend listening at http://127.0.0.1:${port}`);
  const deviceCheckTimer = scheduleDeviceChecks();
  server.once('close', () => clearInterval(deviceCheckTimer));
});
