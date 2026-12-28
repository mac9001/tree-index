import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { TreeCard } from '../components/TreeCard';
import {
  dataset,
  formatAge,
  formatDiameterShort,
  formatHeightShort,
  formatVolumeShort,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'height' | 'volume' | 'diameter' | 'age' | 'name';

export function TreesPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [groupId, setGroupId] = useState('all');
  const [recordId, setRecordId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [clonalOnly, setClonalOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.trees.filter((t) => {
      if (regionId !== 'all' && t.region_id !== regionId) return false;
      if (groupId !== 'all' && t.species_group_id !== groupId) return false;
      if (recordId !== 'all' && t.record_type_id !== recordId) return false;
      if (statusId !== 'all' && t.status_id !== statusId) return false;
      if (clonalOnly && !t.is_clonal) return false;
      if (q) {
        const hay = `${t.common_name} ${t.scientific_name} ${t.country_name} ${t.location_name} ${t.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'height') return b.height_m - a.height_m || a.rank - b.rank;
      if (sortBy === 'volume') return (b.volume_m3 ?? -1) - (a.volume_m3 ?? -1) || a.rank - b.rank;
      if (sortBy === 'diameter') return (b.trunk_diameter_m ?? -1) - (a.trunk_diameter_m ?? -1) || a.rank - b.rank;
      if (sortBy === 'age') return b.estimated_age_years - a.estimated_age_years || a.rank - b.rank;
      if (sortBy === 'name') return a.common_name.localeCompare(b.common_name);
      return a.rank - b.rank;
    });
  }, [query, regionId, groupId, recordId, statusId, clonalOnly, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.trees} Specimens</p>
        <h1>All Ancient &amp; Giant Trees</h1>
        <p className="hero-lead">
          Filter all 100 documented coast redwoods, giant sequoias, mountain ash eucalypts, tropical giants,
          bristlecone pines, churchyard yews, baobabs, sacred olives, oaks, banyans, and clonal colonies by region,
          species group, record type, or conservation status.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter ancient and giant trees">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search trees
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search common name, Latin name, country, or park..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="height">Sort: Tallest Height</option>
            <option value="volume">Sort: Largest Volume</option>
            <option value="diameter">Sort: Widest Trunk</option>
            <option value="age">Sort: Oldest Age</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by species group"
            className="select-input"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
          >
            <option value="all">All Species Groups (10)</option>
            {dataset.species_groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by record type"
            className="select-input"
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
          >
            <option value="all">All Record Types (6)</option>
            {dataset.record_types.map((rt) => (
              <option key={rt.id} value={rt.id}>
                {rt.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="select-input"
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
          >
            <option value="all">All Statuses (4)</option>
            {dataset.statuses.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          <label className="checkbox-label" htmlFor={`${uid}-clonal`}>
            <input
              id={`${uid}-clonal`}
              type="checkbox"
              checked={clonalOnly}
              onChange={(e) => setClonalOnly(e.target.checked)}
            />
            <span>Clonal only ({dataset.counts.clonal})</span>
          </label>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.trees} documented trees and colonies.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="tree-grid" aria-label="Filtered trees grid">
          {filtered.map((t) => (
            <TreeCard key={t.id} tree={t} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} ancient and giant trees`}
          headers={['Tree', 'Species Group', 'Country', 'Height', 'Diameter', 'Volume', 'Est. Age', 'Status']}
          rows={filtered.map((t) => ({
            key: t.id,
            header: <Link to={`/trees/${t.id}/`}>{t.common_name}</Link>,
            numericIndices: [3, 4, 5, 6],
            cells: [
              t.species_group_name,
              <Link key="country" to={`/countries/${t.country_id}/`}>{t.country_name}</Link>,
              <span key="ht" className="mono">{formatHeightShort(t.height_m)}</span>,
              <span key="dia" className="mono">{formatDiameterShort(t.trunk_diameter_m)}</span>,
              <span key="vol" className="mono">{formatVolumeShort(t.volume_m3)}</span>,
              <span key="age" className="mono">{formatAge(t.estimated_age_years)}</span>,
              t.status_name,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Botanical Taxonomy &amp; Records</h2>
        <p>
          Every specimen above is linked to normalized taxonomy tables compiled directly into SQLite. Toggle the clonal
          filter to isolate genetic root organisms like King’s Lomatia, Jurupa Oak, Pando, Mount Read Huon Pine, Old
          Tjikko, and India’s aerial-rooted banyans. Sort by volume to watch Sierra Nevada giant sequoias pull ahead of
          slender coast redwoods, or sort by age to trace Earth’s continuous botanical memory across Ice Age transitions.
        </p>
        <p>
          To inspect overlapping lifespans or compare true-scale silhouettes directly, launch the{' '}
          <Link to="/compare/">Tree Comparer</Link>. For curated thematic deep dives, open any of our eight{' '}
          <Link to="/lists/">Top 10 Lists</Link>.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
