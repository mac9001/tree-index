interface Props {
  speciesGroupId: string;
  size?: number;
}

/**
 * Clean vector botanical silhouette emblem shown when VITE_MEDIA_URL is unset
 * (graceful fallback prior to Cloudflare R2 media provisioning).
 */
export function TreeGlyph({ speciesGroupId, size = 64 }: Props) {
  if (speciesGroupId === 'baobab') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#101b14" stroke="#b46a42" strokeWidth="1.6" strokeOpacity="0.6" />
        <path d="M23 53C24 43 22 33 25 27H39C42 33 40 43 41 53H23Z" fill="#b46a42" />
        <path
          d="M27 27C23 22 17 20 13 21M32 27V15M37 27C41 22 47 20 51 21M29 22L22 16M35 22L42 16"
          stroke="#b46a42"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <ellipse cx="32" cy="18" rx="19" ry="7" fill="#22c55e" fillOpacity="0.32" />
        <ellipse cx="22" cy="20" rx="8" ry="4.5" fill="#4ade80" fillOpacity="0.55" />
        <ellipse cx="42" cy="20" rx="8" ry="4.5" fill="#22c55e" fillOpacity="0.65" />
        <ellipse cx="32" cy="16" rx="10" ry="5" fill="#4ade80" fillOpacity="0.6" />
      </svg>
    );
  }

  if (speciesGroupId === 'clonal-colony') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#101b14" stroke="#4ade80" strokeWidth="1.6" strokeOpacity="0.55" />
        <path d="M12 48H52" stroke="#b46a42" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 53C22 50 42 50 46 53M24 53C28 49 36 49 40 53" stroke="#b46a42" strokeWidth="1.6" strokeOpacity="0.7" fill="none" />
        <path d="M20 48V30M32 48V24M44 48V32" stroke="#d48458" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="20" cy="25" r="7.5" fill="#22c55e" fillOpacity="0.82" />
        <circle cx="44" cy="27" r="7.5" fill="#22c55e" fillOpacity="0.72" />
        <circle cx="32" cy="20" r="10" fill="#4ade80" fillOpacity="0.85" />
      </svg>
    );
  }

  if (speciesGroupId === 'oak-banyan-broadleaf' || speciesGroupId === 'tropical-giant') {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#101b14" stroke="#22c55e" strokeWidth="1.6" strokeOpacity="0.55" />
        <path d="M28.5 53L29.5 34H34.5L35.5 53H28.5Z" fill="#b46a42" />
        <path d="M23 53L29 45M41 53L35 45" stroke="#b46a42" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22" cy="30" r="9.5" fill="#22c55e" fillOpacity="0.72" />
        <circle cx="42" cy="30" r="9.5" fill="#22c55e" fillOpacity="0.78" />
        <circle cx="32" cy="22" r="12" fill="#4ade80" fillOpacity="0.85" />
        <ellipse cx="32" cy="31" rx="16" ry="7" fill="#16a34a" fillOpacity="0.55" />
      </svg>
    );
  }

  // Default conifer silhouette (Coast Redwood, Giant Sequoia, Bristlecone, Yew, Cypress, Mountain Ash)
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#101b14" stroke="#22c55e" strokeWidth="1.6" strokeOpacity="0.55" />
      <path d="M28 53C28.8 46 29.2 39 29.2 31H34.8C34.8 39 35.2 46 36 53H28Z" fill="#b46a42" />
      <path d="M24 53L29 46.5M40 53L35 46.5" stroke="#b46a42" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 9L20.5 25H26.5L17.5 36.5H25.5L18.5 45H45.5L38.5 36.5H46.5L37.5 25H43.5L32 9Z" fill="#22c55e" />
      <path d="M32 13L25 24H29.5L23 34.5H32V13Z" fill="#4ade80" fillOpacity="0.45" />
    </svg>
  );
}
