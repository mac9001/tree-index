export type CrosslinkSite = 'landmark' | 'mountain' | 'volcano';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface SpeciesGroup {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface RecordType {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Status {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface TreeCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Tree {
  rank: number;
  id: string;
  common_name: string;
  scientific_name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  species_group_id: string;
  species_group_name: string;
  record_type_id: string;
  record_type_name: string;
  status_id: string;
  status_name: string;
  location_name: string;
  lat: number;
  lon: number;
  height_m: number;
  trunk_diameter_m: number | null;
  volume_m3: number | null;
  estimated_age_years: number;
  germination_year: number;
  is_clonal: boolean;
  unesco_or_protected: string;
  wikipedia_slug: string;
  summary: string;
  ecology_note: string;
  history_note: string;
  height_rank: number;
  volume_rank: number | null;
  diameter_rank: number | null;
  age_rank: number;
  crosslinks: TreeCrosslink[];
}

export interface TreesDataset {
  generatedAt: string;
  counts: {
    trees: number;
    regions: number;
    species_groups: number;
    record_types: number;
    statuses: number;
    countries: number;
    clonal: number;
    measured_volume: number;
    measured_diameter: number;
    crosslinks: number;
  };
  regions: Region[];
  species_groups: SpeciesGroup[];
  record_types: RecordType[];
  statuses: Status[];
  countries: Country[];
  trees: Tree[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (tree: Tree) => string;
  filterSort: (trees: Tree[]) => Tree[];
}
