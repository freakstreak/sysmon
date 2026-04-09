const blessed = require('blessed');
const contrib = require('blessed-contrib');

class ProcessesView {
  constructor(screen, monitors) {
    this.screen = screen;
    this.monitors = monitors;
    this.list = blessed.list({
      parent: screen,
      top: 0,
      keys: true,
      fg: 'white',
      label: 'Processes (↑↓ navigate, Enter kill)',
      width: '100%',
      height: '100%-1',
      border: { type: 'line' },
      interactive: true,
      invertSelected: true,
      mouse: true
    });
    this.searchBox = blessed.textbox({
      parent: screen,
      top: 1,
      left: 'center',
      width: 30,
      height: 3,
      border: { type: 'line' },
      label: 'Search',
      hidden: true
    });
    this.shortcuts = blessed.text({
      parent: screen,
      bottom: 0,
      left: 0,
      width: '100%',
      height: 1,
      content: 'Shortcuts: ↑↓=Navigate, Enter=Kill, f=Search, Esc=Exit Search, q=Quit',
      style: { fg: 'white', bg: 'blue' }
    });
    this.allProcesses = [];
    this.filteredProcesses = [];
    this.isLoading = false;
    this.list.hide();
    this.searchTimeout = null;
    this.searchBox.on('keypress', (ch, key) => {
      if (key.name === 'escape') {
        this.searchBox.cancel();
      } else if (key.name === 'return') {
        clearTimeout(this.searchTimeout);
        this.doSearch();
      } else {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
          this.doSearch();
        }, 1000);
      }
    });
    this.searchBox.on('cancel', () => {
      clearTimeout(this.searchTimeout);
      this.searchBox.hide();
      this.filteredProcesses = [...this.allProcesses];
      this.updateList();
      this.list.focus();
      screen.render();
    });
    this.list.on('select', async (item, index) => {
      const line = item.getContent();
      const pidMatch = line.match(/^(\d+)/);
      if (pidMatch) {
        const pid = parseInt(pidMatch[1]);
        const success = await this.monitors.processes.killProcess(pid);
        if (success) {
          await this.update();
        }
      }
    });
    screen.key(['f'], () => {
      this.searchBox.show();
      this.searchBox.focus();
      screen.render();
    });
    screen.key(['escape'], () => {
      if (this.searchBox.visible) {
        this.searchBox.cancel();
      }
    });
  }

  async update() {
    this.isLoading = true;
    this.updateList();
    const processes = await this.monitors.processes.getData();
    this.allProcesses = processes;
    this.filteredProcesses = [...processes];
    this.isLoading = false;
    this.updateList();
  }

  updateList() {
    if (this.isLoading) {
      this.list.setItems(['Loading processes...']);
      this.screen.render();
      return;
    }
    const header = 'PID      Name                    State  PPID   CPU%   Mem(MB)';
    const items = [header];
    this.filteredProcesses.forEach(p => {
      const cleanName = this.cleanProcessName(p.name);
      const line = `${p.pid.toString().padEnd(8)} ${cleanName.substring(0,22).padEnd(22)} ${p.state.padEnd(5)} ${p.ppid.toString().padEnd(6)} ${p.cpu.toFixed(1).padEnd(6)} ${p.memory.toFixed(2).padEnd(8)}`;
      items.push(line);
    });
    this.list.setItems(items);
    this.screen.render();
  }

  cleanProcessName(name) {
    // Handle Rosetta prefix
    if (name.startsWith('/mnt/lima-rosetta/rosetta ')) {
      name = name.substring('/mnt/lima-rosetta/rosetta '.length);
    }
    // Extract basename
    if (name.includes('/')) {
      name = name.split('/').pop();
    }
    // Remove brackets for kernel threads
    if (name.startsWith('[') && name.endsWith(']')) {
      name = name.slice(1, -1);
    }
    return name;
  }

  doSearch() {
    const value = this.searchBox.getValue();
    this.filterProcesses(value);
  }

  filterProcesses(query) {
    this.isLoading = true;
    this.updateList();
    setTimeout(() => {
      if (!query.trim()) {
        this.filteredProcesses = [...this.allProcesses];
      } else {
        this.filteredProcesses = this.allProcesses.filter(p => 
          this.cleanProcessName(p.name).toLowerCase().includes(query.toLowerCase())
        );
      }
      this.isLoading = false;
      this.updateList();
    }, 100); // Small delay for loading effect
  }

  show() {
    this.list.show();
    this.list.focus();
  }

  hide() {
    this.list.hide();
  }
}

module.exports = ProcessesView;