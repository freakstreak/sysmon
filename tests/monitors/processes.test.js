const si = require('systeminformation');
const pidusage = require('pidusage');
const ProcessesMonitor = require('../../src/monitors/processes');

jest.mock('systeminformation');
jest.mock('pidusage');

describe('ProcessesMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new ProcessesMonitor();
  });

  test('getProcesses returns array', async () => {
    si.processes.mockResolvedValue({ list: [{ pid: 1, name: 'init', state: 'running', parentPid: 0 }] });
    pidusage.mockResolvedValue({ cpu: 10, memory: 1000000 });
    const procs = await monitor.getProcesses();
    expect(procs).toHaveLength(1);
    expect(procs[0]).toHaveProperty('pid', 1);
  });

  test('killProcess returns false for invalid pid', async () => {
    const result = await monitor.killProcess(99999);
    expect(result).toBe(false);
  });

  test('getData calls getProcesses', async () => {
    si.processes.mockResolvedValue({ list: [] });
    const data = await monitor.getData();
    expect(data).toEqual([]);
  });
});