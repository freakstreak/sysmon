const si = require('systeminformation');
const pidusage = require('pidusage');

class ProcessesMonitor {
  async getProcesses() {
    const processes = await si.processes();
    // Get ports using lsof
    let portsMap = {};
    try {
      const lsofOutput = execSync('lsof -i -P -n | tail -n +2', { encoding: 'utf8' });
      const lines = lsofOutput.split('\n').filter(line => line.trim());
      lines.forEach(line => {
        const parts = line.split(/\s+/);
        if (parts.length >= 9) {
          const pid = parseInt(parts[1]);
          const port = parts[8].split(':')[1];
          if (pid && port) {
            if (!portsMap[pid]) portsMap[pid] = [];
            if (!portsMap[pid].includes(port)) portsMap[pid].push(port);
          }
        }
      });
    } catch (e) {
      // lsof not available or error
    }

    const enriched = await Promise.all(processes.list.map(async (proc) => {
      try {
        const stat = await pidusage(proc.pid);
        const ports = portsMap[proc.pid] ? portsMap[proc.pid].join(', ') : '-';
        return {
          pid: proc.pid,
          name: proc.name,
          state: proc.state,
          ppid: proc.parentPid,
          cpu: stat.cpu,
          memory: stat.memory / 1024 / 1024 // MB
        };
      } catch (e) {
        const ports = portsMap[proc.pid] ? portsMap[proc.pid].join(', ') : '-';
        return {
          pid: proc.pid,
          name: proc.name,
          state: proc.state,
          ppid: proc.parentPid,
          cpu: 0,
          memory: 0
        };
      }
    }));
    return enriched;
  }

  async killProcess(pid) {
    try {
      process.kill(pid, 'SIGTERM');
      return true;
    } catch (e) {
      return false;
    }
  }

  async getData() {
    return await this.getProcesses();
  }
}

module.exports = ProcessesMonitor;