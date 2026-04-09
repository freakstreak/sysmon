const si = require('systeminformation');

class MemoryMonitor {
  async getMemoryUsage() {
    const mem = await si.mem();
    const total = mem.total;
    const used = mem.used;
    const available = mem.available;
    const percentage = (used / total) * 100;
    return {
      total,
      used,
      available,
      percentage: Math.round(percentage * 100) / 100
    };
  }

  async getSwapUsage() {
    const mem = await si.mem();
    const total = mem.swaptotal;
    const used = mem.swapused;
    const free = mem.swapfree;
    const percentage = total > 0 ? (used / total) * 100 : 0;
    return {
      total,
      used,
      free,
      percentage: Math.round(percentage * 100) / 100
    };
  }

  async getData() {
    const [mem, swap] = await Promise.all([
      this.getMemoryUsage(),
      this.getSwapUsage()
    ]);
    return { mem, swap };
  }
}

module.exports = MemoryMonitor;