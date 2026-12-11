const WARDS = require('../seed/bangaloreWards');

// The centroid routes a complaint to its ward officer, so a bad row here
// misroutes real reports. These are the invariants of the imported dataset.
describe('BBMP ward dataset', () => {
  test('holds all 198 wards, numbered 1..198 with no gaps', () => {
    expect(WARDS).toHaveLength(198);
    expect(WARDS.map((w) => w.number)).toEqual(
      Array.from({ length: 198 }, (_, i) => i + 1)
    );
  });

  test('ward names and officer slugs are unique', () => {
    const slug = (w) => w.name.toLowerCase().replace(/\s+/g, '');
    expect(new Set(WARDS.map((w) => w.name)).size).toBe(198);
    expect(new Set(WARDS.map(slug)).size).toBe(198);
  });

  test('every centroid is [lng, lat] inside Bengaluru', () => {
    for (const w of WARDS) {
      expect(w.coordinates).toHaveLength(2);
      const [lng, lat] = w.coordinates;
      expect(lng).toBeGreaterThan(77.3);
      expect(lng).toBeLessThan(77.95);
      expect(lat).toBeGreaterThan(12.7);
      expect(lat).toBeLessThan(13.25);
    }
  });

  test('no two wards share a centroid', () => {
    const seen = new Set(WARDS.map((w) => w.coordinates.join(',')));
    expect(seen.size).toBe(198);
  });

  test('every zone is one of the eight real BBMP zones', () => {
    const ZONES = new Set([
      'Bommanahalli', 'Dasarahalli', 'East', 'Mahadevapura',
      'Rajarajeshwarinagar', 'South', 'West', 'Yelahanka',
    ]);
    for (const w of WARDS) expect(ZONES.has(w.zone)).toBe(true);
  });
});
