import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const isNested = fs.existsSync(path.resolve('Relief-grid-reliefgrid-pre-phase-implementation', 'backend'));
const baseDir = isNested 
  ? path.resolve('Relief-grid-reliefgrid-pre-phase-implementation') 
  : process.cwd();

const backendDir = path.join(baseDir, 'backend');
const frontendDir = path.join(baseDir, 'frontend');

console.log('====================================================');
console.log('  Starting ReliefGrid Services');
console.log('  Frontend: http://localhost:5173');
console.log('  Backend:  http://localhost:5000');
console.log('====================================================\n');

function prefixStream(stream, prefix, color) {
  if (!stream) return;
  stream.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`${color}[${prefix}]\x1b[0m ${line}`);
      }
    }
  });
}

const isWin = process.platform === 'win32';
const shellCmd = isWin ? 'cmd.exe' : 'sh';
const shellArgs = (cmd) => (isWin ? ['/c', cmd] : ['-c', cmd]);

// Start Backend
const backend = spawn(shellCmd, shellArgs('npm run dev'), {
  cwd: backendDir,
  stdio: ['ignore', 'pipe', 'pipe'],
});
prefixStream(backend.stdout, 'Backend', '\x1b[36m');
prefixStream(backend.stderr, 'Backend', '\x1b[31m');

// Start Frontend with --host
const frontend = spawn(shellCmd, shellArgs('npm run dev -- --host'), {
  cwd: frontendDir,
  stdio: ['ignore', 'pipe', 'pipe'],
});
prefixStream(frontend.stdout, 'Frontend', '\x1b[32m');
prefixStream(frontend.stderr, 'Frontend', '\x1b[33m');

function shutdown() {
  console.log('\nShutting down ReliefGrid services...');
  if (isWin) {
    if (backend.pid) spawn('taskkill', ['/pid', backend.pid.toString(), '/f', '/t']);
    if (frontend.pid) spawn('taskkill', ['/pid', frontend.pid.toString(), '/f', '/t']);
  } else {
    backend.kill('SIGTERM');
    frontend.kill('SIGTERM');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
