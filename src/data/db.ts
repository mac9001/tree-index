import rawData from './trees.json';
import type {
  Country,
  CrosslinkSite,
  ListDef,
  RecordType,
  Region,
  SpeciesGroup,
  Status,
  Tree,
  TreesDataset,
} from '../types';

export const REFERENCE_YEAR = 2026;
export const dataset = rawData as TreesDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const speciesGroupsMap = new Map<string, SpeciesGroup>(dataset.species_groups.map((g) => [g.id, g]));
export const recordTypesMap = new Map<string, RecordType>(dataset.record_types.map((t) => [t.id, t]));
export const statusesMap = new Map<string, Status>(dataset.statuses.map((s) => [s.id, s]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const treesMap = new Map<string, Tree>(dataset.trees.map((t) => [t.id, t]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const MOUNTAIN_SITE_URL = (
  import.meta.env.VITE_MOUNTAIN_SITE_URL ?? 'https://mountainindex.mainindex.fun'
).replace(/\/$/, '');

export const VOLCANO_SITE_URL = (
  import.meta.env.VITE_VOLCANO_SITE_URL ?? 'https://volcanoindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'volcano') return `${VOLCANO_SITE_URL}/volcanoes/${slug}/`;
  return `${MOUNTAIN_SITE_URL}/ranges/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'volcano') return 'Volcano Index';
  return 'Mountain Index';
}

export function formatHeight(meters: number): string {
  const feet = meters * 3.28084;
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${feet.toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

export function formatHeightShort(meters: number): string {
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 2 })} m`;
}

export function formatDiameter(meters: number | null): string {
  if (meters === null) return 'Unmeasured';
  const feet = meters * 3.28084;
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${feet.toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

export function formatDiameterShort(meters: number | null): string {
  if (meters === null) return '—';
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 2 })} m`;
}

export function formatVolume(m3: number | null): string {
  if (m3 === null) return 'Unmeasured';
  const cuFt = Math.round(m3 * 35.3147);
  return `${m3.toLocaleString('en-US', { maximumFractionDigits: 1 })} m³ (${cuFt.toLocaleString('en-US')} ft³)`;
}

export function formatVolumeShort(m3: number | null): string {
  if (m3 === null) return '—';
  return `${m3.toLocaleString('en-US', { maximumFractionDigits: 1 })} m³`;
}

export function formatAge(years: number): string {
  return `~${years.toLocaleString('en-US')} yrs`;
}

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year).toLocaleString('en-US')} BCE`;
  return `${year.toLocaleString('en-US')} CE`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getTreeEndYear(tree: Tree): number {
  if (tree.status_id === 'fallen-dead') {
    return Math.min(REFERENCE_YEAR, tree.germination_year + tree.estimated_age_years);
  }
  return REFERENCE_YEAR;
}

export function getTreeStandings(tree: Tree) {
  const byRegion = dataset.trees
    .filter((t) => t.region_id === tree.region_id)
    .sort((a, b) => b.height_m - a.height_m || a.rank - b.rank);
  const byGroup = dataset.trees
    .filter((t) => t.species_group_id === tree.species_group_id)
    .sort((a, b) => b.height_m - a.height_m || a.rank - b.rank);
  const byCountry = dataset.trees
    .filter((t) => t.country_id === tree.country_id)
    .sort((a, b) => a.rank - b.rank);

  return {
    heightRank: tree.height_rank,
    volumeRank: tree.volume_rank,
    diameterRank: tree.diameter_rank,
    ageRank: tree.age_rank,
    regionRank: byRegion.findIndex((t) => t.id === tree.id) + 1,
    regionTotal: byRegion.length,
    groupRank: byGroup.findIndex((t) => t.id === tree.id) + 1,
    groupTotal: byGroup.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalSummary() {
  const tallest = [...dataset.trees]
    .filter((t) => t.status_id !== 'fallen-dead')
    .sort((a, b) => b.height_m - a.height_m)[0];
  const largest = [...dataset.trees]
    .filter((t) => t.volume_m3 !== null && !t.is_clonal)
    .sort((a, b) => (b.volume_m3 ?? 0) - (a.volume_m3 ?? 0))[0];
  const oldestIndividual = [...dataset.trees]
    .filter((t) => !t.is_clonal && t.status_id !== 'fallen-dead')
    .sort((a, b) => b.estimated_age_years - a.estimated_age_years)[0];
  const oldestClonal = [...dataset.trees]
    .filter((t) => t.is_clonal)
    .sort((a, b) => b.estimated_age_years - a.estimated_age_years)[0];
  const widest = [...dataset.trees]
    .filter((t) => t.trunk_diameter_m !== null && t.status_id !== 'fallen-dead')
    .sort((a, b) => (b.trunk_diameter_m ?? 0) - (a.trunk_diameter_m ?? 0))[0];

  return { tallest, largest, oldestIndividual, oldestClonal, widest };
}

export const WORLD_MILESTONES = [
  { year: -2560, label: 'Great Pyramid', short: 'Giza' },
  { year: -2500, label: 'Stonehenge', short: 'Stonehenge' },
  { year: -753, label: 'Founding of Rome', short: 'Rome' },
  { year: -438, label: 'Parthenon', short: 'Parthenon' },
  { year: 1215, label: 'Magna Carta', short: 'Magna Carta' },
  { year: 1440, label: 'Printing Press', short: 'Press' },
  { year: 1760, label: 'Industrial Revolution', short: 'Industry' },
  { year: 1969, label: 'Apollo 11', short: 'Apollo 11' },
];

export const LIST_DEFS: ListDef[] = [
  {
    id: 'tallest-living-trees',
    title: 'Tallest Living Trees on Earth',
    shortTitle: 'Tallest Living',
    eyebrow: 'Top 10 Vertical Stature',
    description:
      'The ten tallest documented living trees across the planet—anchored by fog-fed coast redwoods above 112 meters alongside Tibet’s towering cypress and Borneo’s yellow meranti.',
    metricLabel: 'Height',
    getMetric: (t) => formatHeightShort(t.height_m),
    filterSort: (trees) =>
      trees
        .filter((t) => t.status_id !== 'fallen-dead')
        .sort((a, b) => b.height_m - a.height_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'largest-volume',
    title: 'Largest Single-Stem Volume',
    shortTitle: 'Largest Volume',
    eyebrow: 'Top 10 Wood Biomass',
    description:
      'Monumental single-trunk giants ranked by measured or published cubic-meter trunk volume—dominated by California’s Sierra Nevada giant sequoias led by General Sherman.',
    metricLabel: 'Volume',
    getMetric: (t) => formatVolumeShort(t.volume_m3),
    filterSort: (trees) =>
      trees
        .filter((t) => t.volume_m3 !== null && !t.is_clonal)
        .sort((a, b) => (b.volume_m3 ?? 0) - (a.volume_m3 ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'oldest-individual-trees',
    title: 'Oldest Non-Clonal Individual Trees',
    shortTitle: 'Oldest Individuals',
    eyebrow: 'Top 10 Single Lifespans',
    description:
      'The planet’s longest-lived individual non-clonal trees, uniting Great Basin bristlecone pines, Chile’s Patagonian alerce, ancient Iranian cypress, Welsh yew, and Mediterranean olives.',
    metricLabel: 'Est. Age',
    getMetric: (t) => formatAge(t.estimated_age_years),
    filterSort: (trees) =>
      trees
        .filter((t) => !t.is_clonal)
        .sort((a, b) => b.estimated_age_years - a.estimated_age_years || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'widest-trunks',
    title: 'Widest Trunk Diameters',
    shortTitle: 'Widest Trunks',
    eyebrow: 'Top 10 Base Girth',
    description:
      'Earth’s stoutest measured trunks and fused historic root-bases—spanning Sicily’s Hundred Horse Chestnut, Mexico’s Árbol del Tule, southern African baobabs, and giant sequoias.',
    metricLabel: 'Diameter',
    getMetric: (t) => formatDiameterShort(t.trunk_diameter_m),
    filterSort: (trees) =>
      trees
        .filter((t) => t.trunk_diameter_m !== null && !t.is_clonal)
        .sort((a, b) => (b.trunk_diameter_m ?? 0) - (a.trunk_diameter_m ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'baobabs-and-tropical-giants',
    title: 'Legendary Baobabs & Tropical Giants',
    shortTitle: 'Baobabs & Tropics',
    eyebrow: 'Top 10 Low-Latitude Icons',
    description:
      'Swollen dryland baobabs of Africa, Madagascar, and Western Australia paired with sky-piercing dipterocarps, Amazonian hardwoods, kapoks, and dragon blood trees.',
    metricLabel: 'Height / Dia',
    getMetric: (t) => `${formatHeightShort(t.height_m)} · ${formatDiameterShort(t.trunk_diameter_m)}`,
    filterSort: (trees) =>
      trees
        .filter((t) => t.species_group_id === 'baobab' || t.species_group_id === 'tropical-giant')
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'yews-and-sacred-trees',
    title: 'Ancient Yews & Sacred Trees',
    shortTitle: 'Yews & Sacred',
    eyebrow: 'Top 10 Cultural Guardians',
    description:
      'Churchyard yews, fruiting Mediterranean olives, monastic figs, and temple cedars honored across millennia of human religion, folklore, and royal history.',
    metricLabel: 'Est. Age',
    getMetric: (t) => formatAge(t.estimated_age_years),
    filterSort: (trees) =>
      trees
        .filter((t) => t.species_group_id === 'yew' || t.record_type_id === 'iconic-cultural')
        .sort((a, b) => b.estimated_age_years - a.estimated_age_years || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'oldest-clonal-colonies',
    title: 'Oldest Clonal Colonies & Multi-Stem Survivors',
    shortTitle: 'Clonal Colonies',
    eyebrow: 'Top 10 Deep-Time Survivors',
    description:
      'Seven true clonal and prop-root organisms—headed by King’s Lomatia, Jurupa Oak, Pando, Mount Read Huon Pine, and Old Tjikko—alongside the oldest regenerating multi-fragment ancients.',
    metricLabel: 'Est. Age',
    getMetric: (t) => formatAge(t.estimated_age_years),
    filterSort: (trees) => {
      const clonal = trees
        .filter((t) => t.is_clonal)
        .sort((a, b) => b.estimated_age_years - a.estimated_age_years);
      const multiStemSupplement = trees
        .filter((t) => !t.is_clonal && (t.species_group_id === 'yew' || t.species_group_id === 'cypress-cedar-olive') && t.status_id !== 'fallen-dead')
        .sort((a, b) => b.estimated_age_years - a.estimated_age_years);
      return [...clonal, ...multiStemSupplement].slice(0, 10);
    },
  },
  {
    id: 'california-redwoods-and-sequoias',
    title: 'California Redwoods & Giant Sequoias',
    shortTitle: 'Redwoods & Sequoias',
    eyebrow: 'Top 10 Pacific Titans',
    description:
      'California’s twin conifer wonders side by side: soaring coastal Sequoia sempervirens led by Hyperion and massive Sierra Sequoiadendron giganteum headed by General Sherman.',
    metricLabel: 'Height / Vol',
    getMetric: (t) => `${formatHeightShort(t.height_m)} · ${formatVolumeShort(t.volume_m3)}`,
    filterSort: (trees) =>
      trees
        .filter((t) => t.species_group_id === 'coast-redwood' || t.species_group_id === 'giant-sequoia')
        .sort((a, b) => (b.volume_m3 ?? 0) - (a.volume_m3 ?? 0) || b.height_m - a.height_m)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
