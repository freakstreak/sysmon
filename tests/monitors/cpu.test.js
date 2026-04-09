const si = require('systeminformation');
const CPUMonitor = require('../../src/monitors/cpu');

jest.mock('systeminformation');

describe('CPUMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new CPUMonitor();
  });

  test('getCurrentLoad returns load', async () => {
    si.currentLoad.mockResolvedValue({ currentLoad: 50 });
    const load = await monitor.getCurrentLoad();
    expect(load).toBe(50);
  });

  test('getPerCoreLoads returns array', async () => {
    si.currentLoad.mockResolvedValue({ cpus: [{ load: 30 }, { load: 40 }] });
    const loads = await monitor.getPerCoreLoads();
    expect(loads).toEqual([30, 40]);
  });

  test('getData returns object', async () => {
    si.currentLoad.mockResolvedValue({ currentLoad: 50, cpus: [{ load: 30 }] });
    const data = await monitor.getData();
    expect(data).toHaveProperty('overall', 50);
    expect(data).toHaveProperty('perCore', [30]);
  });
});