const { execSync } = require('child_process');

const systemDeps = ['htop', 'iotop', 'nethogs', 'lsof', 'ps', 'ip', 'netstat', 'df', 'free', 'uptime'];

function checkSystemDep(dep) {
  try {
    execSync(`which ${dep}`, { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

function checkAllSystemDeps() {
  const results = {};
  systemDeps.forEach(dep => {
    results[dep] = checkSystemDep(dep);
  });
  return results;
}

function printCheckResults() {
  const results = checkAllSystemDeps();
  console.log('System Dependencies Check:');
  Object.entries(results).forEach(([dep, installed]) => {
    console.log(`${dep}: ${installed ? '✓' : '✗'}`);
  });
  const allInstalled = Object.values(results).every(Boolean);
  if (!allInstalled) {
    console.log('\nSome dependencies are missing. Install them using your package manager (e.g., apt, yum).');
  }
}

module.exports = { checkSystemDep, checkAllSystemDeps, printCheckResults };