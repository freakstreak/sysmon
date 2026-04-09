const blessed = require('blessed');
const contrib = require('blessed-contrib');

class Dashboard {
  constructor(screen, monitors) {
    this.screen = screen;
    this.monitors = monitors;
    this.grid = new contrib.grid({ rows: 12, cols: 16, screen: screen });
    this.cpuGraph = this.grid.set(0, 0, 4, 8, contrib.line, {
      style: { line: 'yellow', text: 'green', baseline: 'black' },
      xLabelPadding: 3,
      xPadding: 5,
      label: 'CPU Usage (%)'
    });
    this.memBar = this.grid.set(0, 8, 4, 4, contrib.bar, {
      label: 'Memory (%)',
      barWidth: 4,
      barSpacing: 6,
      xOffset: 0,
      maxHeight: 9
    });
    this.swapBar = this.grid.set(0, 12, 4, 4, contrib.bar, {
      label: 'Swap (%)',
      barWidth: 4,
      barSpacing: 6,
      xOffset: 0,
      maxHeight: 9
    });
    this.coreBar = this.grid.set(4, 0, 4, 8, contrib.bar, {
      label: 'Per Core CPU (%)',
      barWidth: 4,
      barSpacing: 6,
      xOffset: 0,
      maxHeight: 9
    });
    this.diskTable = this.grid.set(4, 8, 4, 8, contrib.table, {
      keys: true,
      fg: 'white',
      label: 'Disk Usage',
      columnSpacing: 10,
      columnWidth: [20, 10, 10, 10, 10, 20]
    });
    this.shortcuts = blessed.text({
      parent: this.screen,
      bottom: 0,
      left: 0,
      width: '100%',
      height: 1,
      content: 'Shortcuts: q=Quit, h=Help',
      style: { fg: 'white', bg: 'blue' }
    });
    this.widgets = [this.cpuGraph, this.memBar, this.swapBar, this.coreBar, this.diskTable];
    this.cpuData = [];
  }

  async update() {
    const [cpuData, memData, diskData] = await Promise.all([
      this.monitors.cpu.getData(),
      this.monitors.memory.getData(),
      this.monitors.disk.getData()
    ]);

    // CPU
    this.cpuData.push(cpuData.overall);
    if (this.cpuData.length > 20) this.cpuData.shift();
    this.cpuGraph.setData([{ title: 'CPU', x: Array.from({length: this.cpuData.length}, (_, i) => i.toString()), y: this.cpuData }]);

    // Memory
    this.memBar.setData({
      titles: ['Used'],
      data: [memData.mem.percentage]
    });

    // Swap
    this.swapBar.setData({
      titles: ['Used'],
      data: [memData.swap.percentage]
    });

    // Per Core
    this.coreBar.setData({
      titles: cpuData.perCore.map((_, i) => `Core ${i}`),
      data: cpuData.perCore
    });

    // Disk
    this.diskTable.setData({
      headers: ['Filesystem', 'Size', 'Used', 'Avail', 'Use%', 'Mounted'],
      data: diskData.map(d => [d.filesystem, this.formatBytes(d.size), this.formatBytes(d.used), this.formatBytes(d.available), d.use, d.mounted])
    });

    this.screen.render();
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(2) + sizes[i];
  }

  show() {
    this.widgets.forEach(widget => widget.show());
  }

  hide() {
    this.widgets.forEach(widget => widget.hide());
  }
}

module.exports = Dashboard;