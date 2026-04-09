const si = require('systeminformation');

class DiskMonitor {
  async getDiskUsage() {
    const disks = await si.fsSize();
    return disks.map(disk => ({
      filesystem: disk.fs,
      size: disk.size,
      used: disk.used,
      available: disk.available,
      use: disk.use + '%',
      mounted: disk.mount
    }));
  }

  async getData() {
    return await this.getDiskUsage();
  }
}

module.exports = DiskMonitor;