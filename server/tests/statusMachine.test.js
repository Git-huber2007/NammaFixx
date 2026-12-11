const { canTransition, assertTransition } = require('../src/utils/statusMachine');

describe('Complaint Status Machine', () => {
  const validPairs = [
    ['SUBMITTED', 'ASSIGNED'],
    ['SUBMITTED', 'REJECTED'],
    ['ASSIGNED', 'IN_PROGRESS'],
    ['ASSIGNED', 'REJECTED'],
    ['IN_PROGRESS', 'RESOLVED'],
    ['IN_PROGRESS', 'REJECTED'],
    ['RESOLVED', 'CLOSED'],
    ['RESOLVED', 'REOPENED'],
    ['REOPENED', 'IN_PROGRESS'],
    ['REOPENED', 'REJECTED'],
  ];

  const invalidPairs = [
    ['SUBMITTED', 'CLOSED'],
    ['SUBMITTED', 'RESOLVED'],
    ['ASSIGNED', 'CLOSED'],
    ['CLOSED', 'REOPENED'],
    ['REJECTED', 'IN_PROGRESS'],
    ['RESOLVED', 'IN_PROGRESS'],
  ];

  test.each(validPairs)('allows transition %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
    expect(() => assertTransition(from, to)).not.toThrow();
  });

  test.each(invalidPairs)('rejects transition %s -> %s with 400 ApiError', (from, to) => {
    expect(canTransition(from, to)).toBe(false);
    expect(() => assertTransition(from, to)).toThrow(/Invalid status transition/);
  });
});
