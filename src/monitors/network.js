const si = require('systeminformation');

class NetworkMonitor {
  constructor() {
    this.prevStats = null;
  }

  async getNetworkStats() {
    const interfaces = await si.networkStats();
    const totalRx = interfaces.reduce((sum, iface) => sum + iface.rx_bytes, 0);
    const totalTx = interfaces.reduce((sum, iface) => sum + iface.tx_bytes, 0);
    let rxRate = 0, txRate = 0;
    if (this.prevStats) {
      rxRate = (totalRx - this.prevStats.rx) / 1; // per second
      txRate = (totalTx - this.prevStats.tx) / 1;
    }
    this.prevStats = { rx: totalRx, tx: totalTx };
    return { rxRate, txRate, interfaces };
  }

  async getData() {
    return await this.getNetworkStats();
  }
}

module.exports = NetworkMonitor;