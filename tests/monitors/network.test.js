const si = require('systeminformation');
const NetworkMonitor = require('../../src/monitors/network');

jest.mock('systeminformation');

describe('NetworkMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new NetworkMonitor();
  });

  test('getNetworkStats returns stats', async () => {
    si.networkStats.mockResolvedValue([{ rx_bytes: 1000, tx_bytes: 500 }]);
    const stats = await monitor.getNetworkStats();
    expect(stats).toHaveProperty('rxRate', 0); // first call
    expect(stats).toHaveProperty('txRate', 0);
  });

  test('getData calls getNetworkStats', async () => {
    si.networkStats.mockResolvedValue([]);
    const data = await monitor.getData();
    expect(data).toHaveProperty('rxRate');
  });
});