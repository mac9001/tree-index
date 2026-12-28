import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { TreeCard } from '../components/TreeCard';
import { TreeMap } from '../components/TreeMap';
import {
  countriesMap,
  dataset,
  formatAge,
  formatDiameterShort,
  formatHeightShort,
  formatVolumeShort,
  recordTypesMap,
  regionsMap,
  speciesGroupsMap,
  statusesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'species-group' | 'record-type' | 'status' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.trees;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Forest Atlas';
    description = r.description;
    items = dataset.trees.filter((t) => t.region_id === r.id);
    peers = dataset.regions.filter((x) => x.id !== r.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/regions/${x.id}/`,
    }));
  } else if (kind === 'species-group') {
    const g = id ? speciesGroupsMap.get(id) : undefined;
    if (!g) return <NotFound label="species group" id={id} />;
    title = g.name;
    eyebrow = 'Species Group';
    description = g.description;
    items = dataset.trees.filter((t) => t.species_group_id === g.id);
    peers = dataset.species_groups.filter((x) => x.id !== g.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/species-groups/${x.id}/`,
    }));
  } else if (kind === 'record-type') {
    const rt = id ? recordTypesMap.get(id) : undefined;
    if (!rt) return <NotFound label="record type" id={id} />;
    title = rt.name;
    eyebrow = 'Record Classification';
    description = rt.description;
    items = dataset.trees.filter((t) => t.record_type_id === rt.id);
    peers = dataset.record_types.filter((x) => x.id !== rt.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/record-types/${x.id}/`,
    }));
  } else if (kind === 'status') {
    const st = id ? statusesMap.get(id) : undefined;
    if (!st) return <NotFound label="conservation status" id={id} />;
    title = st.name;
    eyebrow = 'Conservation Status';
    description = st.description;
    items = dataset.trees.filter((t) => t.status_id === st.id);
    peers = dataset.statuses.filter((x) => x.id !== st.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/statuses/${x.id}/`,
    }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Documented ancient, tallest, widest, largest-volume, and culturally iconic trees located in ${c.name} with coordinates, Living Timelines, and species ecology notes.`;
    items = dataset.trees.filter((x) => x.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({
        id: x.id,
        name: x.name,
        href: `/countries/${x.id}/`,
      }));
  }

  const sortedItems = [...items].sort((a, b) => a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapTrees =
    kind === 'country' && parentRegion
      ? dataset.trees.filter((t) => t.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Tree Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/trees/">Trees</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} — Ancient &amp; Giant Trees</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Specimens</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Max Height</dt>
            <dd>{formatHeightShort(stats.maxHeight)}</dd>
          </div>
          <div>
            <dt>Oldest Entry</dt>
            <dd>{formatAge(stats.maxAge)}</dd>
          </div>
          <div>
            <dt>Max Volume</dt>
            <dd>{stats.maxVolume ? formatVolumeShort(stats.maxVolume) : '—'}</dd>
          </div>
          <div>
            <dt>Clonal Entries</dt>
            <dd>{stats.clonalCount}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <TreeMap
          trees={mapTrees}
          focusTree={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="tree-grid">
        {sortedItems.map((t) => (
          <TreeCard key={t.id} tree={t} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} ancient and giant trees`}
        headers={['Tree', 'Species Group', 'Country', 'Height', 'Diameter', 'Volume', 'Est. Age', 'Status']}
        rows={sortedItems.map((t) => ({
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

      <article className="editorial-card">
        <h2>Ecological &amp; Historical Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Tree Index.</p>
        <Link to="/trees/" className="btn-primary">
          Browse All Trees
        </Link>
      </div>
    </div>
  );
}
