const si = require('systeminformation');
const MemoryMonitor = require('../../src/monitors/memory');

jest.mock('systeminformation');

describe('MemoryMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new MemoryMonitor();
  });

  test('getMemoryUsage returns usage', async () => {
    si.mem.mockResolvedValue({ total: 8000000000, used: 4000000000, available: 4000000000 });
    const mem = await monitor.getMemoryUsage();
    expect(mem).toHaveProperty('total', 8000000000);
    expect(mem).toHaveProperty('used', 4000000000);
    expect(mem.percentage).toBe(50);
  });

  test('getSwapUsage returns usage', async () => {
    si.mem.mockResolvedValue({ swaptotal: 2000000000, swapused: 500000000, swapfree: 1500000000 });
    const swap = await monitor.getSwapUsage();
    expect(swap).toHaveProperty('total', 2000000000);
    expect(swap).toHaveProperty('used', 500000000);
    expect(swap.percentage).toBe(25);
  });

  test('getData returns object', async () => {
    si.mem.mockResolvedValue({ total: 8000000000, used: 4000000000, available: 4000000000, swaptotal: 2000000000, swapused: 500000000, swapfree: 1500000000 });
    const data = await monitor.getData();
    expect(data).toHaveProperty('mem');
    expect(data).toHaveProperty('swap');
  });
});