import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  formatAge,
  formatDiameter,
  formatHeight,
  formatVolume,
  formatYear,
  getTreeEndYear,
  REFERENCE_YEAR,
  treesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function TreeComparer({
  initialLeftId = 'hyperion',
  initialRightId = 'general-sherman',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(treesMap.has(initialLeftId) ? initialLeftId : dataset.trees[0].id);
  const [rightId, setRightId] = useState(treesMap.has(initialRightId) ? initialRightId : dataset.trees[1].id);

  const left = treesMap.get(leftId) ?? dataset.trees[0];
  const right = treesMap.get(rightId) ?? dataset.trees[1];

  const sorted = [...dataset.trees].sort((a, b) => a.common_name.localeCompare(b.common_name));

  const presets = [
    ['hyperion', 'general-sherman', 'Hyperion vs. Sherman'],
    ['hyperion', 'centurion', 'Hyperion vs. Centurion'],
    ['methuselah', 'alerce-milenario', 'Methuselah vs. Alerce'],
    ['arbol-del-tule', 'sagole-baobab', 'Tule vs. Sagole'],
    ['kings-lomatia', 'pando', 'King’s Lomatia vs. Pando'],
  ];

  const maxH = Math.max(left.height_m, right.height_m, 93) * 1.1;
  const maxD = Math.max(left.trunk_diameter_m ?? 0, right.trunk_diameter_m ?? 0, 1);
  const maxV = Math.max(left.volume_m3 ?? 0, right.volume_m3 ?? 0, 1);
  const maxAge = Math.max(left.estimated_age_years, right.estimated_age_years, 1);

  const minYear = Math.min(left.germination_year, right.germination_year, -3000);
  const span = REFERENCE_YEAR - minYear;
  const xForYr = (yr: number) => 48 + Math.max(0, Math.min(1, (yr - minYear) / span)) * 548;

  const leftEnd = getTreeEndYear(left);
  const rightEnd = getTreeEndYear(right);

  const bars = [
    {
      key: 'height',
      label: 'Height',
      lLabel: formatHeight(left.height_m),
      rLabel: formatHeight(right.height_m),
      lVal: left.height_m,
      rVal: right.height_m,
      max: maxH / 1.1,
    },
    {
      key: 'diameter',
      label: 'Trunk Diameter',
      lLabel: formatDiameter(left.trunk_diameter_m),
      rLabel: formatDiameter(right.trunk_diameter_m),
      lVal: left.trunk_diameter_m ?? 0,
      rVal: right.trunk_diameter_m ?? 0,
      max: maxD,
    },
    {
      key: 'volume',
      label: 'Wood Volume',
      lLabel: formatVolume(left.volume_m3),
      rLabel: formatVolume(right.volume_m3),
      lVal: left.volume_m3 ?? 0,
      rVal: right.volume_m3 ?? 0,
      max: maxV,
    },
    {
      key: 'age',
      label: 'Estimated Age',
      lLabel: formatAge(left.estimated_age_years),
      rLabel: formatAge(right.estimated_age_years),
      lVal: left.estimated_age_years,
      rVal: right.estimated_age_years,
      max: maxAge,
    },
  ];

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Comparison</p>
          <h2>Tree Comparer</h2>
          <p className="muted">
            Pit any two documented trees or clonal colonies head-to-head across height, trunk diameter, wood volume, estimated age, and overlapping historical timelines.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Tree A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((t) => (
              <option key={t.id} value={t.id}>
                {t.common_name} ({t.country_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Tree B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((t) => (
              <option key={t.id} value={t.id}>
                {t.common_name} ({t.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.rank}</span>
            <span className={`status-pill status-${left.status_id}`}>{left.status_name}</span>
          </div>
          <h3>
            <Link to={`/trees/${left.id}/`}>{left.common_name}</Link>
          </h3>
          <p className="card-scientific">{left.scientific_name}</p>
          <p className="muted">
            {left.location_name}, {left.country_name}
          </p>
          <dl className="cmp-specs">
            <div><dt>Group</dt><dd>{left.species_group_name}</dd></div>
            <div><dt>Record</dt><dd>{left.record_type_name}</dd></div>
            <div><dt>Height</dt><dd className="mono">{formatHeight(left.height_m)}</dd></div>
            <div><dt>Diameter</dt><dd className="mono">{formatDiameter(left.trunk_diameter_m)}</dd></div>
            <div><dt>Volume</dt><dd className="mono">{formatVolume(left.volume_m3)}</dd></div>
            <div><dt>Est. Age</dt><dd className="mono">{formatAge(left.estimated_age_years)}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-cedar">#{right.rank}</span>
            <span className={`status-pill status-${right.status_id}`}>{right.status_name}</span>
          </div>
          <h3>
            <Link to={`/trees/${right.id}/`}>{right.common_name}</Link>
          </h3>
          <p className="card-scientific">{right.scientific_name}</p>
          <p className="muted">
            {right.location_name}, {right.country_name}
          </p>
          <dl className="cmp-specs">
            <div><dt>Group</dt><dd>{right.species_group_name}</dd></div>
            <div><dt>Record</dt><dd>{right.record_type_name}</dd></div>
            <div><dt>Height</dt><dd className="mono">{formatHeight(right.height_m)}</dd></div>
            <div><dt>Diameter</dt><dd className="mono">{formatDiameter(right.trunk_diameter_m)}</dd></div>
            <div><dt>Volume</dt><dd className="mono">{formatVolume(right.volume_m3)}</dd></div>
            <div><dt>Est. Age</dt><dd className="mono">{formatAge(right.estimated_age_years)}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Metric comparison bars">
        <h3>Proportional Metric Comparison</h3>
        {bars.map((b) => (
          <div key={b.key} className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono green-text">{b.lLabel}</span>
              <strong>{b.label}</strong>
              <span className="mono cedar-text">{b.rLabel}</span>
            </div>
            <div className="cmp-axis-bars">
              <progress className="metric-progress progress-green" max={b.max} value={b.lVal}>
                {left.common_name}: {b.lLabel}
              </progress>
              <progress className="metric-progress progress-cedar" max={b.max} value={b.rVal}>
                {right.common_name}: {b.rLabel}
              </progress>
            </div>
          </div>
        ))}
      </section>

      <section className="cmp-height-box" aria-label="Overlapping lifespans timeline">
        <h3>Overlapping Lifespans ({formatYear(minYear)} &ndash; 2026 CE)</h3>
        <svg viewBox="0 0 640 132" className="comparer-svg" role="img" aria-label={`Overlapping lifespan chart of ${left.common_name} and ${right.common_name}`}>
          <line x1={48} y1={102} x2={596} y2={102} stroke="rgba(157,178,163,0.3)" strokeWidth={1} />
          <text x={48} y={120} className="cmp-axis">{formatYear(minYear)}</text>
          <text x={596} y={120} textAnchor="end" className="cmp-axis">2026 CE</text>

          <rect x={48} y={24} width={548} height={22} rx={11} fill="rgba(22,38,28,0.8)" />
          <rect
            x={xForYr(left.germination_year)}
            y={24}
            width={Math.max(6, xForYr(leftEnd) - xForYr(left.germination_year))}
            height={22}
            rx={11}
            fill="#22c55e"
            stroke="#4ade80"
          />
          <text x={48} y={17} className="cmp-val">{left.common_name} ({formatYear(left.germination_year)} &ndash; {formatYear(leftEnd)})</text>

          <rect x={48} y={66} width={548} height={22} rx={11} fill="rgba(22,38,28,0.8)" />
          <rect
            x={xForYr(right.germination_year)}
            y={66}
            width={Math.max(6, xForYr(rightEnd) - xForYr(right.germination_year))}
            height={22}
            rx={11}
            fill="#b46a42"
            stroke="#d48458"
          />
          <text x={48} y={59} className="cmp-val">{right.common_name} ({formatYear(right.germination_year)} &ndash; {formatYear(rightEnd)})</text>
        </svg>
      </section>

      <section className="cmp-height-box" aria-label="True-scale height comparison">
        <h3>True-Scale Height vs. Statue of Liberty (93 m) &amp; 10-Story Building (30 m)</h3>
        <svg viewBox="0 0 640 226" className="comparer-svg" role="img" aria-label={`True-scale height comparison between ${left.common_name} (${left.height_m} m) and ${right.common_name} (${right.height_m} m)`}>
          {[0, 30, 93].map((ref) => {
            const ry = 188 - (ref / maxH) * 160;
            return (
              <g key={ref}>
                <line x1={56} y1={ry} x2={610} y2={ry} stroke="rgba(157,178,163,0.22)" strokeDasharray={ref === 0 ? undefined : '4 4'} />
                <text x={48} y={ry + 4} textAnchor="end" className="cmp-axis">{ref}m</text>
                {ref === 30 && <text x={606} y={ry - 4} textAnchor="end" className="cmp-label">10-Story Bldg</text>}
                {ref === 93 && <text x={606} y={ry - 4} textAnchor="end" className="cmp-label">Statue of Liberty</text>}
              </g>
            );
          })}

          {(() => {
            const lh = Math.max(8, (left.height_m / maxH) * 160);
            const rh = Math.max(8, (right.height_m / maxH) * 160);
            return (
              <>
                <rect x={148} y={188 - lh} width={116} height={lh} rx={5} fill="#22c55e" stroke="#4ade80" strokeWidth={1.5} />
                <text x={206} y={179 - lh} textAnchor="middle" className="cmp-val">{left.height_m} m</text>
                <text x={206} y={210} textAnchor="middle" className="cmp-label">{left.common_name.slice(0, 26)}</text>

                <rect x={378} y={188 - rh} width={116} height={rh} rx={5} fill="#b46a42" stroke="#d48458" strokeWidth={1.5} />
                <text x={436} y={179 - rh} textAnchor="middle" className="cmp-val">{right.height_m} m</text>
                <text x={436} y={210} textAnchor="middle" className="cmp-label">{right.common_name.slice(0, 26)}</text>
              </>
            );
          })()}
        </svg>
      </section>
    </div>
  );
}
