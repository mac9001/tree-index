import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { LivingTimeline } from '../components/LivingTimeline';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { TreeGlyph } from '../components/TreeGlyph';
import { TreeMap } from '../components/TreeMap';
import {
  dataset,
  formatAge,
  formatCoords,
  formatDiameter,
  formatDiameterShort,
  formatHeight,
  formatHeightShort,
  formatVolume,
  formatVolumeShort,
  formatYear,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getTreeStandings,
  treesMap,
} from '../data/db';
import { buildTreeEditorial, buildTreeFaqs } from '../data/prose';
import { getTreeMedia } from '../lib/media';

export function TreeDetailPage() {
  const { id } = useParams();
  const tree = id ? treesMap.get(id) : undefined;

  if (!tree) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Specimen Not Found</h1>
          <p className="muted">We could not locate a tree matching “{id}” in Tree Index.</p>
          <Link to="/trees/" className="btn-primary">
            Return to All Trees
          </Link>
        </div>
      </div>
    );
  }

  const standings = getTreeStandings(tree);
  const editorial = buildTreeEditorial(tree);
  const faqs = buildTreeFaqs(tree);
  const media = getTreeMedia(tree.id);

  const regionalPeers = dataset.trees.filter((t) => t.region_id === tree.region_id);
  const groupPeers = dataset.trees
    .filter((t) => t.species_group_id === tree.species_group_id && t.id !== tree.id)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Tree Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${tree.region_id}/`}>{tree.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${tree.country_id}/`}>{tree.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{tree.common_name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{tree.rank}</span>
          {media ? (
            <img
              src={media.image}
              alt={`${tree.common_name} (${tree.scientific_name})`}
              className="detail-hero-photo"
            />
          ) : (
            <TreeGlyph speciesGroupId={tree.species_group_id} size={76} />
          )}
          <span className={`status-pill status-${tree.status_id}`}>{tree.status_name}</span>
          {tree.is_clonal && <span className="pill-tag cedar-pill">Clonal Organism</span>}
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {tree.location_name}, {tree.country_name}
          </p>
          <h1>{tree.common_name}</h1>
          <p className="detail-scientific">{tree.scientific_name}</p>
          <div className="detail-pills">
            <Link to={`/species-groups/${tree.species_group_id}/`} className="pill-tag link-pill">
              {tree.species_group_name}
            </Link>
            <Link to={`/record-types/${tree.record_type_id}/`} className="pill-tag link-pill">
              {tree.record_type_name}
            </Link>
            <Link to={`/statuses/${tree.status_id}/`} className="pill-tag link-pill">
              {tree.status_name}
            </Link>
            <Link to={`/regions/${tree.region_id}/`} className="pill-tag link-pill">
              {tree.region_name}
            </Link>
          </div>
          <p className="detail-lead">{tree.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Height</dt>
              <dd className="mono">{formatHeight(tree.height_m)}</dd>
            </div>
            <div>
              <dt>Trunk Diameter</dt>
              <dd className="mono">{formatDiameter(tree.trunk_diameter_m)}</dd>
            </div>
            <div>
              <dt>Wood Volume</dt>
              <dd className="mono">{formatVolume(tree.volume_m3)}</dd>
            </div>
            <div>
              <dt>Estimated Age</dt>
              <dd className="mono">
                {formatAge(tree.estimated_age_years)} ({formatYear(tree.germination_year)})
              </dd>
            </div>
            <div>
              <dt>Protection</dt>
              <dd>{tree.unesco_or_protected}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(tree.lat, tree.lon)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${tree.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings">
        <Link to="/lists/tallest-living-trees/" className="standing-tile">
          <span>Height Rank</span>
          <strong>#{standings.heightRank}</strong>
          <small>of {dataset.counts.trees} specimens</small>
        </Link>
        <Link to="/lists/largest-volume/" className="standing-tile">
          <span>Volume Rank</span>
          <strong>{standings.volumeRank ? `#${standings.volumeRank}` : '—'}</strong>
          <small>
            {standings.volumeRank ? `of ${dataset.counts.measured_volume} measured` : 'Unmeasured volume'}
          </small>
        </Link>
        <Link to="/lists/widest-trunks/" className="standing-tile">
          <span>Diameter Rank</span>
          <strong>{standings.diameterRank ? `#${standings.diameterRank}` : '—'}</strong>
          <small>
            {standings.diameterRank ? `of ${dataset.counts.measured_diameter} measured` : 'Unmeasured DBH'}
          </small>
        </Link>
        <Link to="/lists/oldest-individual-trees/" className="standing-tile">
          <span>Age Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>{tree.is_clonal ? 'includes clonal age' : 'oldest to youngest'}</small>
        </Link>
        <Link to={`/regions/${tree.region_id}/`} className="standing-tile">
          <span>Regional Height</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{tree.region_name}</small>
        </Link>
        <Link to={`/species-groups/${tree.species_group_id}/`} className="standing-tile">
          <span>Group Height</span>
          <strong>
            #{standings.groupRank}/{standings.groupTotal}
          </strong>
          <small>{tree.species_group_name}</small>
        </Link>
      </section>

      <LivingTimeline tree={tree} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Position</p>
            <h2>Location &amp; Regional Peers</h2>
          </div>
          <Link to="/compare/">Compare with another tree &rarr;</Link>
        </div>
        <TreeMap trees={regionalPeers} focusTree={tree} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Botanical &amp; Historical Dossier</p>
        <h2>Ecology, Scale &amp; Cultural Significance</h2>
        <p>{tree.ecology_note}</p>
        <p>{tree.history_note}</p>
        <p>{editorial.rankingAnalysis}</p>
        <p>{editorial.scaleComparison}</p>
        <p>{editorial.historicalContext}</p>

        <h3>{editorial.labels.group} Biology &amp; Longevity</h3>
        <p>{editorial.groupGuide.overview}</p>
        <p>{editorial.groupGuide.biology}</p>
        <p>{editorial.groupGuide.longevity}</p>

        <h3>Record Classification: {editorial.labels.recordType}</h3>
        <p>{editorial.recordGuide}</p>

        <h3>Conservation Context: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>

        <h3>Regional Environment: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.climate}</p>
        <p>{editorial.regionGuide.conservation}</p>
      </article>

      {groupPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Related Specimens</p>
              <h2>Other {tree.species_group_name} Entries</h2>
            </div>
            <Link to={`/species-groups/${tree.species_group_id}/`}>View all in group &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${tree.species_group_name} specimens`}
            headers={['Tree', 'Country', 'Height', 'Diameter', 'Volume', 'Est. Age', 'Status']}
            rows={groupPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/trees/${p.id}/`}>{p.common_name}</Link>,
              numericIndices: [2, 3, 4, 5],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="ht" className="mono">{formatHeightShort(p.height_m)}</span>,
                <span key="dia" className="mono">{formatDiameterShort(p.trunk_diameter_m)}</span>,
                <span key="vol" className="mono">{formatVolumeShort(p.volume_m3)}</span>,
                <span key="age" className="mono">{formatAge(p.estimated_age_years)}</span>,
                p.status_name,
              ],
            }))}
          />
        </section>
      )}

      {tree.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Geography Across mainindex.fun</h2>
          <div className="cross-grid">
            {tree.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${tree.common_name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
