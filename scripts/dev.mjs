import { spawn } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const services = [
  {
    name: 'backend',
    color: '\x1b[36m', // Cyan
    cwd: path.join(rootDir, 'chatly-backend'),
    script: 'start:dev',
  },
  {
    name: 'frontend',
    color: '\x1b[35m', // Magenta
    cwd: path.join(rootDir, 'chatly-frontend'),
    script: 'dev',
  },
];

const reset = '\x1b[0m';
const children = [];
let shuttingDown = false;

function prefixLines(stream, label, color, target) {
  const rl = readline.createInterface({ input: stream });
  rl.on('line', (line) => {
    target.write(`${color}[${label}]${reset} ${line}\n`);
  });
}

function killChildTree(child) {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } else {
    child.kill('SIGTERM');
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    killChildTree(child);
  }
  setTimeout(() => process.exit(exitCode), 300);
}

for (const svc of services) {
  const cmd = process.platform === 'win32' ? 'cmd.exe' : 'npm';
  const args =
    process.platform === 'win32'
      ? ['/c', 'npm', 'run', svc.script]
      : ['run', svc.script];

  const child = spawn(cmd, args, {
    cwd: svc.cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env,
  });

  children.push(child);
  prefixLines(child.stdout, svc.name, svc.color, process.stdout);
  prefixLines(child.stderr, svc.name, svc.color, process.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(
        `${svc.color}[${svc.name}]${reset} exited with code ${code ?? 0}`,
      );
      shutdown(code ?? 1);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
