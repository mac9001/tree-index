import { describe, expect, it } from 'vitest';
import {
  countriesMap,
  dataset,
  formatAge,
  formatCoords,
  formatDiameter,
  formatHeight,
  formatVolume,
  formatYear,
  LIST_DEFS,
  recordTypesMap,
  regionsMap,
  speciesGroupsMap,
  statusesMap,
  treesMap,
} from './db';

const REQUIRED_FLAGSHIPS = [
  'hyperion',
  'helios',
  'icarus',
  'stratosphere-giant',
  'mendocino-tree',
  'centurion',
  'doerner-fir',
  'ravens-tower',
  'menara',
  'white-knight',
  'general-sherman',
  'general-grant',
  'president',
  'lincoln',
  'stagg',
  'boole',
  'genesis',
  'grizzly-giant',
  'arbol-del-tule',
  'sunland-baobab',
  'glencoe-baobab',
  'avenue-of-the-baobabs',
  'sagole-baobab',
  'ifaty-teapot-baobab',
  'methuselah',
  'prometheus',
  'sarv-e-abarkuh',
  'alerce-milenario',
  'llangernyw-yew',
  'fortingall-yew',
  'ankerwycke-yew',
  'jomon-sugi',
  'great-banyan',
  'jaya-sri-maha-bodhi',
  'pando',
  'jurupa-oak',
  'kings-lomatia',
  'old-tjikko',
  'te-matua-ngahere',
  'tane-mahuta',
  'angel-oak',
  'major-oak',
  'bowthorpe-oak',
  'granit-oak',
  'kongeegen',
  'chandelier-tree',
  'socotra-dragon-blood-tree',
  'el-drago-milenario',
  'olive-tree-of-vouves',
  'sisters-olive-trees',
  'baobab-of-ombalantu',
  'lone-cypress',
  'the-senator',
  'lady-liberty',
  'lost-monarch',
  'screaming-titans',
  'del-norte-titan',
  'howland-hill-giant',
  'iluvatar',
  'washington-sequoia',
  'franklin',
];

describe('Tree Index normalized dataset', () => {
  it('contains exactly 100 unique trees ranked 1..100', () => {
    expect(dataset.trees).toHaveLength(100);
    expect(dataset.counts.trees).toBe(100);
    const ids = new Set(dataset.trees.map((t) => t.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.trees.map((t) => t.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all required flagship ancient and giant trees', () => {
    for (const id of REQUIRED_FLAGSHIPS) {
      expect(treesMap.has(id), `Missing required tree: ${id}`).toBe(true);
    }
  });

  it('covers 7 regions, 10 species groups, 6 record types, 4 statuses, and 30+ countries with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.species_groups).toHaveLength(10);
    expect(dataset.record_types).toHaveLength(6);
    expect(dataset.statuses).toHaveLength(4);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(30);

    const usedCountries = new Set(dataset.trees.map((t) => t.country_id));
    expect(usedCountries.size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and rankings', () => {
    for (const t of dataset.trees) {
      expect(countriesMap.has(t.country_id), `${t.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(t.region_id), `${t.id} invalid region_id`).toBe(true);
      expect(speciesGroupsMap.has(t.species_group_id), `${t.id} invalid species_group_id`).toBe(true);
      expect(recordTypesMap.has(t.record_type_id), `${t.id} invalid record_type_id`).toBe(true);
      expect(statusesMap.has(t.status_id), `${t.id} invalid status_id`).toBe(true);

      expect(t.height_m).toBeGreaterThan(0);
      if (t.trunk_diameter_m !== null) expect(t.trunk_diameter_m).toBeGreaterThan(0);
      if (t.volume_m3 !== null) expect(t.volume_m3).toBeGreaterThan(0);
      expect(t.estimated_age_years).toBeGreaterThan(0);
      expect(t.germination_year).toBeLessThanOrEqual(2026);
      expect(t.lat).toBeGreaterThanOrEqual(-90);
      expect(t.lat).toBeLessThanOrEqual(90);
      expect(t.lon).toBeGreaterThanOrEqual(-180);
      expect(t.lon).toBeLessThanOrEqual(180);
      expect(t.height_rank).toBeGreaterThanOrEqual(1);
      expect(t.height_rank).toBeLessThanOrEqual(100);
      expect(t.age_rank).toBeGreaterThanOrEqual(1);
      expect(t.age_rank).toBeLessThanOrEqual(100);
      expect(t.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 8 curated Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.trees);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslink targets', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThanOrEqual(25);
    for (const t of dataset.trees) {
      for (const link of t.crosslinks) {
        expect(['landmark', 'mountain', 'volcano']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }
  });

  it('formats measurements, years, and coordinates cleanly', () => {
    expect(formatHeight(115.92)).toContain('115.92 m');
    expect(formatHeight(115.92)).toContain('380.3 ft');
    expect(formatDiameter(11.62)).toContain('11.62 m');
    expect(formatDiameter(null)).toBe('Unmeasured');
    expect(formatVolume(1487)).toContain('1,487 m³');
    expect(formatVolume(null)).toBe('Unmeasured');
    expect(formatAge(4858)).toBe('~4,858 yrs');
    expect(formatYear(-2832)).toBe('2,832 BCE');
    expect(formatYear(1326)).toBe('1,326 CE');
    expect(formatCoords(41.2049, -124.0156)).toBe('41.205° N, 124.016° W');
    expect(formatCoords(-43.0956, 146.7278)).toBe('43.096° S, 146.728° E');
  });
});
