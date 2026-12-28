import { useState } from 'react';
import {
  formatAge,
  formatHeight,
  formatYear,
  getTreeEndYear,
  REFERENCE_YEAR,
  WORLD_MILESTONES,
} from '../data/db';
import type { Tree } from '../types';

interface Props {
  tree: Tree;
  showHeightScale?: boolean;
}

const W = 820;
const PAD_L = 44;
const PAD_R = 32;
const PLOT_W = W - PAD_L - PAD_R;

export function LivingTimeline({ tree, showHeightScale = true }: Props) {
  const defaultDeep = tree.germination_year < -3500;
  const [scaleMode, setScaleMode] = useState<'single' | 'deep'>(defaultDeep ? 'deep' : 'single');

  const minYear = scaleMode === 'deep' ? -45000 : -3500;
  const maxYear = REFERENCE_YEAR;
  const span = maxYear - minYear;
  const xForYear = (yr: number) => PAD_L + Math.max(0, Math.min(1, (yr - minYear) / span)) * PLOT_W;

  const endYear = getTreeEndYear(tree);
  const startClamped = Math.max(minYear, tree.germination_year);
  const xStart = xForYear(startClamped);
  const xEnd = xForYear(endYear);
  const barW = Math.max(4, xEnd - xStart);
  const isTruncatedLeft = tree.germination_year < minYear;

  const axisTicks =
    scaleMode === 'deep'
      ? [-45000, -35000, -25000, -15000, -5000, 0, 2026]
      : [-3500, -2500, -1500, -500, 500, 1500, 2026];

  const milestonesWithLane = WORLD_MILESTONES.map((m, idx) => {
    let lane = 0;
    if (scaleMode === 'single') {
      if (m.year === -2500) lane = 1; // separate from Giza (-2560)
      else if (m.year === -438) lane = 1; // separate from Rome (-753)
      else if (m.year === 1440) lane = 1; // separate from Magna Carta (1215)
      else if (m.year === 1760) lane = 2;
      else if (m.year === 1969) lane = 0;
    } else {
      lane = idx % 3;
    }
    return { ...m, lane };
  });

  const maxRefHeight = Math.max(tree.height_m, 93, 30) * 1.12;
  const scaleH = 190;
  const groundY = 224;
  const hPx = (m: number) => Math.max(8, (m / maxRefHeight) * scaleH);

  const witnessedMilestones = WORLD_MILESTONES.filter(
    (m) => m.year >= tree.germination_year && m.year <= endYear
  );

  return (
    <section className="timeline-card" aria-label={`Living Timeline and true-scale height for ${tree.common_name}`}>
      <div className="timeline-head">
        <div>
          <p className="eyebrow">Living Timeline &amp; Scale Context</p>
          <h2>
            {tree.common_name} Across Human History
          </h2>
          <p className="muted">
            {formatYear(tree.germination_year)} &rarr;{' '}
            {tree.status_id === 'fallen-dead' ? `${formatYear(endYear)} (documented loss)` : '2026 CE (living)'}
            {' '}&middot; {formatAge(tree.estimated_age_years)} &middot; Spanned{' '}
            <strong>{witnessedMilestones.length}</strong> of {WORLD_MILESTONES.length} milestone anchors
          </p>
        </div>

        <div className="mode-switcher" role="group" aria-label="Timeline scale zoom">
          <button
            type="button"
            className={`tab-btn ${scaleMode === 'single' ? 'active' : ''}`}
            onClick={() => setScaleMode('single')}
          >
            Single-Tree (5,500 yr)
          </button>
          <button
            type="button"
            className={`tab-btn ${scaleMode === 'deep' ? 'active' : ''}`}
            onClick={() => setScaleMode('deep')}
          >
            Deep Time (Clonal)
          </button>
        </div>
      </div>

      <div className="timeline-svg-wrap">
        <svg
          viewBox={`0 0 ${W} 215`}
          className="timeline-svg"
          role="img"
          aria-label={`Timeline bar showing ${tree.common_name} from ${formatYear(tree.germination_year)} to ${formatYear(endYear)} against world history milestones`}
        >
          {/* Axis grid */}
          {axisTicks.map((t) => {
            const tx = xForYear(t);
            return (
              <g key={t}>
                <line x1={tx} y1={34} x2={tx} y2={156} stroke="rgba(157,178,163,0.14)" strokeDasharray="3 4" />
                <text x={tx} y={176} textAnchor={t === minYear ? 'start' : t === maxYear ? 'end' : 'middle'} className="tl-axis">
                  {t === 0 ? '1 CE' : t < 0 ? `${Math.abs(t / 1000).toFixed(t % 1000 === 0 ? 0 : 1)}k BCE` : `${t} CE`}
                </text>
              </g>
            );
          })}

          {/* Baseline track */}
          <rect x={PAD_L} y={114} width={PLOT_W} height={24} rx={12} fill="rgba(22,38,28,0.9)" stroke="rgba(157,178,163,0.2)" />

          {/* Tree lifespan bar */}
          <rect
            x={xStart}
            y={114}
            width={barW}
            height={24}
            rx={12}
            fill={tree.is_clonal ? '#b46a42' : tree.status_id === 'fallen-dead' ? '#8c5338' : '#22c55e'}
            stroke={tree.is_clonal ? '#d48458' : tree.status_id === 'fallen-dead' ? '#b46a42' : '#4ade80'}
            strokeWidth={1.5}
          />

          {isTruncatedLeft && (
            <text x={PAD_L + 10} y={130} className="tl-trunc">
              &larr; {formatYear(tree.germination_year)}
            </text>
          )}

          {/* Active tree label */}
          <text x={Math.min(W - PAD_R - 4, Math.max(PAD_L + 8, xStart))} y={103} className="tl-bar-label">
            {tree.common_name} ({formatYear(tree.germination_year)} &ndash;{' '}
            {tree.status_id === 'fallen-dead' ? formatYear(endYear) : '2026 CE'})
          </text>

          {/* World history milestone ticks & staggered labels */}
          {milestonesWithLane.map((m) => {
            const mx = xForYear(m.year);
            const active = m.year >= tree.germination_year && m.year <= endYear;
            const labelY = 24 + m.lane * 20;
            const anchor = mx > W - 120 ? 'end' : mx < 110 ? 'start' : 'middle';
            return (
              <g key={m.label}>
                <line
                  x1={mx}
                  y1={labelY + 5}
                  x2={mx}
                  y2={146}
                  stroke={active ? '#4ade80' : 'rgba(157,178,163,0.28)'}
                  strokeWidth={active ? 1.5 : 1}
                  strokeDasharray={active ? undefined : '2 3'}
                />
                <circle
                  cx={mx}
                  cy={126}
                  r={active ? 4 : 2.8}
                  fill={active ? '#eef5f0' : '#4b6352'}
                  stroke={active ? '#08100b' : 'none'}
                  strokeWidth={1.2}
                />
                <text x={mx} y={labelY} textAnchor={anchor} className={active ? 'tl-milestone active' : 'tl-milestone'}>
                  {scaleMode === 'deep' ? (m.year === -2560 ? 'Giza–Rome' : m.year === 1969 ? 'Modern' : '') : `${m.short} (${m.year < 0 ? `${Math.abs(m.year)} BCE` : m.year})`}
                </text>
              </g>
            );
          })}

          <text x={PAD_L} y={200} className="tl-note">
            {scaleMode === 'deep'
              ? 'Deep Time scale spans 47,000+ years to capture Ice Age clonal organisms like King’s Lomatia, Jurupa Oak, Pando, and Old Tjikko.'
              : isTruncatedLeft
                ? `Notice: ${tree.common_name} germinated well before 3,500 BCE. Toggle "Deep Time (Clonal)" above to view its full root age.`
                : 'Lit dots mark world history milestones that occurred while this specimen was alive.'}
          </text>
        </svg>
      </div>

      {showHeightScale && (
        <div className="scale-box">
          <div className="scale-head">
            <h3>True-Scale Height Comparison</h3>
            <p className="muted">
              {tree.common_name} ({formatHeight(tree.height_m)}) alongside the Statue of Liberty (93 m) and a 10-story building (30 m).
            </p>
          </div>
          <svg
            viewBox="0 0 640 258"
            className="scale-svg"
            role="img"
            aria-label={`Height scale comparing ${tree.common_name} at ${tree.height_m} meters against a 10-story building at 30 meters and the Statue of Liberty at 93 meters`}
          >
            {/* Reference grid lines */}
            {[0, 30, 60, 93, 120].filter((v) => v <= maxRefHeight + 5).map((val) => {
              const y = groundY - hPx(val);
              return (
                <g key={val}>
                  <line x1={54} y1={y} x2={610} y2={y} stroke="rgba(157,178,163,0.16)" strokeDasharray={val === 0 ? undefined : '4 4'} />
                  <text x={46} y={y + 4} textAnchor="end" className="tl-axis">
                    {val} m
                  </text>
                </g>
              );
            })}
            <line x1={54} y1={groundY} x2={610} y2={groundY} stroke="rgba(157,178,163,0.45)" strokeWidth={1.5} />

            {/* 10-story building (30 m) */}
            {(() => {
              const bh = hPx(30);
              return (
                <g>
                  <rect x={122} y={groundY - bh} width={54} height={bh} rx={3} fill="#16261c" stroke="#9db2a3" strokeWidth={1.2} />
                  {Array.from({ length: 5 }).map((_, r) => (
                    <rect key={r} x={132} y={groundY - bh + 6 + r * (bh / 5.5)} width={12} height={Math.max(2, bh / 12)} fill="#4b6352" />
                  ))}
                  {Array.from({ length: 5 }).map((_, r) => (
                    <rect key={r} x={154} y={groundY - bh + 6 + r * (bh / 5.5)} width={12} height={Math.max(2, bh / 12)} fill="#4b6352" />
                  ))}
                  <text x={149} y={groundY - bh - 7} textAnchor="middle" className="scale-val">30 m</text>
                  <text x={149} y={groundY + 18} textAnchor="middle" className="scale-lbl">10-Story Bldg</text>
                </g>
              );
            })()}

            {/* Statue of Liberty (93 m) */}
            {(() => {
              const lh = hPx(93);
              const baseH = lh * 0.49;
              const figTop = groundY - lh;
              return (
                <g>
                  {/* Pedestal */}
                  <rect x={294} y={groundY - baseH} width={38} height={baseH} rx={2} fill="#1c2a22" stroke="#9db2a3" strokeWidth={1.2} />
                  {/* Stylized silhouette */}
                  <path
                    d={`M303 ${groundY - baseH} L306 ${figTop + lh * 0.22} L313 ${figTop + lh * 0.14} L318 ${figTop + lh * 0.04} L321 ${figTop} L324 ${figTop + lh * 0.05} L319 ${figTop + lh * 0.2} L323 ${groundY - baseH} Z`}
                    fill="#6fa896"
                  />
                  <circle cx={321} cy={figTop + 2} r={2.5} fill="#d48458" />
                  <text x={313} y={figTop - 8} textAnchor="middle" className="scale-val">93 m</text>
                  <text x={313} y={groundY + 18} textAnchor="middle" className="scale-lbl">Statue of Liberty</text>
                </g>
              );
            })()}

            {/* Active Tree stylized silhouette */}
            {(() => {
              const th = hPx(tree.height_m);
              const tx = 496;
              const topY = groundY - th;
              const crownHalf = tree.species_group_id === 'baobab' || tree.species_group_id === 'oak-banyan-broadleaf' ? 38 : 26;
              const trunkW = tree.species_group_id === 'baobab' ? 22 : Math.max(8, Math.min(20, (tree.trunk_diameter_m ?? 3) * 1.6));
              return (
                <g>
                  <rect x={tx - trunkW / 2} y={groundY - th * 0.42} width={trunkW} height={th * 0.42} rx={2} fill="#b46a42" />
                  {tree.species_group_id === 'baobab' || tree.species_group_id === 'oak-banyan-broadleaf' ? (
                    <ellipse cx={tx} cy={topY + th * 0.3} rx={crownHalf} ry={Math.max(7, th * 0.3)} fill="#22c55e" stroke="#4ade80" strokeWidth={1.3} />
                  ) : (
                    <path
                      d={`M${tx} ${topY} L${tx - crownHalf * 0.85} ${topY + th * 0.72} H${tx + crownHalf * 0.85} Z`}
                      fill="#22c55e"
                      stroke="#4ade80"
                      strokeWidth={1.3}
                      strokeLinejoin="round"
                    />
                  )}
                  <text x={tx} y={topY - 8} textAnchor="middle" className="scale-val active">
                    {tree.height_m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m
                  </text>
                  <text x={tx} y={groundY + 18} textAnchor="middle" className="scale-lbl active">
                    {tree.common_name.slice(0, 26)}
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      )}
    </section>
  );
}
