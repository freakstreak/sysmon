const si = require('systeminformation');
const DiskMonitor = require('../../src/monitors/disk');

jest.mock('systeminformation');

describe('DiskMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new DiskMonitor();
  });

  test('getDiskUsage returns array', async () => {
    si.fsSize.mockResolvedValue([{ fs: '/dev/sda1', size: 100000000, used: 50000000, available: 50000000, use: 50, mount: '/' }]);
    const disks = await monitor.getDiskUsage();
    expect(disks).toHaveLength(1);
    expect(disks[0]).toHaveProperty('filesystem', '/dev/sda1');
  });

  test('getData returns array', async () => {
    si.fsSize.mockResolvedValue([]);
    const data = await monitor.getData();
    expect(data).toEqual([]);
  });
});