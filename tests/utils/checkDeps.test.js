const { checkSystemDep, checkAllSystemDeps } = require('../../src/utils/checkDeps');

describe('checkDeps', () => {
  test('checkSystemDep returns boolean', () => {
    const result = checkSystemDep('ls'); // ls should exist
    expect(typeof result).toBe('boolean');
  });

  test('checkAllSystemDeps returns object with deps', () => {
    const results = checkAllSystemDeps();
    expect(results).toHaveProperty('htop');
    expect(results).toHaveProperty('ps');
    expect(typeof results.htop).toBe('boolean');
  });
});