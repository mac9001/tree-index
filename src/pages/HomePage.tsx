import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { LivingTimeline } from '../components/LivingTimeline';
import { TreeCard } from '../components/TreeCard';
import { TreeMap } from '../components/TreeMap';
import {
  dataset,
  formatAge,
  formatDiameterShort,
  formatHeightShort,
  formatVolumeShort,
  getGlobalSummary,
  LIST_DEFS,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.trees.slice(0, 9);
  const summary = getGlobalSummary();
  const tallestFive = [...dataset.trees]
    .filter((t) => t.status_id !== 'fallen-dead')
    .sort((a, b) => b.height_m - a.height_m)
    .slice(0, 5);
  const oldestFive = [...dataset.trees]
    .filter((t) => !t.is_clonal)
    .sort((a, b) => b.estimated_age_years - a.estimated_age_years)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Botanical Records Atlas &middot; 100 Documented Specimens</p>
        <h1>Ancient &amp; Giant Trees Index</h1>
        <p className="hero-lead">
          Explore 100 factually documented tallest, widest, largest-volume, oldest, and most iconic trees and clonal
          colonies across {dataset.counts.countries} countries and seven world regions. Compare lifespans against human
          history, measure heights beside the Statue of Liberty, and trace global forest geography with Natural Earth maps.
        </p>
        <div className="hero-actions">
          <Link to="/trees/" className="btn-primary">
            Browse All 100 Trees
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Trees
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Trees &amp; Clones</dt>
            <dd>{dataset.counts.trees}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>Tallest Living</dt>
            <dd>{formatHeightShort(summary.tallest.height_m)}</dd>
          </div>
          <div>
            <dt>Largest Volume</dt>
            <dd>{formatVolumeShort(summary.largest.volume_m3)}</dd>
          </div>
          <div>
            <dt>Oldest Individual</dt>
            <dd>{formatAge(summary.oldestIndividual.estimated_age_years)}</dd>
          </div>
          <div>
            <dt>Oldest Clone</dt>
            <dd>{formatAge(summary.oldestClonal.estimated_age_years)}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Ancient &amp; Giant Trees</h2>
          </div>
          <p className="muted">
            Green pins mark living specimens, cedar pins mark clonal organisms, and muted russet marks fallen historic records.
          </p>
        </div>
        <TreeMap trees={dataset.trees} height={440} defaultZoom={false} />
      </section>

      <LivingTimeline tree={summary.oldestIndividual} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Record Holders</p>
            <h2>Global Botanical Superlatives</h2>
          </div>
          <Link to="/trees/">View full directory &rarr;</Link>
        </div>
        <div className="tree-grid">
          {featured.map((t) => (
            <TreeCard key={t.id} tree={t} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Vertical Ceiling</p>
          <h2>Tallest Living Trees</h2>
          <ol className="rank-list">
            {tallestFive.map((t) => (
              <li key={t.id}>
                <Link to={`/trees/${t.id}/`}>{t.common_name}</Link>
                <span className="mono green-text">{formatHeightShort(t.height_m)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/tallest-living-trees/">Open full Top 10 Tallest list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Deep Lifespans</p>
          <h2>Oldest Individual Trees</h2>
          <ol className="rank-list">
            {oldestFive.map((t) => (
              <li key={t.id}>
                <Link to={`/trees/${t.id}/`}>{t.common_name}</Link>
                <span className="mono cedar-text">{formatAge(t.estimated_age_years)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/oldest-individual-trees/">Open full Top 10 Oldest list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Ancient &amp; Giant Tree Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.trees.filter((t) => t.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} specimens</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Lineage</p>
        <h2>Ten Species Groups</h2>
        <div className="taxonomy-grid">
          {dataset.species_groups.map((g) => {
            const count = dataset.trees.filter((t) => t.species_group_id === g.id).length;
            return (
              <Link key={g.id} to={`/species-groups/${g.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} specimens</span>
                <h3>{g.name}</h3>
                <p className="muted">{g.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Superlatives</p>
          <h2>Browse By Record Type</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.record_types.map((rt) => {
              const count = dataset.trees.filter((t) => t.record_type_id === rt.id).length;
              return (
                <Link key={rt.id} to={`/record-types/${rt.id}/`} className="pill-tag link-pill">
                  {rt.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Conservation</p>
          <h2>Browse By Status</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.statuses.map((st) => {
              const count = dataset.trees.filter((t) => t.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">How Botanical Records Work</p>
        <h2>Height, Volume, Girth, and Deep-Time Longevity Are Distinct Records</h2>
        <p>
          Earth’s greatest living organisms never crown one single champion across every dimension. Pushing water above
          100 meters demands coastal fog interception and wind-sheltered valleys—turning Hyperion (115.92 m) into the
          tallest living tree. Maximizing trunk volume favors broad Sierra Nevada fire-adapted giants like General
          Sherman (1,487 m³). Holding the widest trunk diameter celebrates fluted Mexican cypresses like Árbol del Tule
          ({formatDiameterShort(summary.widest.trunk_diameter_m)} widest living) and swollen African baobabs.
        </p>
        <p>
          Longevity splits further between single-trunk organisms—Methuselah’s nearly 4,860 rings in California’s arid
          White Mountains and Gran Abuelo’s millennia inside Chile’s Valdivian rainforest—and ancient clonal root
          networks like Tasmania’s King’s Lomatia (~43,600 years), California’s Jurupa Oak (~13,000 years), and Utah’s
          Pando (~12,000 years). Every record in Tree Index originates from normalized SQLite tables enforcing strict
          foreign keys, numeric bounds, and deterministic global rankings.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
