// Minimal file logger. Writes to logs/app.log and to the console.
// Never pass passwords, JWT secrets or tokens to this logger.
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });
const APP_LOG = path.join(LOG_DIR, 'app.log');

function write(level, message) {
  const line = `${new Date().toISOString()} [${level.toUpperCase()}] ${message}\n`;
  fs.appendFile(APP_LOG, line, () => {});
  if (level === 'error') console.error(line.trim());
  else console.log(line.trim());
}

module.exports = {
  LOG_DIR,
  info: (msg) => write('info', msg),
  warn: (msg) => write('warn', msg),
  error: (msg) => write('error', msg),
};
