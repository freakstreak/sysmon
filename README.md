# System Monitor CLI Tool

A Node.js CLI tool inspired by htop for monitoring system data using system tools and libraries.

## Features

- CPU usage graph
- Memory and swap usage bars
- Per core CPU usage bar chart
- Disk usage table
- Separate views for network monitoring (RX/TX graphs + table) and processes
- Kill processes from the processes view
- Keyboard navigation
- Modular architecture with tests
- Optimized performance (updates every 3 seconds)

## Installation

```bash
npm install
npm link  # Creates global symlink for 'sysmon' command
```

## Usage

After installing and linking:

Commands:
```bash
sysmon dashboard    # Show system dashboard
sysmon processes    # Show processes list (select and kill)
sysmon network      # Show network monitoring
sysmon check-deps   # Check system dependencies
```

Or using npm scripts:
```bash
npm run dashboard
npm run processes
npm run network
npm run check-deps
npm run check-deps
```

### Keyboard Shortcuts

- `q` or `Ctrl+C`: Quit

Processes view:
- `↑↓`: Navigate processes
- `Enter`: Kill selected process
- `f`: Search processes by name (debounced 1s)
- `Esc`: Exit search mode

## Dependencies

- blessed & blessed-contrib: Terminal UI
- commander: CLI parsing
- chalk: Colors (not used yet)
- pidusage: Process CPU/memory
- systeminformation: System stats

## System Dependencies Utilized

The tool uses these system tools (checked at runtime):
- htop, iotop, nethogs, lsof, procps (ps), iproute2 (ip), net-tools (netstat), util-linux (df), coreutils (free, uptime)

## Project Structure

- `src/cli/`: CLI commands
- `src/monitors/`: Data collection modules
- `src/ui/`: UI components
- `src/utils/`: Utilities
- `tests/`: Unit tests

## Tests

Run tests:
```bash
npm test
```