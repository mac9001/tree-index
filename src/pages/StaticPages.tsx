import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Ancient &amp; Giant Trees Index</h1>
        <p>
          Ancient &amp; Giant Trees Index is an open-data botanical reference atlas profiling{' '}
          <strong>{dataset.counts.trees} documented record-breaking trees and clonal colonies</strong> across{' '}
          <strong>{dataset.counts.countries} countries</strong> and seven world regions. Part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network, it approaches forest superlatives with
          consistent measurement definitions and honest distinction between individual trunks and clonal organisms.
        </p>

        <h2>Normalized Dataset Architecture</h2>
        <p>
          Every specimen originates inside normalized relational CSV tables under <code>db/seed/</code>, compiled via
          Node&rsquo;s built-in <code>node:sqlite</code> engine into <code>db/trees.sqlite</code> with strict foreign-key
          and numeric <code>CHECK</code> constraints. Records separate verified heights (meters and feet), trunk DBH
          or historic base diameters (where measured), single-stem cubic-meter wood volumes (null rather than invented
          when unmeasured), estimated ages, germination years, clonal flags, protection status, and species notes.
        </p>

        <h2>Separating Height, Volume, Girth, and Clonal Age</h2>
        <p>
          Public lists often mix incompatible records. Tree Index explicitly separates non-clonal single-stem age
          (exemplified by Methuselah and Alerce Milenario) from clonal root longevity (King’s Lomatia, Jurupa Oak,
          Pando, Mount Read Huon Pine, and Old Tjikko), and flags historically important fallen specimens (Prometheus,
          The Senator, El Grande, Sunland Baobab, Glencoe Baobab, and Panke Baobab) so readers always know what still
          stands today.
        </p>

        <h2>Interactive Visualization &amp; Sources</h2>
        <p>
          Global and regional maps render client-side from Natural Earth 110m vector boundaries via{' '}
          <code>d3-geo</code> and <code>topojson-client</code>, linking to OpenStreetMap for closer topographic
          context. Our Living Timeline plots germination spans alongside eight historical milestones with both
          Single-Tree (5,500 yr) and Deep Time (Clonal) zoom modes, paired with a true-scale height SVG beside the
          Statue of Liberty (93 m) and a 10-story building (30 m). Measurements synthesize published LiDAR surveys,
          climbing-tape campaigns, dendrochronology papers, national park registries, UNESCO inscriptions, and Wikipedia.
        </p>
        <h2>Stewardship, Updates &amp; Open Access</h2>
        <p>
          Because record-breaking trees remain dynamic living systems threatened by severe wildfire, extreme drought,
          invasive pathogens, lightning, and visitor soil compaction, Tree Index treats its dataset as a living catalog.
          Each entry documents protection status—from strictly restricted national park drainage basins to village
          churchyards and historic fallen benchmarks—alongside curated geographic cross-links to companion atlases for
          landmarks, mountains, and volcanoes across the network.
        </p>
        <p>
          Spotted an updated LiDAR height, revised radiocarbon age, or new fallen-tree status? Please reach out via our{' '}
          <Link to="/contact/">Contact page</Link> or return to the <Link to="/trees/">complete directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Nominations</p>
        <h1>Contact Ancient &amp; Giant Trees Index</h1>
        <p>
          We welcome updated height measurements, published trunk-volume revisions, dendrochronology citations,
          conservation status updates, broken link notices, and nominations for notable ancient or giant trees from
          underrepresented forest regions worldwide.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            Network Hub: <a href="https://mainindex.fun">mainindex.fun</a>
          </li>
        </ul>
        <h2>What Helps Verify Updates Quickly</h2>
        <p>
          Because every dossier builds automatically from our normalized CSV seeds in <code>db/seed/</code>, the fastest
          way to verify a change is to include the tree URL slug (for example <code>/trees/hyperion/</code>), the exact
          field needing review (height, diameter, volume, age estimate, coordinates, or conservation status), and a
          public reference such as a university forestry report, national park page, UNESCO listing, or peer-reviewed
          dendrochronology publication.
        </p>
        <h2>Nominations &amp; Documentation Standards</h2>
        <p>
          To keep the atlas accurate and globally balanced, nominated specimens should carry independent scientific,
          governmental, or heritage documentation—such as verified height or trunk diameter measurements, published
          radiocarbon or historical dating, clear species identification, and confirmed protection status. Folklore
          estimates lacking modern botanical review are clearly labeled when discussed inside historical notes.
        </p>
        <h2>Editorial Scope &amp; Privacy Notice</h2>
        <p>
          Note that for conservation reasons, Tree Index intentionally avoids publishing exact trail GPS pins for
          restricted-access giants such as Hyperion or Methuselah, using approximate basin coordinates consistent with
          public agency advisories. Never trespass off designated boardwalks to reach fragile old-growth root zones.
        </p>
        <h2>Network Inquiries &amp; Open Data Maintenance</h2>
        <p>
          Tree Index is maintained in batches alongside companion reference atlases inside the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. If you spot a broken cross-link to Landmark Index,
          Mountain Index, or Volcano Index, or would like to propose a newly verified LiDAR height survey from an
          underrepresented continent, mention the exact specimen slug in your message subject so our editors can verify
          the source record and update the normalized CSV seed tables cleanly.
        </p>
        <p>
          Reader emails are read strictly to verify botanical corrections and respond to your inquiry; we never sell,
          share, or add addresses to marketing lists. Please review our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/terms/">Terms of Use</Link> for full details, or explore the <Link to="/lists/">Top 10 Lists</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Ancient &amp; Giant Trees Index is a static informational reference website operated inside the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not provide user accounts, comment forms,
          shopping carts, or interactive personal-data uploads anywhere on the site.
        </p>
        <h2>Hosting &amp; Delivery Infrastructure</h2>
        <p>
          Static HTML, stylesheets, vector maps, and JavaScript bundles are served through Cloudflare Workers static
          assets. Like standard web infrastructure, Cloudflare may process transient network metadata—such as IP
          addresses, requested paths, browser user agents, and timestamps—strictly to deliver content reliably, defend
          against abusive traffic, and preserve service availability.
        </p>
        <h2>Analytics &amp; Advertising Integrations</h2>
        <p>
          When enabled via build-time environment variables on a production domain, this site may load Google Tag
          Manager, Google Analytics 4, or Google AdSense. Those third-party services may read cookies or browser
          identifiers to measure aggregate traffic and deliver relevant ads in accordance with Google’s privacy
          policies. You can adjust cookie preferences in your browser or Google account controls at any time.
        </p>
        <h2>External Reference Links &amp; Voluntary Email</h2>
        <p>
          Tree dossiers link outward to Wikipedia, OpenStreetMap, and companion sites across the mainindex.fun network.
          Visiting external domains subjects you to their independent privacy policies and cookie disclosures. Voluntary
          emails sent to our contact address are retained solely to review botanical corrections, verify published
          measurements, and respond directly to your message without adding you to any newsletter or marketing list.
        </p>
        <h2>Regional Rights &amp; Data Controls</h2>
        <p>
          Because Tree Index runs as a static reference site with no account system, login cookies, or stored visitor
          profiles, we do not retain behavioral dossiers or sell personal information. Readers in jurisdictions with
          privacy statutes—including the European Economic Area, the United Kingdom, and California—may block or clear
          optional third-party analytics and advertising cookies straight from their browser privacy controls, or write
          to request deletion of any voluntary email correspondence previously sent to us.
        </p>
        <h2>Children’s Privacy &amp; Policy Updates</h2>
        <p>
          We do not knowingly collect personal information from children or build visitor profiles. Material updates to
          this policy will appear alongside an updated date at the top of this page whenever hosting, analytics, or
          advertising configurations change. Direct any privacy questions to our <Link to="/contact/">Contact page</Link>{' '}
          or return to the <Link to="/">Atlas</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Ancient &amp; Giant Trees Index. By browsing or referencing this website, you agree to use its
          contents solely for lawful educational, botanical, historical, travel-research, and informational purposes.
        </p>
        <h2>Informational Estimates &amp; Measurement Caveats</h2>
        <p>
          Tree heights, diameters, single-stem wood volumes, age estimates, germination years, and coordinates compile
          publicly documented forestry surveys, historical chronicles, and conservation publications. Because living
          trees grow, lose upper leaders in storms, burn, or collapse—and because ancient hollow trees often yield age
          ranges rather than exact ring counts—all figures should be treated as informed scientific reference estimates.
        </p>
        <h2>Visitor Safety &amp; Conservation Rules</h2>
        <p>
          Tree Index does not publish official park opening hours, permit systems, fire closures, or live trail
          conditions. Always check national park, forest service, churchyard, or local heritage authority notices prior
          to travel, stay strictly on marked boardwalks, and respect restricted-access closures protecting fragile
          ancient root systems and fire-damaged trunks.
        </p>
        <h2>Intellectual Property &amp; Reuse</h2>
        <p>
          The website source code is licensed under the MIT License (Copyright © 2026 Maciej / mac9001). Natural Earth
          vector map boundaries are in the public domain, and botanical facts reflect published public knowledge. You
          may link freely to any route, quote brief excerpts with attribution, or study the project code. Abusive
          automated scraping that degrades hosting performance is prohibited.
        </p>
        <h2>Conservation Coordinates &amp; Accuracy</h2>
        <p>
          Approximate geographic coordinates displayed on Tree Index maps are intended purely for regional and
          educational orientation, never for off-trail navigation. For endangered or fragile groves where land managers
          withhold exact GPS positions, we publish generalized valley or park coordinates aligned with public
          conservation policy to help prevent soil compaction, root erosion, and wildfire risk.
        </p>
        <h2>Updates, Third-Party Links &amp; Disclaimer</h2>
        <p>
          We may update these terms, dataset records, height surveys, and age estimates periodically as new forestry
          research, LiDAR re-measurements, or conservation changes are published. External links to Wikipedia,
          OpenStreetMap, and sibling indexes are provided purely for reader convenience; we do not control external site
          availability or editorial content.
        </p>
        <p>
          This reference site is provided “as is” without warranties of any kind, whether express or implied, including
          completeness, fitness for field navigation, or academic certification. Questions or corrections may be sent
          via our <Link to="/contact/">Contact page</Link>. Review our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/about/">About page</Link> for additional background.
        </p>
      </article>
    </div>
  );
}
