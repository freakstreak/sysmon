const si = require('systeminformation');

class CPUMonitor {
  constructor() {
    this.prevLoad = null;
  }

  async getCurrentLoad() {
    const load = await si.currentLoad();
    return load.currentLoad;
  }

  async getPerCoreLoads() {
    const load = await si.currentLoad();
    return load.cpus.map(cpu => cpu.load);
  }

  async getData() {
    const [load, perCore] = await Promise.all([
      this.getCurrentLoad(),
      this.getPerCoreLoads()
    ]);
    return {
      overall: load,
      perCore
    };
  }
}

module.exports = CPUMonitor;