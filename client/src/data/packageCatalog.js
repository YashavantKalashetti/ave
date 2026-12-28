export const PACKAGE_LIST = [
    {
        name: 'STANDARD',
        key: 'standard',
        tagline: 'Quality essentials for your dream home',
        color: '#4a7c59',
        highlight: false,
    },
    {
        name: 'PREMIUM',
        key: 'premium',
        tagline: 'Enhanced quality for a superior finish',
        color: '#c8a96e',
        highlight: true,
    },
    {
        name: 'LUXURY',
        key: 'luxury',
        tagline: 'Premium craftsmanship, no compromises',
        color: '#8b1a1a',
        highlight: false,
    },
];

export const CATEGORY_ICONS = {
    'Design & Drawing': '📐',
    'Elevation': '🏠',
    'Core Construction Materials': '🏗️',
    'Flooring & Wall Tiling': '🪟',
    'Painting': '🎨',
    'Electricals': '⚡',
    'Plumbing': '🔧',
    'Doors & Windows': '🚪',
    'Kitchen & Bathroom Fixtures': '🚿',
    'Warranty & Site Audit': '✅',
    'Govt Sanction Assistance': '📋',
};

export const CATEGORY_ROWS = {
    'Design & Drawing': [
        { standard: '2D Floor Plans', premium: '2D Floor Plans', luxury: '2D Floor Plans' },
        { standard: '3D Elevations', premium: '3D Elevation', luxury: '3D Elevations From All Sides' },
        { standard: null, premium: 'Structural Drawing', luxury: 'Structural Drawing' },
        { standard: null, premium: 'Plumbing & Electrical Layout', luxury: 'Plumbing & Electrical Layout' },
        { standard: null, premium: 'Furniture Layout', luxury: 'Furniture Layout' },
        { standard: null, premium: 'Working Drawings, Schedule of Openings & Sectional Drawings', luxury: 'Working Drawings, Schedule of Openings & Sectional Drawings' },
    ],
    'Elevation': [
        { standard: 'Elevation as per approved design', premium: 'Elevation as per approved design', luxury: 'Elevation as per approved design' },
        { standard: 'Railing: MS Railing', premium: 'Railing: SS Railing', luxury: 'Railing: Glass Railing' },
        { standard: 'Lighting: Basic Lighting Points', premium: 'Lighting: Decorative Elevation Points', luxury: 'Lighting: Decorative Elevation Points' },
        { standard: 'Feature: Basic Grooves, Bands & Projections', premium: 'Feature: Tile Cladding', luxury: 'Feature: Stone/Large-Format Cladding' },
        { standard: 'Gate: MS Main Gate with Standard Design - ₹10,000', premium: 'Gate: Designer MS Main Gate - ₹25,000', luxury: 'Gate: Premium Custom-Designed Gate - ₹50,000' },
    ],
    'Core Construction Materials': [
        { standard: 'Steel: Fe500/550 Grade TMT – Kamdhenu Steel or Equivalent', premium: 'Steel: Fe500/550 Grade TMT – Kamdhenu Steel or JSW or Equivalent', luxury: 'Steel: Fe500/550 Grade TMT – JSW or Tata or Equivalent' },
        { standard: 'Cement: ACC or Equivalent', premium: 'Cement: ACC/Ultratech or Equivalent', luxury: 'Cement: Ultratech' },
        { standard: 'Concrete Mix: Manual/site mix', premium: 'Concrete Mix: Manual/site mix or RMC M20 Grade', luxury: 'Concrete Mix: RMC – M25 Grade' },
        { standard: 'Bricks - 9" and 4"', premium: 'Bricks - 9" and 4"', luxury: 'Bricks - 9" and 4" - Premium quality' },
        { standard: 'M-Sand: Brickwork & P-Sand: Plastering', premium: 'M-Sand: Brickwork & P-Sand: Plastering', luxury: 'M-Sand: Brickwork & P-Sand: Plastering, double coat Plaster inside and outside.' },
        { standard: 'Underground Sump – 9" brick work & Waterproof Plastered inside.', premium: 'Underground Sump – 9" brick work & Waterproof Plastered inside.', luxury: 'Underground Sump in RCC & Waterproof Plastered' },
        { standard: 'Ceiling Height: 10 Feet (Floor to Floor)', premium: 'Ceiling Height: 10 Feet (Floor to Floor)', luxury: 'Ceiling Height: 11 Feet (Floor to Floor)' },
        { standard: 'Waterproofing: Cementitious with Dr.fixit.', premium: 'Waterproofing: Cementitious with Dr.fixit. On top Asian Paints Damp Proof coat', luxury: 'Waterproofing: Acrylic / PU' },
    ],
    'Flooring & Wall Tiling': [
        { standard: 'Living, Kitchen, Dining & Bedroom – Up to ₹45/sqft', premium: 'Living, Kitchen, Dining & Bedroom – Up to ₹70/sqft', luxury: 'Living, Kitchen, Dining & Bedroom – Up to ₹120/sqft' },
        { standard: 'Staircase – Tandur Stone/Granite Up to ₹60/sqft with MS railing', premium: 'Staircase – Granite Up to ₹100/sqft with SS railing (Folded staircase for duplex house)', luxury: 'Staircase – Folded staircase, Granite Up to ₹120/sqft with Glass railing' },
        { standard: 'Balconies & Sitout – Anti Skid Tiles Up to ₹35/sqft', premium: 'Balconies & Sitout – Anti Skid Tiles Up to ₹50/sqft', luxury: 'Balconies & Sitout – Anti Skid Tiles Up to ₹65/sqft' },
        { standard: 'Bathroom/Toilet Wall & Floor Up to ₹35/sqft', premium: 'Bathroom/Toilet Wall & Floor Up to ₹50/sqft', luxury: 'Bathroom/Toilet Wall & Floor Up to ₹70/sqft' },
        { standard: 'Kitchen Countertop Up to ₹100/sqft', premium: 'Kitchen Countertop Up to ₹120/sqft', luxury: 'Kitchen Countertop Up to ₹160/sqft' },
        { standard: 'Bathroom Dadoing Up to 7 Feet Height', premium: 'Bathroom Dadoing Up to 7 Feet Height', luxury: 'Bathroom Wall Tiling – Full Height' },
        { standard: null, premium: 'Granite frame for Bathrooms Up to ₹100/sqft', luxury: 'Granite frame for Bathrooms Up to ₹120/sqft' },
        { standard: 'Granite frames: Main door and front window', premium: 'Granite frames: Main door and all window - 100/sqft', luxury: 'Granite frames: Main door and all window - 120/sqft' },
        { standard: null, premium: 'Granite Ramp: Granite flooring for external ramp', luxury: 'Granite Ramp: Granite flooring for external ramp' },
        { standard: 'Terrace – Screed Concreting with Dr Fixit LW+', premium: 'Terrace – Screed Concreting with Dr Fixit LW+', luxury: 'Terrace – Screed Concreting with Dr. Fixit 301 Pidicrete URP' },
    ],
    'Painting': [
        { standard: 'Interior: 2 Coats Putty + 1 Primer + 2 Coats Asian Tractor Emulsion', premium: 'Interior: 2 Coats Putty + 1 Primer + 2 Coats Asian Premium Emulsion', luxury: 'Interior: 2 Coats Putty + 1 Primer + 2 Coats Asian Royale Emulsion' },
        { standard: 'Exterior: 1 Coat Primer + 2 Coats Ace Emulsion', premium: 'Exterior: 1 Coat Primer + 2 Coats Ace Emulsion', luxury: 'Exterior: 1 Coat Primer + 2 Coats Apex Emulsion' },
        { standard: 'MS Grills: 2 Coats Enamel Paint', premium: 'MS Grills: 2 Coats Enamel Paint', luxury: 'MS Grills: 2 Coats Enamel Paint' },
        { standard: 'Main Door & Pooja Door: Asian Paints WoodTech Emporio PU finish', premium: 'Main Door & Pooja Door: Asian Paints WoodTech Emporio PU finish', luxury: 'Main Door & Pooja Door: Premium Imported PU / Polyester Finish – High-Gloss or Matte' },
        { standard: 'Brands: Asian/Surya Aqua/Birla opus (Owner Choice)', premium: 'Brands: Asian/Berger/Dulux (Owner Choice)', luxury: 'Brands: Asian/Berger/Dulux (Owner Choice)' },
    ],
    'Electricals': [
        { standard: 'Wires: Polycab / V-guard or Equivalent', premium: 'Wires: Polycab / Finolex or Equivalent', luxury: 'Wires: Havells / Finolex or Equivalent' },
        { standard: 'Switches: GM / LISHA or Equivalent', premium: 'Switches: GM / LISHA or Equivalent', luxury: 'Switches: Legrand / GM Modular / smart switches or Equivalent' },
        { standard: "DB's and MCB's Included", premium: "DB's and MCB's Included", luxury: "DB's and MCB's Included" },
        { standard: '1 UPS Point Per Unit', premium: '1 UPS Point Per Unit', luxury: '1 UPS Point Per Unit' },
        { standard: 'Geyser Points: All bathrooms', premium: 'Geyser Points: All bathrooms', luxury: 'Geyser Points: All bathrooms' },
        { standard: null, premium: 'Exhaust Fan Points: All Bathrooms', luxury: 'Exhaust Fan Points: All Bathrooms' },
        { standard: null, premium: 'AC Points: Dedicated AC points in Living Area & Bedrooms', luxury: 'AC Points: Dedicated AC points in Living Area, Bedrooms & other required areas' },
        { standard: null, premium: 'EV / Two-Wheeler Charging Point in Parking', luxury: 'EV / Two-Wheeler Charging Point in Parking' },
    ],
    'Plumbing': [
        { standard: 'CPVC Pipes: Ashirwad/Astral', premium: 'CPVC Pipes: Ashirwad/Astral', luxury: 'CPVC Pipes: Ashirwad/Astral' },
        { standard: 'Water tank: Astral Opta 3-layer (HDPE, food-grade)', premium: 'Water tank: Astral Opta 3-layer (HDPE, food-grade)', luxury: 'Water tank: Astral Opta 3-layer (HDPE, food-grade) with MS Structure (6 ft)' },
        { standard: 'Solar & Geyser Provision Lines to Diverters', premium: 'Solar & Geyser Connection Lines Provided', luxury: 'Solar & Geyser Provision to All Bathrooms' },
        { standard: null, premium: 'Rainwater Harvesting Facilities Installed', luxury: 'Rainwater Harvesting Facilities Installed' },
        { standard: 'Underground Sump Tank: Storage capacity up to 6000 LTR, FRP cover with 5-ton load-bearing capacity', premium: 'Underground Sump Tank: Storage capacity up to 8000 LTR, FRP cover with 5-ton load-bearing capacity', luxury: 'Underground Sump Tank: Storage capacity up to 10,000 LTR, FRP cover with 5-ton load-bearing capacity' },
    ],
    'Doors & Windows': [
        { standard: 'Main Door: 6" × 4" Teak Wood Frame, 7\' height with 1½" thick Teak Wood Shutter with polish, complete Brass Fittings and 3-Bolt Centre Lock — Up to ₹50,000', premium: 'Main Door option 1 : 7" × 4" Teak Wood Frame, 7\' height with 1½" thick Teak Wood Shutter with polish, complete Brass Fittings and 4-Bolt Europa Centre Lock — Up to ₹75,000', luxury: 'Main Door option 1 : 9" × 4" Teak Wood Frame, 8\' height with 2½" thick Teak Wood full shutter design with polish, complete Brass Fittings and 4-Bolt Europa Centre Lock — Up to ₹1,10,000' },
        { standard: null, premium: 'Main Door option 2 : 8" × 4" Teak Wood Frame, 7\'6" height with 1½" thick Teak Wood Shutter and safety door double side full frame design with polish, complete Brass Fittings and 4-Bolt Europa Centre Lock — Up to ₹1,50,000', luxury: 'Main Door option 2 : 9" × 4" Teak Wood Frame, 8\' height with 2½" thick Teak Wood Shutter and safety door double side full shutter design with polish, complete Brass Fittings and 4-Bolt Europa Centre Lock — Up to ₹2,00,000' },
        { standard: null, premium: 'Pooja Door: Teak Frame 5"×3" with Teak Shutter – Up to ₹25,000', luxury: 'Pooja Door: Teak Frame 5"×3" with Teak Shutter – Up to ₹35,000' },
        { standard: 'Internal Doors: NEAM Frame with Laminate door – Up to ₹7,000 with 3mm door kit', premium: 'Internal Doors: NEAM Frame with Membrane Shutter – Up to ₹9,000 with 5mm door kit', luxury: 'Internal Doors: NEAM Frame with Laminate Shutter – Up to ₹12,000 with Mortise handle' },
        { standard: 'Bathroom: PVC Doors', premium: 'Bathroom: WPC Doors', luxury: 'Bathroom: WPC Doors' },
        { standard: 'Windows: 3-Track Aluminium Sliding Window, including 1 Mesh Track with 5mm Glass + MS Grill - ₹350/sqft', premium: 'Windows: 2.5-Track uPVC Sliding Windows with Mesh Lock, 5mm Glass & MS Grill — ₹550/sqft', luxury: 'Windows: 3 Track UPVC with 5mm Glass + MS Grill – ₹750/sqft' },
    ],
    'Kitchen & Bathroom Fixtures': [
        { standard: 'SS Kitchen Sink (18" x 16") – Up to ₹2,500', premium: 'SS or Quartz Kitchen Sink (24" x 16") – Up to ₹4,000', luxury: 'SS or Carysil Kitchen Sink – Up to ₹7,000' },
        { standard: 'Kitchen Faucet & Towel Ring – Up to ₹1,500', premium: 'Kitchen Faucet & Towel Ring – Up to ₹3,000', luxury: 'Kitchen Faucet & Towel Ring – Up to ₹6,500 Premium pull-out/pull-down faucet' },
        { standard: 'Bathroom Sanitary Ware & CP Fittings: Up to ₹15,000 per bathroom, including floor-mounted or Indian commode', premium: 'Bathroom Sanitary Ware & CP Fittings: Up to ₹35,000 per bathroom, including wall-mounted WC with concealed flush tank.', luxury: 'Bathroom Sanitary Ware & CP Fittings: Up to ₹55,000 per bathroom, including wall-mounted WC with concealed flush tank.' },
        { standard: 'Brands: Asian paints/Astral/Jal', premium: 'Brands: Hindware/Jaquar/Cera', luxury: 'Brands: Kohler/Jaquar/Grohe Premium' },
    ],
    'Warranty & Site Audit': [
        { standard: '10 Year Structural Warranty', premium: '10 Year Structural Warranty', luxury: '10 Year Structural Warranty' },
        { standard: '1 Year Waterproofing Warranty', premium: '1 Year Waterproofing Warranty', luxury: '1 Year Waterproofing Warranty' },
        { standard: 'Civil Engineer Regular Site Visits', premium: 'Civil Engineer Regular Site Visits', luxury: 'Civil Engineer & PM for Site Supervision' },
        { standard: null, premium: 'Regular Architect Site Visits', luxury: 'Regular Architect Site Visits' },
        { standard: 'Soil Testing at Extra Charge', premium: 'Soil Testing at Extra Charge', luxury: 'Soil Testing – 2 Diagonal Points' },
    ],
    'Govt Sanction Assistance': [
        { standard: 'Construction Plan Sanction', premium: 'Construction Plan Sanction', luxury: 'Construction Plan Sanction' },
        { standard: 'Temporary Electricity Connection', premium: 'Temporary Electricity Connection', luxury: 'Temporary Electricity Connection' },
        { standard: 'Permanent Electrical Connection', premium: 'Permanent Electrical Connection', luxury: 'Permanent Electrical Connection' },
        { standard: 'Water & Sewage Connection', premium: 'Water & Sewage Connection', luxury: 'Water & Sewage Connection' },
    ],
};

export const CATEGORY_KEYS = Object.keys(CATEGORY_ROWS);

export const parseSuggestedRate = (text) => {
    if (!text) return 0;
    const sqft = text.match(/₹\s*([\d,]+)\s*\/\s*sqft/i);
    if (sqft) return Number(sqft[1].replace(/,/g, ''));
    const matches = [...String(text).matchAll(/₹\s*([\d,]+)/g)];
    if (!matches.length) {
        const plain = text.match(/(\d[\d,]*)\s*\/\s*sqft/i);
        if (plain) return Number(plain[1].replace(/,/g, ''));
        return 0;
    }
    return Number(matches[matches.length - 1][1].replace(/,/g, ''));
};

export const parseSuggestedUnit = (text) => {
    if (!text) return 'Nos';
    if (/\/sqft|sqft|sft/i.test(text)) return 'Sft';
    if (/per bathroom/i.test(text)) return 'Nos';
    if (/ltr|litre/i.test(text)) return 'LS';
    return 'LS';
};

export const makeLineFromCatalog = (category, rowIndex, packageKey) => {
    const row = CATEGORY_ROWS[category]?.[rowIndex];
    const description = row?.[packageKey];
    if (!description) return null;
    const rate = parseSuggestedRate(description);
    const unit = parseSuggestedUnit(description);
    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        category,
        rowIndex,
        packageKey,
        description,
        unit,
        quantity: 1,
        area: unit === 'Sft' ? 0 : 0,
        rate,
        custom: false,
    };
};

export const itemsFromPackage = (packageKey) => {
    const items = [];
    CATEGORY_KEYS.forEach((category) => {
        (CATEGORY_ROWS[category] || []).forEach((row, rowIndex) => {
            if (!row[packageKey]) return;
            const line = makeLineFromCatalog(category, rowIndex, packageKey);
            if (line) items.push(line);
        });
    });
    return items;
};

export const lineAmount = (item) => {
    const qty = Number(item.quantity) || 0;
    const area = Number(item.area) || 0;
    const rate = Number(item.rate) || 0;
    const measure = area > 0 ? qty * area : qty;
    return Math.round(measure * rate * 100) / 100;
};

export const withLineIds = (items = []) => items.map((item, index) => ({
    ...item,
    id: item.id || `${item.category || 'line'}-${item.rowIndex ?? index}-${item.packageKey || 'custom'}-${index}`,
}));

export const catalogOptionsFor = (category, packageKey) => {
    return (CATEGORY_ROWS[category] || [])
        .map((row, rowIndex) => ({ rowIndex, description: row[packageKey] }))
        .filter((row) => row.description);
};
