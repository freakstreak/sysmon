const fs = require('fs');
const path = require('path');

let prevCpuStats = null;
let prevCores = null;

function readFile(file) {
  return fs.readFileSync(file, 'utf8').trim();
}

function getCpuUsage() {
  const stat = readFile('/proc/stat');
  const lines = stat.split('\n');
  const cpuLine = lines.find(line => line.startsWith('cpu '));
  const parts = cpuLine.split(/\s+/).slice(1).map(Number);
  const total = parts.reduce((a, b) => a + b, 0);
  const idle = parts[3];
  const usage = prevCpuStats ? ((total - prevCpuStats.total) - (idle - prevCpuStats.idle)) / (total - prevCpuStats.total) * 100 : 0;
  prevCpuStats = { total, idle };
  return Math.round(usage * 100) / 100;
}

function getPerCoreCpuUsage() {
  const stat = readFile('/proc/stat');
  const lines = stat.split('\n').filter(line => line.startsWith('cpu') && !line.startsWith('cpu '));
  const cores = lines.map(line => {
    const parts = line.split(/\s+/).slice(1).map(Number);
    const total = parts.reduce((a, b) => a + b, 0);
    return { total, idle: parts[3] };
  });
  let usages = [];
  if (prevCores) {
    usages = cores.map((core, i) => {
      const prev = prevCores[i];
      const deltaTotal = core.total - prev.total;
      const deltaIdle = core.idle - prev.idle;
      const usage = deltaTotal > 0 ? ((deltaTotal - deltaIdle) / deltaTotal) * 100 : 0;
      return Math.round(usage * 100) / 100;
    });
  } else {
    usages = cores.map(() => 0);
  }
  prevCores = cores;
  return usages;
}

function getMemoryUsage() {
  const meminfo = readFile('/proc/meminfo');
  const lines = meminfo.split('\n');
  const total = parseInt(lines.find(l => l.startsWith('MemTotal:')).split(/\s+/)[1]);
  const available = parseInt(lines.find(l => l.startsWith('MemAvailable:')).split(/\s+/)[1]);
  const used = total - available;
  const percentage = (used / total) * 100;
  return { total, used, available, percentage: Math.round(percentage * 100) / 100 };
}

function getSwapUsage() {
  const meminfo = readFile('/proc/meminfo');
  const lines = meminfo.split('\n');
  const total = parseInt(lines.find(l => l.startsWith('SwapTotal:')).split(/\s+/)[1]);
  const free = parseInt(lines.find(l => l.startsWith('SwapFree:')).split(/\s+/)[1]);
  const used = total - free;
  const percentage = total > 0 ? (used / total) * 100 : 0;
  return { total, used, free, percentage: Math.round(percentage * 100) / 100 };
}

function getDiskUsage() {
  // For simplicity, read /proc/diskstats, but better to use df. Since user said /proc, let's parse /proc/diskstats for some info.
  // Actually, disk usage is mounted fs, hard to get from /proc directly. Maybe use fs.statvfs or exec df.
  // But to stick to /proc, perhaps skip or use /proc/diskstats for I/O.
  // For usage, let's exec df -h and parse.
  // Since it's CLI, and /proc for others, perhaps do it.
  const execSync = require('child_process').execSync;
  const df = execSync('df -h', { encoding: 'utf8' });
  const lines = df.split('\n').slice(1);
  const disks = lines.map(line => {
    const parts = line.split(/\s+/);
    return {
      filesystem: parts[0],
      size: parts[1],
      used: parts[2],
      available: parts[3],
      use: parts[4],
      mounted: parts[5]
    };
  });
  return disks;
}

function getProcesses() {
  const pids = fs.readdirSync('/proc').filter(dir => /^\d+$/.test(dir));
  const processes = pids.map(pid => {
    try {
      const stat = readFile(`/proc/${pid}/stat`);
      const parts = stat.split(' ');
      const name = parts[1].replace(/[()]/g, '');
      const state = parts[2];
      const ppid = parts[3];
      const rss = parseInt(parts[23]) * 4096; // assuming page size 4k
      const utime = parseInt(parts[13]);
      const stime = parseInt(parts[14]);
      return { pid: parseInt(pid), name, state, ppid, rss, utime, stime };
    } catch (e) {
      return null;
    }
  }).filter(p => p);
  return processes;
}

function getNetworkStats() {
  const dev = readFile('/proc/net/dev');
  const lines = dev.split('\n').slice(2);
  const interfaces = lines.map(line => {
    const parts = line.trim().split(/\s+/);
    return {
      interface: parts[0].replace(':', ''),
      rx_bytes: parseInt(parts[1]),
      rx_packets: parseInt(parts[2]),
      tx_bytes: parseInt(parts[9]),
      tx_packets: parseInt(parts[10])
    };
  });
  return interfaces;
}

module.exports = {
  getCpuUsage,
  getPerCoreCpuUsage,
  getMemoryUsage,
  getSwapUsage,
  getDiskUsage,
  getProcesses,
  getNetworkStats
};