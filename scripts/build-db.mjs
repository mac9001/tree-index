// Builds db/trees.sqlite (foreign keys + CHECK constraints enforced) and src/data/trees.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/trees.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE species_groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE record_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE trees (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  common_name TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  species_group_id TEXT NOT NULL REFERENCES species_groups(id),
  record_type_id TEXT NOT NULL REFERENCES record_types(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  location_name TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  height_m REAL NOT NULL CHECK (height_m > 0),
  trunk_diameter_m REAL CHECK (trunk_diameter_m IS NULL OR trunk_diameter_m > 0),
  volume_m3 REAL CHECK (volume_m3 IS NULL OR volume_m3 > 0),
  estimated_age_years INTEGER NOT NULL CHECK (estimated_age_years > 0),
  germination_year INTEGER NOT NULL CHECK (germination_year <= 2026),
  is_clonal INTEGER NOT NULL CHECK (is_clonal IN (0, 1)),
  unesco_or_protected TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  ecology_note TEXT NOT NULL,
  history_note TEXT NOT NULL
);
CREATE TABLE tree_crosslinks (
  tree_id TEXT NOT NULL REFERENCES trees(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('landmark', 'mountain', 'volcano')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (tree_id, target_site, target_slug)
);
`);

const tables = [
  'regions',
  'species_groups',
  'record_types',
  'statuses',
  'countries',
  'trees',
  'tree_crosslinks',
];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const species_groups = all('SELECT * FROM species_groups ORDER BY sort_order');
const record_types = all('SELECT * FROM record_types ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const groupById = new Map(species_groups.map((g) => [g.id, g]));
const recordTypeById = new Map(record_types.map((t) => [t.id, t]));
const statusById = new Map(statuses.map((s) => [s.id, s]));
const treeRows = all('SELECT * FROM trees ORDER BY rank');
const crossRows = all('SELECT * FROM tree_crosslinks ORDER BY tree_id, target_site, target_name');

const normalizedRows = treeRows.map((t) => ({
  ...t,
  is_clonal: Boolean(t.is_clonal),
}));

// Compute rankings across height, volume, diameter, and age (nulls sorted last)
const byHeight = [...normalizedRows].sort((a, b) => b.height_m - a.height_m || a.rank - b.rank);
const heightRank = new Map(byHeight.map((t, i) => [t.id, i + 1]));

const byVolumeMeasured = normalizedRows
  .filter((t) => t.volume_m3 !== null)
  .sort((a, b) => (b.volume_m3 ?? 0) - (a.volume_m3 ?? 0) || a.rank - b.rank);
const volumeRank = new Map(byVolumeMeasured.map((t, i) => [t.id, i + 1]));

const byDiameterMeasured = normalizedRows
  .filter((t) => t.trunk_diameter_m !== null)
  .sort((a, b) => (b.trunk_diameter_m ?? 0) - (a.trunk_diameter_m ?? 0) || a.rank - b.rank);
const diameterRank = new Map(byDiameterMeasured.map((t, i) => [t.id, i + 1]));

const byAge = [...normalizedRows].sort((a, b) => b.estimated_age_years - a.estimated_age_years || a.rank - b.rank);
const ageRank = new Map(byAge.map((t, i) => [t.id, i + 1]));

const trees = normalizedRows.map((t) => {
  const country = countryById.get(t.country_id);
  const regionId = country?.region_id ?? 'north-america';
  const region = regionById.get(regionId);
  const speciesGroup = groupById.get(t.species_group_id);
  const recordType = recordTypeById.get(t.record_type_id);
  const status = statusById.get(t.status_id);
  const crosslinks = crossRows
    .filter((x) => x.tree_id === t.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...t,
    country_name: country?.name ?? t.country_id,
    country_iso2: country?.iso2 ?? t.country_id.toUpperCase(),
    region_id: regionId,
    region_name: region?.name ?? regionId,
    species_group_name: speciesGroup?.name ?? t.species_group_id,
    record_type_name: recordType?.name ?? t.record_type_id,
    status_name: status?.name ?? t.status_id,
    height_rank: heightRank.get(t.id),
    volume_rank: volumeRank.get(t.id) ?? null,
    diameter_rank: diameterRank.get(t.id) ?? null,
    age_rank: ageRank.get(t.id),
    crosslinks,
  };
});

// Verify every lookup table has >= 1 row used
const usedCountries = new Set(trees.map((t) => t.country_id));
const unusedCountries = countries.filter((c) => !usedCountries.has(c.id)).map((c) => c.id);
if (unusedCountries.length > 0) {
  throw new Error(`Unused countries in countries.csv: ${unusedCountries.join(', ')}`);
}
const usedGroups = new Set(trees.map((t) => t.species_group_id));
const unusedGroups = species_groups.filter((g) => !usedGroups.has(g.id)).map((g) => g.id);
if (unusedGroups.length > 0) {
  throw new Error(`Unused species_groups: ${unusedGroups.join(', ')}`);
}
const usedRecords = new Set(trees.map((t) => t.record_type_id));
const unusedRecords = record_types.filter((r) => !usedRecords.has(r.id)).map((r) => r.id);
if (unusedRecords.length > 0) {
  throw new Error(`Unused record_types: ${unusedRecords.join(', ')}`);
}
const usedStatuses = new Set(trees.map((t) => t.status_id));
const unusedStatuses = statuses.filter((s) => !usedStatuses.has(s.id)).map((s) => s.id);
if (unusedStatuses.length > 0) {
  throw new Error(`Unused statuses: ${unusedStatuses.join(', ')}`);
}
if (trees.length !== 100) {
  throw new Error(`Expected exactly 100 trees, found ${trees.length}`);
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    trees: trees.length,
    regions: regions.length,
    species_groups: species_groups.length,
    record_types: record_types.length,
    statuses: statuses.length,
    countries: countries.length,
    clonal: trees.filter((t) => t.is_clonal).length,
    measured_volume: byVolumeMeasured.length,
    measured_diameter: byDiameterMeasured.length,
    crosslinks: crossRows.length,
  },
  regions,
  species_groups,
  record_types,
  statuses,
  countries,
  trees,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/trees.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/trees.sqlite and src/data/trees.json: ${trees.length} trees across ${countries.length} countries, ${regions.length} regions, ${species_groups.length} species groups, ${record_types.length} record types, ${statuses.length} statuses, ${crossRows.length} crosslinks.`
);
