import { Link } from 'react-router-dom';
import { formatAge, formatDiameterShort, formatHeightShort, formatVolumeShort } from '../data/db';
import { getTreeMedia } from '../lib/media';
import type { Tree } from '../types';

interface Props {
  tree: Tree;
  showMetricBadge?: string;
}

export function TreeCard({ tree, showMetricBadge }: Props) {
  const media = getTreeMedia(tree.id);
  const statusClass = `status-pill status-${tree.status_id}`;

  return (
    <Link to={`/trees/${tree.id}/`} className="tree-card">
      <div className="card-top">
        <span className={`rank-badge ${tree.is_clonal ? 'rank-cedar' : ''}`}>
          {showMetricBadge ?? `#${tree.rank}`}
        </span>
        <span className={statusClass}>{tree.status_name}</span>
      </div>

      {media && (
        <div className="card-media-slot">
          <img src={media.image640} alt={`${tree.common_name} (${tree.scientific_name})`} loading="lazy" />
        </div>
      )}

      <div className="card-body">
        <h3 className="card-title">{tree.common_name}</h3>
        <p className="card-scientific">{tree.scientific_name}</p>
        <p className="card-location">
          {tree.location_name}, {tree.country_name}
        </p>
        <p className="card-subtitle">
          {tree.species_group_name} &middot; {tree.record_type_name}
        </p>
      </div>

      <dl className="card-metrics">
        <div>
          <dt>Height</dt>
          <dd>{formatHeightShort(tree.height_m)}</dd>
        </div>
        <div>
          <dt>Est. Age</dt>
          <dd>{formatAge(tree.estimated_age_years)}</dd>
        </div>
        <div>
          <dt>{tree.volume_m3 !== null ? 'Volume' : 'Diameter'}</dt>
          <dd>
            {tree.volume_m3 !== null
              ? formatVolumeShort(tree.volume_m3)
              : formatDiameterShort(tree.trunk_diameter_m)}
          </dd>
        </div>
      </dl>
    </Link>
  );
}
