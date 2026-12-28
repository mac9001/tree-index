import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { TreeComparer } from '../components/TreeComparer';
import {
  dataset,
  formatAge,
  formatDiameterShort,
  formatHeightShort,
  formatVolumeShort,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const benchmarks = [
    'hyperion',
    'general-sherman',
    'methuselah',
    'arbol-del-tule',
    'centurion',
    'kings-lomatia',
  ]
    .map((id) => dataset.trees.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Botanical Benchmark Tool</p>
        <h1>Compare Ancient &amp; Giant Trees</h1>
        <p className="hero-lead">
          Compare any two of the 100 documented trees or clonal colonies side by side—height, trunk diameter, wood
          volume, estimated age, overlapping lifespans, and true-scale silhouettes against the Statue of Liberty (93 m)
          and a 10-story building (30 m).
        </p>
      </header>

      <TreeComparer />

      <section className="section-block">
        <h2>World-Record Archetype Benchmarks</h2>
        <ResponsiveTable
          caption="Six benchmark record holders representing distinct botanical extremes"
          headers={['Tree', 'Species Group', 'Record Type', 'Height', 'Diameter', 'Volume', 'Est. Age']}
          rows={benchmarks.map((t) => ({
            key: t.id,
            header: <Link to={`/trees/${t.id}/`}>{t.common_name}</Link>,
            numericIndices: [3, 4, 5, 6],
            cells: [
              t.species_group_name,
              t.record_type_name,
              <span key="ht" className="mono">{formatHeightShort(t.height_m)}</span>,
              <span key="dia" className="mono">{formatDiameterShort(t.trunk_diameter_m)}</span>,
              <span key="vol" className="mono">{formatVolumeShort(t.volume_m3)}</span>,
              <span key="age" className="mono">{formatAge(t.estimated_age_years)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Why Botanical Superlatives Trade Off Against Each Other</h2>
        <p>
          Comparing Hyperion (115.92 m tall, ~700 years) beside Methuselah (11.6 m tall, ~4,858 years) exposes one of
          plant biology’s clearest trade-offs: fast vertical hydraulics thrive in mild fog-drenched coastal valleys,
          whereas multi-millennial cellular persistence rewards tiny gnarled growth inside frigid, dry mountain scree.
          Meanwhile, General Sherman prioritizes dense, rot-proof bole volume over spire height, and King’s Lomatia
          abandons single-trunk longevity altogether in favor of perpetual rhizome regeneration across 43,600 years.
        </p>
        <p>
          Use the preset buttons above or pick any two entries across continents—for instance pitting Tasmania’s
          flowering eucalypt Centurion against California’s coast redwood Hyperion, or pairing Mexico’s stout Árbol del
          Tule against South Africa’s Sagole Baobab.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
