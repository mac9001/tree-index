import type { ListDef, Tree } from '../types';
import {
  dataset,
  formatAge,
  formatDiameter,
  formatHeight,
  formatVolume,
  formatYear,
  getTreeEndYear,
  recordTypesMap,
  regionsMap,
  speciesGroupsMap,
  statusesMap,
  WORLD_MILESTONES,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; climate: string; conservation: string }> = {
  'north-america': {
    overview:
      'North America holds an unmatched concentration of botanical superlatives: the planet’s tallest coast redwoods along Northern California’s marine fog belt, the largest-volume giant sequoias in the western Sierra Nevada, the oldest confirmed non-clonal bristlecone pines on arid subalpine peaks, and vast quaking aspen and oak clones spanning the continent.',
    climate:
      'Pacific atmospheric rivers, summer coastal fog banks, deep Sierra winter snowpack, and high-elevation dolomitic desert aridity create sharply contrasting physiological niches—enabling either rapid upward growth exceeding 115 meters or extraordinarily slow millimeter-thin annual rings resisting rot for nearly five millennia.',
    conservation:
      'National parks, state reserves, and conservation land trusts protect most living titans, though rising wildfire intensity, severe multi-year drought, ungulate browsing on aspen suckers, and heavy foot traffic compressing shallow root mats remain active stewardship priorities.',
  },
  'south-america': {
    overview:
      'South America connects cool misty Valdivian temperate rainforests in southern Chile—home to millennia-old Patagonian alerce conifers—with the immense emergent canopy of the Brazilian Amazon, where hardwood giants like angelim vermelho and kapok soar nearly 90 meters above humid river basins.',
    climate:
      'Cold maritime moisture sweeping off the South Pacific sustains mossy southern ravines nearly immune to wildfire, whereas equatorial Amazonian rainfall, warm year-round temperatures, and deep alluvial soils drive intense vertical competition for sunlight across layered forest canopies.',
    conservation:
      'Remote sustainable development reserves and national parks shield surviving old-growth giants, yet deforestation edges, rising regional temperatures, and visitor soil compaction around accessible monarchs like Alerce Milenario demand boardwalks and strict buffer enforcement.',
  },
  europe: {
    overview:
      'Europe’s ancient trees weave natural longevity tightly into human settlement history. Parish churchyards across Wales, Scotland, England, and Normandy protect hollow yews over a thousand years old; gnarled Mediterranean olives survive inside dry limestone terraces; monumental oaks anchor royal legends; and Sweden’s alpine tundra conceals a nearly 10,000-year-old spruce clone.',
    climate:
      'Mild oceanic Gulf Stream humidity supports slow evergreen regeneration in Britain and northern France, summer Mediterranean drought rewards drought-hardy olive root crowns, and cold Scandinavian subalpine winds prune clonal conifers into resilient creeping shrubs.',
    conservation:
      'Unlike wilderness giants in North America or Tasmania, many European ancients grow beside farms, churches, and villages—protected by cultural reverence, heritage tree registries, structural cabling, mulch barriers, and careful root-zone fencing.',
  },
  africa: {
    overview:
      'Africa’s record-breaking flora spans two iconic archetypes: swollen water-storing baobabs dominating dry savannas from South Africa and Namibia to Madagascar, and Africa’s tallest documented emergent mountain mahoganies towering inside volcanic gorges along Mount Kilimanjaro.',
    climate:
      'Extreme wet-dry seasonality across southern Africa and western Madagascar favors succulent fibrous trunks able to shrink during prolonged drought and swell rapidly after summer monsoons, while high montane cloud forests intercept Indian Ocean moisture year-round.',
    conservation:
      'Between 2005 and 2018 researchers documented the unexpected collapse of nine of Africa’s thirteen oldest dated baobabs—including Sunland, Glencoe, and Panke—pointing to accelerating climate stress and making protection of surviving giants like Sagole and Madagascar’s Avenue of the Baobabs urgent.',
  },
  'middle-east': {
    overview:
      'The Middle East and West Asia preserve living links to early agrarian and sacred civilizations: Iran’s desert cypress Sarv-e Abarkuh, Lebanon’s legendary snow-fed Cedars of God, multi-millennial fruiting olive groves across the Levant, and Yemen’s surreal umbrella-crowned dragon blood trees on Socotra.',
    climate:
      'Hot arid plains and rugged karst limestone uplands punish fast-growing softwoods while rewarding deep groundwater taproots, waxy fog-catching foliage, antifungal heartwood oils, and stone agricultural terraces built to harvest rare winter rains.',
    conservation:
      'Many trees survive through religious guardianship and local pride, yet conflict, grazing pressure, aquifer depletion, intense cyclonic storms on Socotra, and shifting precipitation patterns threaten natural regeneration across the region.',
  },
  asia: {
    overview:
      'Asia bridges extraordinary vertical and cultural scale: Tibet’s 102.3-meter cypress in the Yarlung Tsangpo gorge, Borneo’s 100.8-meter yellow meranti Menara, Yakushima’s fog-drenched cryptomerias, Taiwan’s monumental Formosan cypress memorials, Tang-dynasty temple ginkgos, India’s multi-hectare banyan forests, and Sri Lanka’s historically dated Jaya Sri Maha Bodhi.',
    climate:
      'Equatorial Borneo rainforests, monsoonal Himalayan river gorges, typhoon-swept subtropical islands, and warm Deccan plateaus foster extreme biological diversity—ranging from single soaring dipterocarp columns to self-cloning prop-root fig cathedrals.',
    conservation:
      'Sacred temple enclosures, UNESCO World Heritage inscriptions, and strict conservation canyons protect flagship trees while botanical surveys using drone LiDAR continue uncovering previously undocumented giants in remote mountain valleys.',
  },
  oceania: {
    overview:
      'Oceania boasts the planet’s tallest flowering trees—Tasmania’s wet-forest mountain ash and messmate stringybark eucalypts—alongside New Zealand’s resinous kauri patriarchs, Australia’s ancient Outback boabs, and two remarkable Ice Age clonal survivors in Tasmania.',
    climate:
      'Cool southern maritime rainfall fuels towering fast-growing eucalypts and slow rot-resistant kauri, while Tasmania’s icy alpine slopes and Kimberley monsoon savannas push woody longevity toward its biological limits.',
    conservation:
      'Wilderness advocacy, national parks, and strict biosecurity protocols—such as boot-cleaning stations guarding Waipoua Forest from kauri dieback—have become essential after devastating bushfires and historic logging erased earlier giant specimens.',
  },
};

export const SPECIES_GROUP_GUIDES: Record<string, { overview: string; biology: string; longevity: string }> = {
  'coast-redwood': {
    overview:
      'Coast redwoods (Sequoia sempervirens) stand as Earth’s undisputed vertical champions, regularly topping 100 meters and peaking at Hyperion’s 115.92 meters inside narrow Pacific coastal watersheds.',
    biology:
      'Unable to pump liquid water purely from soil pressure to heights past 100 meters, coast redwoods absorb summer marine fog directly through needle surfaces and recycle moisture inside suspended humus mats packed with epiphytic ferns and huckleberries.',
    longevity:
      'Dense interlocking root grafts stabilize slim silhouettes against fierce winter gales, while thick tannin-saturated bark and vigorous basal sprouting allow groves to rebound after wildfire or storm breakage for over two millennia.',
  },
  'giant-sequoia': {
    overview:
      'Giant sequoias (Sequoiadendron giganteum) trade absolute spire height for monumental trunk volume, packing more single-stem wood into one living organism than any other species on the planet.',
    biology:
      'Thriving between 1,400 and 2,400 meters along the western Sierra Nevada, sequoias pair fibrous fireproof bark up to 79 centimeters thick with serotinous cones that rely on periodic low-intensity surface fires to open mineral seedbeds.',
    longevity:
      'Unlike hollow-hearted broadleafs, sequoia heartwood resists fungi and beetles so efficiently that ancient individuals like The President and General Sherman keep adding substantial wood across crowns exceeding 2,500 to 3,200 years of age.',
  },
  'mountain-ash-eucalypt': {
    overview:
      'Australia’s giant eucalypts—led by mountain ash (Eucalyptus regnans), messmate stringybark, manna gum, and karri—are the tallest flowering angiosperms ever reliably documented.',
    biology:
      'Rapid early height growth pushes slender pale stems straight toward sunlight above damp tree-fern gullies. Specialized water-transport vessels allow towering trunks to lift sap nearly 100 meters without structural collapse.',
    longevity:
      'Because thin-barked mountain ash typically lives 300 to 500 years and regenerates en masse after catastrophic bushfire, protecting remaining old-growth valleys from severe logging burns is decisive for keeping century-scale giants alive.',
  },
  'tropical-giant': {
    overview:
      'Emergent tropical giants—including Borneo’s yellow meranti, Brazil’s angelim vermelho, Kilimanjaro’s African mahogany, monumental kapoks, and sculptural dragon blood trees—anchor the world’s richest terrestrial biodiversity.',
    biology:
      'Flared plank buttresses stabilize soaring stems over shallow tropical clay soils, while wind-assisted winged seeds or airborne cotton tufts disperse offspring miles across dense continuous forest canopies.',
    longevity:
      'Most emergent rainforest monarchs peak between 350 and 650 years, whereas specialized dryland monocots like Dracaena cinnabari and Dracaena draco slowly thicken fibrous crowns over many centuries in fog-fed highland niches.',
  },
  'bristlecone-ancient-conifer': {
    overview:
      'Slow-growing conifers outside the redwood pair—bristlecone pines, Patagonian alerces, Japanese cryptomerias, New Zealand kauri, Sitka spruces, Douglas-firs, western red cedars, and junipers—claim the deepest individual lifespans and premier non-redwood heights.',
    biology:
      'Natural phenolic oils, tight resin-infused wood grain, and flexible moisture-shedding crowns resist rot fungi, boring beetles, hurricanes, and heavy mountain snowpacks far better than fast-growing lowland hardwoods.',
    longevity:
      'Extreme environmental austerity—cold dolomitic scree, damp cool ravines, or nutrient-poor granite—forces growth rates down to microscopic annual rings, turning scarcity into an evolutionary shield spanning 1,500 to over 5,000 years.',
  },
  yew: {
    overview:
      'European yew (Taxus baccata) carries one of botany’s strangest longevity adaptations: trunks regularly hollow out completely while remaining vibrantly alive through regenerating outer rings and descending internal aerial roots.',
    biology:
      'Because most tissues contain toxic taxine alkaloids, livestock and insect pests largely avoid yew foliage and bark, sparing churchyard and hillside specimens from grazing pressure across centuries.',
    longevity:
      'Missing inner heartwood frustrates standard ring-counting, leaving exact ages debated between 1,200 and 4,000 years—yet historical records confirm many British and French yews predated the parish churches beside them.',
  },
  baobab: {
    overview:
      'Baobabs (Adansonia species across Africa, Madagascar, and Western Australia) behave less like dense timber trees and more like living fibrous water towers capable of swelling dramatically after seasonal rains.',
    biology:
      'Rather than expanding outward around one rigid core, ancient baobabs often fuse multiple separate stems around an open central hollow, allowing outer cambium bands to regenerate even as interiors decay cleanly.',
    longevity:
      'Radiocarbon dating places exceptional baobabs between 800 and 2,450 years old, though recent unexplained collapses of several oldest South African and Zimbabwean giants underscore rising drought and heat vulnerability.',
  },
  'cypress-cedar-olive': {
    overview:
      'Cypresses, cedars, and wild olives unite extreme drought resistance, deep soil anchorage, and profound cultural symbolism across the Americas, Asia, and the Mediterranean cradle.',
    biology:
      'Many ancient olives and cypresses regenerate continuously through gnarled outer bark ridges surrounding hollow central cores, producing viable fruit or dense evergreen needles millennia after germination.',
    longevity:
      'From Árbol del Tule’s record 11.62-meter Montezuma cypress base and Tibet’s 102.3-meter cypress to Sarv-e Abarkuh and Crete’s fruiting olive of Vouves, this lineage spans both extraordinary girth and multi-millennial endurance.',
  },
  'oak-banyan-broadleaf': {
    overview:
      'Broadleaf icons—live oaks, English oaks, sweet chestnuts, sacred figs, Tang-dynasty ginkgos, and prop-rooted banyans—achieve monumental presence through wide lateral crowns, hollow-trunk resilience, and deep cultural veneration.',
    biology:
      'Low horizontal limbs rest directly on the ground or send down aerial prop roots that thicken into full secondary trunks, spreading massive structural loads across hectares and buffering trees against hurricane winds.',
    longevity:
      'While most temperate oaks peak around 900 to 1,700 years, ancient figs like Jaya Sri Maha Bodhi and prop-rooting banyans demonstrate how vegetative renewal and human care extend broadleaf life far past typical forest cycles.',
  },
  'clonal-colony': {
    overview:
      'Clonal tree and woody shrub colonies shatter conventional ideas of organism lifespan by separating temporary above-ground trunks from an immortal-feeling underground root or rhizome network.',
    biology:
      'Whenever individual stems succumb to fire, frost, wind, or insects, genetically identical suckers emerge directly from shared carbohydrate-rich root systems—preserving one continuous genetic individual across Ice Age transitions.',
    longevity:
      'Radiocarbon-dated roots and fossil leaves place leading clonal survivors between 9,500 and more than 43,600 years old, dwarfing the lifespan of every known non-clonal animal or tree on Earth.',
  },
};

export const RECORD_TYPE_GUIDES: Record<string, string> = {
  tallest:
    'Extreme vertical height is constrained by gravity and hydraulic tension inside xylem water columns: pulling liquid upward past 100 meters requires cool humid air, fog interception, wind shelter, and dense straight grain—conditions met in only four forest belts worldwide.',
  'largest-volume':
    'Single-stem volume prioritizes bulk over raw spire height. Measured via laser dendrometry and canopy climbing tape, volume rankings reward broad high-tapering trunks and massive secondary limbs rather than slender tallest leaders.',
  'widest-trunk':
    'Record trunk diameters reflect two distinct strategies: single fluted stems like Árbol del Tule and General Grant, or fused multi-stem giants like baobabs and Sicily’s Hundred Horse Chestnut whose historic girths wrap entire chambers.',
  'oldest-individual':
    'Non-clonal ancient individuals survive through continuous stem life—measured directly via dendrochronological core ring counts, radiocarbon sampling of inner wood, or uninterrupted historical records such as planting charters.',
  'oldest-clonal':
    'Clonal organisms persist as unified genetic beings whose visible stems may be only decades or centuries old while their interconnected underground root webs date back to the end of the last Ice Age or earlier.',
  'iconic-cultural':
    'Beyond pure geometry or radiocarbon age, iconic cultural trees anchor religious traditions, national origin stories, historic treaties, folk legends, and beloved coastal or savanna silhouettes treasured across generations.',
};

export const STATUS_GUIDES: Record<string, string> = {
  'living-protected':
    'Living Protected specimens stand inside national parks, state reserves, churchyard sanctuaries, UNESCO World Heritage zones, or municipal monuments with active stewardship guarding soil, fire fuel loads, and canopy integrity.',
  'living-vulnerable':
    'Living Vulnerable trees remain alive today but face heightened documented pressure—including historic lightning crown loss, agricultural encroachment, trunk carving, severe drought, cyclones, or unchecked root-zone foot traffic.',
  'fallen-dead':
    'Fallen / Dead entries preserve vital scientific and historical benchmarks lost to logging, accidental burns, arson, drought collapse, or old-age storms, reminding readers how fragile multi-millennial living archives truly are.',
  'historic-clonal':
    'Historic Clonal status denotes actively living clonal or aerial-root networks whose ongoing stem replacement preserves prehistoric genotypes requiring landscape-scale grazing, fire, and hydrological management.',
};

export const HOME_FAQS = [
  {
    q: 'What is the tallest living tree on Earth?',
    a: 'Hyperion, a coast redwood (Sequoia sempervirens) in California’s Redwood National Park, stands 115.92 meters (380.3 feet) tall—more than 22 meters taller than the Statue of Liberty from ground to torch. Public access to its base is restricted to protect its shallow roots.',
  },
  {
    q: 'What is the difference between the tallest, largest, and oldest trees?',
    a: 'Each record belongs to a different conifer lineage: Hyperion (coast redwood) is the tallest living tree at 115.92 m; General Sherman (giant sequoia) is the largest by single-stem volume at 1,487 m³; Methuselah (Great Basin bristlecone pine) is the oldest confirmed non-clonal individual at nearly 4,860 years; and King’s Lomatia is the oldest clonal colony at ~43,600 years.',
  },
  {
    q: 'Why are clonal colonies listed separately from individual trees?',
    a: 'A clonal colony such as Pando, Old Tjikko, or King’s Lomatia shares one genetically identical underground root system whose individual above-ground trunks regularly die and resprout over centuries. Separating clonal and non-clonal ages lets readers compare true single-trunk longevity accurately.',
  },
  {
    q: 'Why are several famous ancient trees marked Fallen / Dead?',
    a: 'Historically pivotal specimens like Prometheus (felled in 1964), The Senator (burned in 2012), El Grande (scorched in 2003), Sunland Baobab, Glencoe Baobab, and Panke Baobab remain essential scientific benchmarks in dendrochronology, climate research, and conservation history.',
  },
  {
    q: 'How are tree ages determined when trunks are hollow or un-cored?',
    a: 'Non-destructive increment boring works cleanly on intact conifers like bristlecone pines, but hollow ancient yews, olives, and baobabs require radiocarbon dating of inner wood fragments, genetic testing, documented planting records (like Jaya Sri Maha Bodhi in 288 BCE), or statistical growth modeling.',
  },
  {
    q: 'How does the Living Timeline scale work?',
    a: 'The Living Timeline plots each tree’s estimated germination year forward to 2026 CE (or its documented death year) alongside eight world history landmarks from the Great Pyramid (2560 BCE) to Apollo 11 (1969). Switch between Single-Tree (5,500 yr) and Deep Time (Clonal) scales to inspect multi-millennial clones alongside individual trees.',
  },
];

function getHistoricalContext(tree: Tree): string {
  const g = tree.germination_year;
  if (g < -15000) {
    return `Its genetic lineage predates modern agriculture, cities, and writing by tens of millennia, surviving right through the coldest peak of the Last Glacial Maximum into the modern Holocene.`;
  }
  if (g < -5000) {
    return `This clonal root network emerged during the retreat of continental Ice Age glaciers—thousands of years before Mesopotamia’s earliest walled cities or Egypt’s Old Kingdom pyramids took shape.`;
  }
  if (g < -2000) {
    return `When this organism first took root around ${formatYear(g)}, Old Kingdom builders were raising the Great Pyramid at Giza and megalithic circles were rising at Stonehenge.`;
  }
  if (g < -500) {
    return `Germinating roughly around ${formatYear(g)}, it was already establishing deep roots before classical Athens built the Parthenon or Rome grew from a Tiber settlement into a republic.`;
  }
  if (g < 500) {
    return `Its life spans roughly ${tree.estimated_age_years.toLocaleString('en-US')} years, beginning around ${formatYear(g)} during antiquity—long before Europe’s medieval cathedrals, the printing press, or ocean-crossing voyages.`;
  }
  if (g < 1500) {
    return `Sprouting around ${formatYear(g)} during the medieval era, this tree stood tall across the invention of the printing press, the Scientific Revolution, and the entire Industrial Age.`;
  }
  return `Though younger than multi-millennial pines and olives, its origin around ${formatYear(g)} predates the Industrial Revolution or early modern exploration, achieving astonishing stature within centuries.`;
}

function getScaleComparison(tree: Tree): string {
  const libertyRatio = tree.height_m / 93;
  const storyHeight = tree.height_m / 3;
  if (tree.height_m >= 93) {
    return `At ${formatHeight(tree.height_m)}, ${tree.common_name} rises taller than the Statue of Liberty (93 m / 305 ft)—roughly ${libertyRatio.toFixed(2)}× its height, or equivalent to a ${Math.round(storyHeight)}-story building.`;
  }
  if (tree.height_m >= 30) {
    return `Measuring ${formatHeight(tree.height_m)}, ${tree.common_name} reaches roughly ${Math.round(libertyRatio * 100)}% of the Statue of Liberty’s 93-meter height—comparable to a ${Math.round(storyHeight)}-story tower.`;
  }
  return `Though more compact vertically at ${formatHeight(tree.height_m)} (about ${Math.round(storyHeight)} stories), its significance stems from longevity, sprawling canopy, clonal endurance, or immense trunk girth rather than raw height.`;
}

export function buildTreeEditorial(tree: Tree) {
  const region = regionsMap.get(tree.region_id);
  const group = speciesGroupsMap.get(tree.species_group_id);
  const recordType = recordTypesMap.get(tree.record_type_id);
  const status = statusesMap.get(tree.status_id);

  const regionGuide = REGION_GUIDES[tree.region_id] ?? REGION_GUIDES['north-america'];
  const groupGuide = SPECIES_GROUP_GUIDES[tree.species_group_id] ?? SPECIES_GROUP_GUIDES['bristlecone-ancient-conifer'];
  const recordGuide = RECORD_TYPE_GUIDES[tree.record_type_id] ?? RECORD_TYPE_GUIDES['iconic-cultural'];
  const statusGuide = STATUS_GUIDES[tree.status_id] ?? STATUS_GUIDES['living-protected'];

  const endYear = getTreeEndYear(tree);
  const milestoneCount = WORLD_MILESTONES.filter(
    (m) => m.year >= tree.germination_year && m.year <= endYear
  ).length;

  const rankingAnalysis = `${tree.common_name} ranks #${tree.height_rank} globally for height (${formatHeight(tree.height_m)}) and #${tree.age_rank} for estimated age (${formatAge(tree.estimated_age_years)}) among the ${dataset.counts.trees} documented entries in Tree Index.${
    tree.volume_rank !== null
      ? ` Its measured or published trunk volume of ${formatVolume(tree.volume_m3)} places it #${tree.volume_rank} out of ${dataset.counts.measured_volume} volume-recorded trees.`
      : ''
  }${
    tree.diameter_rank !== null
      ? ` Its trunk diameter of ${formatDiameter(tree.trunk_diameter_m)} ranks #${tree.diameter_rank} out of ${dataset.counts.measured_diameter} diameter-recorded specimens.`
      : ''
  } Across its lifespan (${formatYear(tree.germination_year)} to ${tree.status_id === 'fallen-dead' ? formatYear(endYear) : '2026 CE'}), it spanned ${milestoneCount} of the 8 anchor milestones tracked in the Living Timeline.`;

  return {
    labels: {
      region: region?.name ?? tree.region_name,
      group: group?.name ?? tree.species_group_name,
      recordType: recordType?.name ?? tree.record_type_name,
      status: status?.name ?? tree.status_name,
    },
    scaleComparison: getScaleComparison(tree),
    historicalContext: getHistoricalContext(tree),
    rankingAnalysis,
    regionGuide,
    groupGuide,
    recordGuide,
    statusGuide,
  };
}

export function buildTreeFaqs(tree: Tree) {
  const endYear = getTreeEndYear(tree);
  return [
    {
      q: `Where is ${tree.common_name} located and what species is it?`,
      a: `${tree.common_name} (${tree.scientific_name}) grows at ${tree.location_name}, ${tree.country_name} (${tree.region_name}), centered near ${tree.lat.toFixed(3)}°, ${tree.lon.toFixed(3)}°. It is protected or recorded under: ${tree.unesco_or_protected}.`,
    },
    {
      q: `How tall and wide is ${tree.common_name}?`,
      a: `${tree.common_name} measures ${formatHeight(tree.height_m)} tall (#${tree.height_rank} in Tree Index), with a trunk diameter of ${formatDiameter(tree.trunk_diameter_m)}${tree.volume_m3 !== null ? ` and a stem volume of ${formatVolume(tree.volume_m3)}` : ''}.`,
    },
    {
      q: `How old is ${tree.common_name}?`,
      a: `Its estimated age is ${formatAge(tree.estimated_age_years)}, dating germination to roughly ${formatYear(tree.germination_year)}${tree.status_id === 'fallen-dead' ? ` before its documented loss around ${formatYear(endYear)}` : ''}. ${tree.is_clonal ? 'Because it is a clonal or prop-rooting organism, that figure reflects the continuous genetic lineage rather than one single woody stem.' : 'That span represents a non-clonal individual organism.'}`,
    },
    {
      q: `What makes ${tree.common_name} ecologically notable?`,
      a: `${tree.ecology_note}`,
    },
    {
      q: `What is the conservation status and history of ${tree.common_name}?`,
      a: `Its current index status is ${tree.status_name}. ${tree.history_note}`,
    },
    {
      q: `How does ${tree.common_name} compare in height to the Statue of Liberty?`,
      a: getScaleComparison(tree),
    },
  ];
}

export function buildGroupStats(items: Tree[]) {
  const count = items.length;
  const maxHeight = count ? Math.max(...items.map((t) => t.height_m)) : 0;
  const maxAge = count ? Math.max(...items.map((t) => t.estimated_age_years)) : 0;
  const measuredVol = items.filter((t) => t.volume_m3 !== null);
  const maxVolume = measuredVol.length ? Math.max(...measuredVol.map((t) => t.volume_m3 ?? 0)) : null;
  const clonalCount = items.filter((t) => t.is_clonal).length;
  const protectedCount = items.filter((t) => t.status_id === 'living-protected' || t.status_id === 'historic-clonal').length;
  return { count, maxHeight, maxAge, maxVolume, clonalCount, protectedCount };
}

export function buildGroupEditorial(
  kind: 'region' | 'species-group' | 'record-type' | 'status' | 'country',
  id: string,
  title: string,
  items: Tree[]
): string[] {
  const stats = buildGroupStats(items);
  const tallest = [...items].sort((a, b) => b.height_m - a.height_m)[0];
  const oldest = [...items].sort((a, b) => b.estimated_age_years - a.estimated_age_years)[0];

  const lead = `Tree Index catalogs ${stats.count} documented ancient or record-breaking specimen${stats.count === 1 ? '' : 's'} under ${title}.${
    tallest ? ` Vertical height peaks with ${tallest.common_name} (${formatHeight(tallest.height_m)}),` : ''
  }${
    oldest ? ` while longevity extends back to ${oldest.common_name} at roughly ${oldest.estimated_age_years.toLocaleString('en-US')} years old (germinating around ${formatYear(oldest.germination_year)}).` : '.'
  }${stats.clonalCount > 0 ? ` ${stats.clonalCount} entr${stats.clonalCount === 1 ? 'y represents a' : 'ies represent'} clonal or prop-rooting networks rather than single-trunk stems.` : ''}`;

  if (kind === 'region') {
    const g = REGION_GUIDES[id];
    return g ? [lead, g.overview, g.climate, g.conservation] : [lead];
  }
  if (kind === 'species-group') {
    const g = SPECIES_GROUP_GUIDES[id];
    return g ? [lead, g.overview, g.biology, g.longevity] : [lead];
  }
  if (kind === 'record-type') {
    return [
      lead,
      RECORD_TYPE_GUIDES[id] ?? '',
      `Comparing specimens inside ${title} across continents reveals how unrelated plant families solve similar physical or cultural extremes. Explore individual dossiers above to inspect coordinates, true-scale height comparisons against the Statue of Liberty (93 m), and Living Timeline spans alongside global historical milestones.`,
    ].filter(Boolean);
  }
  if (kind === 'status') {
    return [
      lead,
      STATUS_GUIDES[id] ?? '',
      `Protection designations vary widely across jurisdictions—from strict UNESCO World Heritage reserves and restricted-access national parks to small parish churchyards, community dryland sanctuaries, and private heritage plots. Reviewing conservation status side by side helps highlight where ancient tree biodiversity remains secure and where wildfire, drought, or visitor pressure pose escalating risks.`,
    ].filter(Boolean);
  }
  // Country profile — include regional + biological depth so even 1-tree countries stay rich (>= 400 words)
  const regionId = items[0]?.region_id ?? 'europe';
  const regionGuide = REGION_GUIDES[regionId];
  const groupNames = Array.from(new Set(items.map((t) => t.species_group_name))).join(', ');
  return [
    lead,
    `Within ${title}, profiled specimens span ${groupNames || 'historic tree lineages'}. Each record includes geographic coordinates, verified species taxonomy, primary record classification, estimated germination era, and direct links to peer specimens in the same botanical group.`,
    regionGuide ? regionGuide.overview : '',
    regionGuide ? regionGuide.climate : '',
    regionGuide ? regionGuide.conservation : '',
    `Use the Natural Earth map above to orient ${title} inside its broader continental forest belt, then open individual dossiers to inspect living lifespan overlays against world history landmarks, height ratios versus a 10-story building (30 m) and the Statue of Liberty (93 m), and curated cross-links across the mainindex.fun network.`,
  ].filter(Boolean);
}

export function buildGroupFaqs(
  kind: 'region' | 'species-group' | 'record-type' | 'status' | 'country',
  title: string,
  items: Tree[]
) {
  const tallest = [...items].sort((a, b) => b.height_m - a.height_m)[0];
  const oldest = [...items].sort((a, b) => b.estimated_age_years - a.estimated_age_years)[0];
  const widest = [...items]
    .filter((t) => t.trunk_diameter_m !== null)
    .sort((a, b) => (b.trunk_diameter_m ?? 0) - (a.trunk_diameter_m ?? 0))[0];

  return [
    {
      q: `Which is the tallest documented tree in ${title}?`,
      a: tallest
        ? `${tallest.common_name} (${tallest.scientific_name}) leads ${title} in vertical stature at ${formatHeight(tallest.height_m)}, located in ${tallest.location_name}, ${tallest.country_name}.`
        : `No entries are currently assigned to ${title}.`,
    },
    {
      q: `Which tree or colony is oldest in ${title}?`,
      a: oldest
        ? `${oldest.common_name} is the oldest profiled ${oldest.is_clonal ? 'clonal colony' : 'individual tree'} here at roughly ${oldest.estimated_age_years.toLocaleString('en-US')} years old (around ${formatYear(oldest.germination_year)}).`
        : `No age data is available for ${title}.`,
    },
    {
      q: `What trunk widths are represented in this ${kind.replace('-', ' ')}?`,
      a: widest
        ? `${widest.common_name} carries the widest documented trunk or historic base diameter in ${title} at ${formatDiameter(widest.trunk_diameter_m)}.`
        : `Trees in ${title} are primarily tracked by height, age, or clonal extent rather than single-stem diameter.`,
    },
    {
      q: `How should measurements in ${title} be interpreted?`,
      a: `Heights reflect tallest documented leader measurements, diameters reflect DBH or historic fused trunk base widths where reported, and ages distinguish verified ring counts from radiocarbon or modeled estimates. Fallen historical benchmarks are retained for accurate scientific context.`,
    },
  ];
}

export function buildListEditorial(list: ListDef, items: Tree[]) {
  const countries = Array.from(new Set(items.map((t) => t.country_name)));
  const groups = Array.from(new Set(items.map((t) => t.species_group_name)));
  const leader = items[0];
  const tenth = items[items.length - 1];

  return {
    paragraphs: [
      `${list.title} aggregates the top ten matching specimens from Tree Index’s normalized SQLite database of ${dataset.counts.trees} global records. Spanning ${countries.length} countr${countries.length === 1 ? 'y' : 'ies'} (${countries.join(', ')}) and ${groups.length} botanical group${groups.length === 1 ? '' : 's'} (${groups.join(', ')}), this collection reveals exactly where evolution, climate, and geology converge to produce extreme botanical superlatives.`,
      leader && tenth
        ? `At #1 stands ${leader.common_name} (${list.getMetric(leader)}) in ${leader.country_name}, while #10 is anchored by ${tenth.common_name} (${list.getMetric(tenth)}) in ${tenth.country_name}. Comparing entries side by side makes clear how dramatically single-metric rankings reshuffle the atlas: vertical champions cluster tightly in foggy temperate rain belts and Himalayan gorges, whereas longevity champions thrive inside cold arid alpine zones, sacred groves, or underground clonal root systems.`
        : '',
      `Every entry below links to its full interactive dossier featuring Natural Earth vector coordinates, a zoomable Living Timeline benchmarked against eight world history landmarks, a true-scale height SVG against the Statue of Liberty (93 m) and a 10-story building (30 m), and structured species ecology notes. For head-to-head matchups between any two trees from this list, launch the Tree Comparer tool.`,
    ].filter(Boolean),
    faqs: [
      {
        q: `Who ranks #1 in ${list.title}?`,
        a: leader
          ? `${leader.common_name} (${leader.scientific_name}) in ${leader.location_name}, ${leader.country_name} leads this ranking with ${list.getMetric(leader)}.`
          : `No trees matched this ranking.`,
      },
      {
        q: `Which countries appear in ${list.shortTitle}?`,
        a: `This Top 10 list spans ${countries.length} countr${countries.length === 1 ? 'y' : 'ies'}: ${countries.join(', ')}.`,
      },
      {
        q: `Are fallen or clonal specimens included in this ranking?`,
        a:
          list.id === 'tallest-living-trees'
            ? 'No—Tallest Living Trees excludes fallen/dead benchmarks so only standing living leaders appear.'
            : list.id === 'oldest-individual-trees'
              ? 'Non-clonal individuals only: clonal root colonies are separated into the dedicated Clonal Colonies ranking.'
              : 'Historical fallen benchmarks and clonal systems are included where relevant to the ranking definition and clearly labeled by conservation status.',
      },
      {
        q: `How are ties broken in ${list.shortTitle}?`,
        a: 'When two specimens share identical primary metrics, Tree Index resolves ties deterministically using overall atlas rank (earliest documented global prominence), ensuring repeatable ordering across builds and static prerendered tables.',
      },
    ],
  };
}
