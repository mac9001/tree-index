import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords, formatHeightShort } from '../data/db';
import type { Tree } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  trees: Tree[];
  focusTree?: Tree;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function TreeMap({
  trees,
  focusTree,
  height = 410,
  defaultZoom = Boolean(focusTree),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusTree);
  const canZoomCollection = !focusTree && trees.length > 0 && trees.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `ti-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusTree) {
      const spanLat = 16;
      const spanLon = 28;
      const s = Math.max(-80, focusTree.lat - spanLat);
      const n = Math.min(82, focusTree.lat + spanLat);
      const w = Math.max(-178, focusTree.lon - spanLon);
      const e = Math.min(178, focusTree.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && trees.length > 0 && canZoomCollection) {
      const lats = trees.map((t) => t.lat);
      const lons = trees.map((t) => t.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusTree, trees, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusTree
    ? `https://www.openstreetmap.org/?mlat=${focusTree.lat}&mlon=${focusTree.lon}#map=12/${focusTree.lat}/${focusTree.lon}`
    : '';

  const focusXY = focusTree ? project(focusTree.lon, focusTree.lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusTree
              ? `Centered on ${focusTree.common_name} with regional peers`
              : `${trees.length} specimen${trees.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusTree
              ? `Natural Earth location map centered on ${focusTree.common_name} in ${focusTree.country_name}`
              : `Natural Earth world map showing ${trees.length} ancient and giant trees`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {trees
                .filter((t) => t.id !== focusTree?.id)
                .map((t) => {
                  const xy = project(t.lon, t.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const pinClass = t.is_clonal
                    ? 'map-pin-clonal'
                    : t.status_id === 'fallen-dead'
                      ? 'map-pin-fallen'
                      : 'map-pin-living';
                  return (
                    <Link key={t.id} to={`/trees/${t.id}/`}>
                      <circle className={pinClass} cx={xy[0]} cy={xy[1]} r={t.record_type_id === 'tallest' ? 5.2 : 4.4}>
                        <title>{`${t.common_name} (${t.country_name}) — ${formatHeightShort(t.height_m)}, ~${t.estimated_age_years.toLocaleString('en-US')} yrs`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {focusTree && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={18} />
                <circle className="map-pin-ring" r={11} />
                <path className="map-pin-active" d="M0,-8 L6,2 H2.5 V7 H-2.5 V2 H-6 Z">
                  <title>{`${focusTree.common_name} — ${formatCoords(focusTree.lat, focusTree.lon)}`}</title>
                </path>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusTree && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusTree.common_name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusTree.location_name}, {focusTree.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusTree.lat, focusTree.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusTree.region_name}</span>
              <span> &middot; {focusTree.unesco_or_protected}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
