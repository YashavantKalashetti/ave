const money = (n) => Math.round((Number(n) || 0) * 100) / 100

const emptyPkg = (specification = '', brand = '', material = '') => ({
    specification,
    brand,
    material,
    model: '',
    thickness: '',
    size: '',
    materialRate: 0,
    labourRate: 0,
    otherRate: 0,
    gstPercent: 18,
    wastagePercent: 0,
})

const packages = (std, prem, lux) => ({
    standard: { ...emptyPkg(), ...std },
    premium: { ...emptyPkg(), ...prem },
    luxury: { ...emptyPkg(), ...lux },
})

const item = (category, subCategory, name, unit, extra = {}) => ({
    category,
    subCategory,
    name,
    description: extra.description || '',
    unit,
    brands: extra.brands || [],
    materials: extra.materials || [],
    defaultWastagePercent: extra.wastage || 0,
    wastageEnabled: Boolean(extra.wastage),
    defaultGstPercent: extra.gst ?? 18,
    packages: extra.packages || packages(
        { specification: extra.std || 'Standard specification' },
        { specification: extra.prem || 'Premium specification' },
        { specification: extra.lux || 'Luxury specification' },
    ),
    active: true,
})

const many = (category, subCategory, names, unit, extra = {}) =>
    names.map((name) => item(category, subCategory, name, unit, extra))

const PAINT_BRANDS = ['Asian Paints', 'Berger', 'Dulux', 'Nippon', 'Other']
const PIPE_BRANDS = ['Astral', 'Ashirvad', 'Finolex', 'Supreme', 'Other']
const WIRE_BRANDS = ['Polycab', 'Havells', 'Finolex', 'V-Guard', 'Other']
const SWITCH_BRANDS = ['GM', 'Legrand', 'Lisha', 'Anchor', 'Other']
const WOOD_MATERIALS = ['Teak Wood', 'Engineered Wood', 'WPC', 'UPVC', 'Aluminium', 'Glass']
const SANITARY_STD = ['CERA', 'Hindware', 'Parryware']
const SANITARY_PREM = ['Jaquar', 'Roca']
const SANITARY_LUX = ['Kohler', 'TOTO', 'Grohe']

function buildConstructionCatalog() {
    return [
        ...many('Pre-Construction & Site Work', 'Site Works', [
            'Site Cleaning', 'Site Levelling', 'Excavation', 'Earthwork', 'Soil Filling',
            'Sand Filling', 'Debris Removal', 'Anti-Termite Treatment', 'Site Protection',
            'Temporary Water Connection', 'Temporary Electricity', 'Setting Out / Marking',
        ], 'Sq.ft', { wastage: 5 }),

        ...many('Foundation', 'Foundation Works', [
            'PCC', 'Footing Excavation', 'Footing Reinforcement', 'Footing Shuttering',
            'Footing Concrete', 'Column Starter', 'Foundation Wall', 'Plinth Beam',
            'Plinth Filling', 'Plinth Protection', 'Damp Proof Course', 'Waterproofing',
        ], 'Cu.m', { wastage: 3 }),

        ...many('RCC Structure', 'RCC', [
            'Columns', 'Beams', 'Slabs', 'Staircase', 'Sunken Slab', 'Chajja', 'Lintels',
            'RCC Walls', 'Shuttering', 'Concrete', 'Binding Wire', 'Construction Joints',
        ], 'Cu.m', { wastage: 3 }),

        item('RCC Structure', 'RCC', 'Reinforcement Steel', 'Kg', { wastage: 5, std: 'Fe500/550 TMT', prem: 'Fe500/550 TMT – Kamdhenu / JSW or equivalent', lux: 'Fe500/550 TMT – JSW / Tata or equivalent' }),

        ...many('Brick / Block Work', 'Masonry', [
            'External Walls', 'Internal Walls', 'Partition Walls', 'Parapet Walls',
            'Brickwork', 'AAC Block Work', 'Cement Mortar', 'Door/Window Openings',
            'Chasing for Services',
        ], 'Sq.ft', { wastage: 5 }),

        ...many('Plastering', 'Plaster', [
            'Internal Plaster', 'External Plaster', 'Ceiling Plaster', 'Waterproof Plaster',
            'Corner Beading', 'Mesh Work', 'Crack Treatment',
        ], 'Sq.ft', { wastage: 5 }),

        ...many('Flooring & Wall Tiles', 'Flooring', [
            'Living Room Flooring', 'Bedroom Flooring', 'Dining Flooring', 'Kitchen Flooring',
            'Bathroom Flooring', 'Balcony Flooring', 'Staircase Flooring', 'Parking Flooring',
            'Wall Tiles', 'Bathroom Wall Tiles', 'Kitchen Backsplash', 'Skirting',
            'Granite Flooring', 'Granite Staircase', 'Granite Ramp', 'Thresholds',
        ], 'Sq.ft', {
            wastage: 8,
            packages: packages(
                { specification: 'Standard tiles / stone as per approved design', material: 'Vitrified / Granite' },
                { specification: 'Premium tiles / granite up to higher specification', material: 'Premium Vitrified / Granite' },
                { specification: 'Luxury large-format tiles / granite / designer stone', material: 'Luxury tiles / Granite / Marble' },
            ),
        }),

        ...many('Doors & Windows', 'Openings', [
            'Main Door', 'Internal Doors', 'Bathroom Doors', 'UPVC Windows', 'Aluminium Windows',
            'Sliding Windows', 'Ventilators', 'Door Frames', 'Window Frames', 'Glass',
            'Hardware', 'Locks', 'Handles', 'Door Closers',
        ], 'Nos', {
            materials: WOOD_MATERIALS,
            packages: packages(
                { specification: 'Teak / NEAM frame with standard shutter, brass fittings', material: 'Teak Wood / NEAM', brand: 'Local / Standard' },
                { specification: 'Teak frame, membrane/laminate shutter, Europa lock, SS fittings', material: 'Teak Wood', brand: 'Europa / Standard' },
                { specification: 'Premium teak full shutter / safety door, Europa lock, imported PU finish', material: 'Teak Wood', brand: 'Europa / Premium' },
            ),
        }),

        ...many('Painting', 'Finishes', [
            'Interior Wall Putty', 'Interior Primer', 'Interior Emulsion', 'Exterior Primer',
            'Exterior Weather Coat', 'Ceiling Paint', 'Enamel Paint', 'Texture Paint',
            'Feature Wall', 'Wood Polish', 'Metal Paint',
        ], 'Sq.ft', {
            brands: PAINT_BRANDS,
            wastage: 5,
            packages: packages(
                { specification: '2 coats putty + primer + 2 coats Tractor Emulsion / Ace exterior', brand: 'Asian Paints' },
                { specification: '2 coats putty + primer + 2 coats Premium Emulsion / Ace exterior', brand: 'Asian Paints / Berger / Dulux' },
                { specification: '2 coats putty + primer + 2 coats Royale / Apex weather coat', brand: 'Asian Paints / Berger / Dulux' },
            ),
        }),

        ...many('Electrical', 'MEP – Electrical', [
            'Main Electrical Panel', 'Distribution Board', 'MCB', 'RCCB', 'Wiring', 'Switches',
            'Sockets', 'Light Points', 'Fan Points', 'AC Points', 'Geyser Points', 'TV Points',
            'Data Points', 'Door Bell', 'Exhaust Fan Points', 'Refrigerator Point',
            'Washing Machine Point', 'Kitchen Appliance Points', 'External Lighting', 'Earthing',
            'Lightning Protection', 'Inverter Provision', 'Solar Provision',
        ], 'Nos', {
            brands: [...WIRE_BRANDS, ...SWITCH_BRANDS],
            packages: packages(
                { specification: 'Polycab / V-Guard wiring, GM / Lisha switches, DBs & MCBs included', brand: 'Polycab / GM' },
                { specification: 'Polycab / Finolex wiring, modular switches, AC & EV points as specified', brand: 'Polycab / Finolex' },
                { specification: 'Havells / Finolex wiring, Legrand / smart switches, dedicated AC & EV points', brand: 'Havells / Legrand' },
            ),
        }),

        ...many('Plumbing', 'MEP – Plumbing', [
            'Water Supply Lines', 'Hot Water Lines', 'Cold Water Lines', 'Drainage Lines',
            'Soil Pipes', 'Waste Pipes', 'Rainwater Pipes', 'Floor Traps', 'Cleanouts',
            'Water Tank', 'Underground Sump', 'Overhead Tank', 'Pumps', 'Valves',
            'Kitchen Plumbing', 'Bathroom Plumbing', 'Utility Plumbing',
        ], 'Rft', {
            brands: PIPE_BRANDS,
            packages: packages(
                { specification: 'CPVC Ashirwad/Astral, sump up to 6000 LTR', brand: 'Astral / Ashirvad' },
                { specification: 'CPVC Ashirwad/Astral, rainwater harvesting, sump up to 8000 LTR', brand: 'Astral / Ashirvad' },
                { specification: 'CPVC Ashirwad/Astral with MS tank structure, sump up to 10,000 LTR', brand: 'Astral / Ashirvad' },
            ),
        }),

        ...many('Bathroom / Sanitary', 'Sanitary & CP', [
            'WC', 'Wall-Mounted WC', 'Floor-Mounted WC', 'Indian Commode', 'Concealed Cistern',
            'Wash Basin', 'Basin Mixer', 'Shower', 'Health Faucet', 'Floor Trap',
            'Bathroom Accessories', 'Mirror', 'Shower Partition', 'Vanity', 'Geyser',
        ], 'Nos', {
            brands: [...SANITARY_STD, ...SANITARY_PREM, ...SANITARY_LUX],
            packages: packages(
                { specification: 'Up to ₹15,000 per bathroom, including floor-mounted WC / Indian commode', brand: 'CERA / Hindware / Parryware' },
                { specification: 'Up to ₹35,000 per bathroom, including wall-mounted WC with concealed flush tank', brand: 'Jaquar / Roca' },
                { specification: 'Kohler / TOTO / Grohe premium sanitary ware and CP fittings with wall-mounted WC and concealed cistern', brand: 'Kohler / TOTO / Grohe' },
            ),
        }),

        ...many('Kitchen', 'Kitchen Works', [
            'Kitchen Platform', 'Granite Countertop', 'Quartz Countertop', 'Kitchen Sink',
            'Sink Mixer', 'Backsplash', 'Utility Counter', 'Plumbing', 'Electrical Points',
            'Exhaust Provision', 'Gas Pipeline Provision',
        ], 'Sq.ft', {
            packages: packages(
                { specification: 'SS kitchen sink (18" x 16"), granite platform, standard mixer', brand: 'Standard SS' },
                { specification: 'SS or quartz sink (24" x 16"), granite up to premium rate, better mixer', brand: 'Hindware / Jaquar' },
                { specification: 'SS or Carysil sink, quartz/granite luxury counter, premium pull-out faucet', brand: 'Carysil / Kohler / Grohe' },
            ),
        }),

        ...many('Waterproofing', 'Waterproofing', [
            'Toilet Waterproofing', 'Terrace Waterproofing', 'Balcony Waterproofing',
            'Kitchen Waterproofing', 'Sump Waterproofing', 'Underground Waterproofing',
            'Expansion Joint Treatment',
        ], 'Sq.ft', {
            packages: packages(
                { specification: 'Cementitious waterproofing with Dr. Fixit', brand: 'Dr. Fixit' },
                { specification: 'Cementitious with Dr. Fixit + Asian Paints Damp Proof coat', brand: 'Dr. Fixit / Asian Paints' },
                { specification: 'Acrylic / PU waterproofing system', brand: 'Dr. Fixit / Premium PU' },
            ),
        }),

        ...many('False Ceiling', 'Ceilings', [
            'Gypsum Ceiling', 'POP Ceiling', 'Grid Ceiling', 'Cove Lighting',
            'Access Panels', 'Ceiling Painting', 'Decorative Ceiling',
        ], 'Sq.ft'),

        ...many('External Works', 'External', [
            'Compound Wall', 'Gate', 'Driveway', 'Parking Flooring', 'Granite Ramp',
            'External Tiles', 'Landscaping', 'Drainage', 'Rainwater Harvesting',
            'External Plumbing', 'External Electrical', 'Outdoor Lighting',
            'Name Plate', 'Letter Box',
        ], 'Sq.ft', {
            packages: packages(
                { specification: 'MS main gate with standard design, basic external finishes', material: 'MS' },
                { specification: 'Designer MS gate, granite ramp, rainwater harvesting', material: 'MS / Granite' },
                { specification: 'Premium custom gate, stone/tile cladding areas, decorative lighting', material: 'Custom / Stone' },
            ),
        }),

        ...many('Staircase & Railings', 'Staircase', [
            'Granite Staircase', 'Marble Staircase', 'Tile Staircase', 'MS Railing',
            'SS Railing', 'Glass Railing', 'Handrail', 'Balcony Railing',
        ], 'Rft', {
            packages: packages(
                { specification: 'Tandur / granite staircase with MS railing', material: 'Granite / MS' },
                { specification: 'Granite staircase with SS railing (folded staircase for duplex)', material: 'Granite / SS' },
                { specification: 'Folded granite staircase with glass railing', material: 'Granite / Glass' },
            ),
        }),

        ...many('Elevation', 'Elevation', [
            'Elevation Design', 'Exterior Cladding', 'Stone Cladding', 'Tile Cladding',
            'HPL Cladding', 'Texture Finish', 'Exterior Paint', 'MS Features',
            'Glass Features', 'Louvers', 'Decorative Lighting',
        ], 'Sq.ft', {
            packages: packages(
                { specification: 'Elevation as approved, basic grooves/bands, MS railing, basic lighting', material: 'Paint / MS' },
                { specification: 'Tile cladding features, SS railing, decorative elevation lighting', material: 'Tile / SS' },
                { specification: 'Stone / large-format cladding, glass railing, decorative lighting', material: 'Stone / Glass' },
            ),
        }),

        ...many('Miscellaneous', 'General', [
            'Civil Modifications', 'Core Cutting', 'Debris Removal', 'Scaffolding',
            'Transportation', 'Labour', 'Equipment', 'Cleaning', 'Final Handover', 'Other Works',
        ], 'LS'),
    ].filter((row, index, list) => {
        const key = `${row.category}|${row.name}`
        return list.findIndex((itemRow) => `${itemRow.category}|${itemRow.name}` === key) === index
    })
}

const FLOORS = ['Basement', 'Ground Floor', 'First Floor', 'Second Floor', 'Third Floor', 'Terrace', 'External Works']
const ROOMS = ['Living Room', 'Bedroom', 'Kitchen', 'Dining', 'Bathroom', 'Utility', 'Balcony', 'Lobby', 'Staircase', 'Terrace', 'Parking', 'External Area', 'Whole Floor']
const UNITS = ['Sq.ft', 'Sq.m', 'Rft', 'Rm', 'Cu.ft', 'Cu.m', 'Kg', 'Ton', 'Nos', 'Set', 'Pair', 'LS']
const PROJECT_TYPES = ['Residential', 'Commercial', 'G+1 Residential', 'G+2 Residential', 'G+3 Residential', 'Villa', 'Apartment', 'Interior + Civil', 'Renovation']
const PACKAGES = ['standard', 'premium', 'luxury']
const ITEM_STATUS = ['included', 'optional', 'excluded']
const QUOTE_STATUS = ['draft', 'sent', 'approved', 'rejected', 'negotiation']

const DEFAULT_PAYMENTS = [
    { name: 'Booking / Advance', percent: 10 },
    { name: 'Foundation', percent: 15 },
    { name: 'Plinth', percent: 10 },
    { name: 'RCC Structure', percent: 20 },
    { name: 'Brickwork & Plastering', percent: 15 },
    { name: 'Flooring & MEP', percent: 15 },
    { name: 'Painting & Finishing', percent: 10 },
    { name: 'Final Handover', percent: 5 },
]

const DEFAULT_TERMS = {
    inclusions: 'Works and materials listed as Included in this BOQ, site supervision, and stage-wise quality checks as per the selected package.',
    exclusions: 'Government fees, statutory deposits, extra items not listed, furniture, appliances, and any work marked Excluded or not selected as Optional.',
    specifications: 'Materials, brands and finishes follow the selected Standard / Premium / Luxury package unless an item is customised in this BOQ.',
    timeline: 'Project duration shall be confirmed after drawings, soil data and statutory approvals. Working days exclude monsoon stoppages and client-side delays.',
    paymentScheduleNote: 'Payments are due as per the schedule below. Work at a stage starts after clearance of the previous stage payment.',
    warranty: 'Structural warranty as per package. Waterproofing and finishing warranties as specified in the BOQ / agreement.',
    clientResponsibilities: 'Timely decisions, site access, statutory documents, electricity/water for construction, and stage payments.',
    additionalConditions: 'Rates are for the described specification. Extra items, design changes and wastage beyond stated percentages will be charged extra.',
    priceValidity: 'This quotation is valid until the date shown, after which rates may be revised.',
}

module.exports = {
    money,
    buildConstructionCatalog,
    FLOORS,
    ROOMS,
    UNITS,
    PROJECT_TYPES,
    PACKAGES,
    ITEM_STATUS,
    QUOTE_STATUS,
    DEFAULT_PAYMENTS,
    DEFAULT_TERMS,
}
