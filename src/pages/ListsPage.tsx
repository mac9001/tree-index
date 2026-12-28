import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { TreeCard } from '../components/TreeCard';
import {
  dataset,
  formatAge,
  formatDiameterShort,
  formatHeightShort,
  formatVolumeShort,
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Ancient &amp; Giant Tree Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings computed straight from Tree Index’s normalized SQLite database—from
            tallest living canopies and largest single-stem wood volumes to oldest individuals, widest trunks, African
            baobabs, sacred yews, clonal survivors, and California’s twin redwoods and sequoias.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.trees)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.common_name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>How Our Eight Rankings Separate Botanical Extremes</h2>
          <p>
            No single metric captures what makes a tree extraordinary. Sorting strictly by height places California
            coast redwoods alongside Tibet’s gorge cypress and Borneo’s yellow meranti. Sorting by trunk volume hands
            nearly the entire leaderboard to Sierra Nevada giant sequoias. Sorting by non-clonal age jumps across five
            continents—from California’s bristlecone pines and Chile’s Patagonian alerce to Iran’s desert cypress, Welsh
            churchyard yews, and Mediterranean fruiting olives.
          </p>
          <p>
            Explore any ranking card above for full specimen profiles, a sticky-header responsive metric table,
            regional pattern notes, and methodology FAQs—or open the <Link to="/compare/">Tree Comparer</Link> to line
            up any two contenders side by side.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.trees);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Tree Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="tree-grid">
        {items.map((t, idx) => (
          <TreeCard
            key={t.id}
            tree={t}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(t)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Tree', 'Species Group', 'Country', list.metricLabel, 'Height', 'Diameter', 'Volume', 'Est. Age']}
        rows={items.map((t) => ({
          key: t.id,
          header: <Link to={`/trees/${t.id}/`}>{t.common_name}</Link>,
          numericIndices: [3, 4, 5, 6, 7],
          cells: [
            t.species_group_name,
            <Link key="country" to={`/countries/${t.country_id}/`}>{t.country_name}</Link>,
            <span key="metric" className="mono green-text">{list.getMetric(t)}</span>,
            <span key="ht" className="mono">{formatHeightShort(t.height_m)}</span>,
            <span key="dia" className="mono">{formatDiameterShort(t.trunk_diameter_m)}</span>,
            <span key="vol" className="mono">{formatVolumeShort(t.volume_m3)}</span>,
            <span key="age" className="mono">{formatAge(t.estimated_age_years)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Botanical Pattern Analysis</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
