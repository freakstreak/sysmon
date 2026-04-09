const blessed = require('blessed');
const CPUMonitor = require('./monitors/cpu');
const MemoryMonitor = require('./monitors/memory');
const DiskMonitor = require('./monitors/disk');
const NetworkMonitor = require('./monitors/network');
const ProcessesMonitor = require('./monitors/processes');
const Dashboard = require('./ui/dashboard');
const ProcessesView = require('./ui/processesView');
const NetworkView = require('./ui/networkView');

class App {
  constructor() {
    this.screen = blessed.screen({ smartCSR: true });
    this.screen.title = 'System Monitor';
    this.monitors = {
      cpu: new CPUMonitor(),
      memory: new MemoryMonitor(),
      disk: new DiskMonitor(),
      network: new NetworkMonitor(),
      processes: new ProcessesMonitor()
    };
    this.currentView = null;
    this.interval = null;
  }

  async updateView() {
    if (this.currentView) {
      await this.currentView.update();
    }
  }

  start(viewName = 'dashboard') {
    this.screen.key(['escape', 'q', 'C-c'], () => this.quit());

    if (viewName === 'dashboard') {
      this.currentView = new Dashboard(this.screen, this.monitors);
    } else if (viewName === 'processes') {
      this.currentView = new ProcessesView(this.screen, this.monitors);
    } else if (viewName === 'network') {
      this.currentView = new NetworkView(this.screen, this.monitors);
    }

    this.currentView.show();

    this.interval = setInterval(() => {
      this.updateView();
    }, 3000);

    process.on('SIGINT', () => {
      this.quit();
    });
  }

  quit() {
    if (this.interval) {
      clearInterval(this.interval);
    }
    this.screen.destroy();
    process.exit(0);
  }
}

module.exports = App;