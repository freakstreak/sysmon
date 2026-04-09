const blessed = require('blessed');
const contrib = require('blessed-contrib');

class NetworkView {
  constructor(screen, monitors) {
    this.screen = screen;
    this.monitors = monitors;
    this.grid = new contrib.grid({ rows: 18, cols: 12, screen: screen });
    // Adjust for shortcuts at bottom
    // But since grid fills screen, perhaps set height on widgets, but hard.
    // For now, leave, as table may not scroll much.
    this.rxGraph = this.grid.set(0, 0, 6, 12, contrib.line, {
      style: { line: 'blue', text: 'green', baseline: 'black' },
      xLabelPadding: 3,
      xPadding: 5,
      label: 'Network RX (bytes/s)'
    });
    this.txGraph = this.grid.set(6, 0, 6, 12, contrib.line, {
      style: { line: 'red', text: 'green', baseline: 'black' },
      xLabelPadding: 3,
      xPadding: 5,
      label: 'Network TX (bytes/s)'
    });
    this.netTable = this.grid.set(12, 0, 6, 12, contrib.table, {
      keys: true,
      fg: 'white',
      label: 'Network Interfaces',
      columnSpacing: 10,
      columnWidth: [15, 15, 15, 15, 15]
    });
    this.widgets = [this.rxGraph, this.txGraph, this.netTable];
    this.shortcuts = blessed.text({
      parent: screen,
      bottom: 0,
      left: 0,
      width: '100%',
      height: 1,
      content: 'Shortcuts: q=Quit, h=Help',
      style: { fg: 'white', bg: 'blue' }
    });
    this.rxData = [];
    this.txData = [];
    this.rxGraph.hide();
    this.txGraph.hide();
  }

  async update() {
    const netData = await this.monitors.network.getData();
    this.rxData.push(netData.rxRate);
    this.txData.push(netData.txRate);
    if (this.rxData.length > 20) this.rxData.shift();
    if (this.txData.length > 20) this.txData.shift();
    this.rxGraph.setData([{ title: 'RX', x: Array.from({length: this.rxData.length}, (_, i) => i.toString()), y: this.rxData }]);
    this.txGraph.setData([{ title: 'TX', x: Array.from({length: this.txData.length}, (_, i) => i.toString()), y: this.txData }]);
    // Update table - only show interfaces with traffic
    const tableData = [['Interface', 'RX Bytes', 'TX Bytes', 'RX Packets', 'TX Packets']];
    netData.interfaces.filter(iface => (iface.rx_bytes || 0) > 0 || (iface.tx_bytes || 0) > 0).forEach(iface => {
      tableData.push([
        iface.interface || 'Unknown',
        (iface.rx_bytes || 0).toString(),
        (iface.tx_bytes || 0).toString(),
        (iface.rx_packets || 0).toString(),
        (iface.tx_packets || 0).toString()
      ]);
    });
    this.netTable.setData({ headers: tableData[0], data: tableData.slice(1) });
    this.screen.render();
  }

  show() {
    this.widgets.forEach(widget => widget.show());
  }

  hide() {
    this.widgets.forEach(widget => widget.hide());
  }
}

module.exports = NetworkView;