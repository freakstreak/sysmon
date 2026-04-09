const { Command } = require('commander');
const { printCheckResults } = require('../utils/checkDeps');
const App = require('../app');

const program = new Command();

program
  .name('sysmon')
  .description('System monitor CLI tool')
  .version('1.0.0');

program
  .command('dashboard')
  .description('Show system dashboard')
  .action(() => {
    const app = new App();
    app.start('dashboard');
  });

program
  .command('processes')
  .description('Show processes list')
  .action(() => {
    const app = new App();
    app.start('processes');
  });

program
  .command('network')
  .description('Show network monitoring')
  .action(() => {
    const app = new App();
    app.start('network');
  });

program
  .command('check-deps')
  .description('Check if system dependencies are installed')
  .action(() => {
    printCheckResults();
  });

program.parse();