const money = (n) => Math.round((Number(n) || 0) * 100) / 100

const pkg = (spec, extra = {}) => ({
    specification: spec,
    brand: extra.brand || '',
    material: extra.material || '',
    model: extra.model || '',
    finish: extra.finish || '',
    hardware: extra.hardware || '',
    thickness: extra.thickness || '',
    colour: extra.colour || '',
    size: extra.size || '',
    materialRate: money(extra.materialRate || 0),
    labourRate: money(extra.labourRate || 0),
})

const packages = (baseMat, baseLab, specs) => ({
    standard: pkg(specs.standard, {
        material: specs.stdMaterial || 'MR Grade Plywood',
        finish: specs.stdFinish || 'Laminate',
        hardware: specs.stdHardware || 'Standard',
        brand: specs.stdBrand || '',
        thickness: specs.thickness || '18mm',
        materialRate: baseMat,
        labourRate: baseLab,
    }),
    premium: pkg(specs.premium, {
        material: specs.premMaterial || 'BWR Grade Plywood',
        finish: specs.premFinish || 'Acrylic',
        hardware: specs.premHardware || 'Hettich',
        brand: specs.premBrand || '',
        thickness: specs.thickness || '18mm',
        materialRate: money(baseMat * 1.35),
        labourRate: money(baseLab * 1.25),
    }),
    luxury: pkg(specs.luxury, {
        material: specs.luxMaterial || 'BWP Grade Plywood',
        finish: specs.luxFinish || 'PU / Veneer',
        hardware: specs.luxHardware || 'Blum / Häfele',
        brand: specs.luxBrand || '',
        thickness: specs.luxThickness || specs.thickness || '18mm',
        materialRate: money(baseMat * 1.8),
        labourRate: money(baseLab * 1.5),
    }),
})

const item = (category, name, unit, baseMat, baseLab, specs = {}, extra = {}) => ({
    category,
    name,
    description: extra.description || '',
    unit,
    materials: extra.materials || ['MR Grade Plywood', 'BWR Grade Plywood', 'BWP Grade Plywood', 'MDF', 'HDHMR', 'Solid Wood'],
    brands: extra.brands || ['Century', 'Greenply', 'Kitply', 'Sonear', 'Merino', 'Other'],
    finishes: extra.finishes || ['Laminate', 'Acrylic', 'PU', 'Veneer', 'Membrane', 'Glass'],
    hardware: extra.hardware || ['Standard', 'Hettich', 'Häfele', 'Blum'],
    packages: packages(baseMat, baseLab, {
        standard: specs.standard || `Standard ${name}`,
        premium: specs.premium || `Premium ${name}`,
        luxury: specs.luxury || `Luxury ${name}`,
        ...specs,
    }),
    active: true,
})

const DEFAULT_PAYMENTS = [
    { name: 'Booking / Design Advance', percent: 20 },
    { name: 'Design Freeze & Material Order', percent: 30 },
    { name: 'Carpentry / Site Execution', percent: 30 },
    { name: 'Installation & Finishing', percent: 15 },
    { name: 'Handover', percent: 5 },
]

const DEFAULT_TERMS = {
    paymentSchedule: '20% booking, 30% on design freeze / material order, 30% during carpentry, 15% on installation, 5% on handover.',
    materialSpecifications: 'Materials, brands, hardware and finishes as per the selected Standard / Premium / Luxury package unless upgraded in the BOQ.',
    warranty: '1 year workmanship warranty. Brand warranties as per manufacturer terms. Does not cover misuse, water seepage or client-supplied materials.',
    projectTimeline: 'Typical interior execution 45–90 days from design freeze, subject to site readiness, material lead times and client decisions.',
    designRevisions: 'Two design revision cycles included. Additional revisions billed extra.',
    scopeOfWork: 'Scope is limited to items marked Included in this BOQ. Optional items are quoted separately and added only if selected.',
    exclusions: 'Civil structural work, plumbing/electrical hidden points beyond quoted BOQ, loose furniture not listed, appliances, furnishings unless specified, statutory fees.',
    clientResponsibilities: 'Timely decisions, site access, power/water for execution, approvals, and stage payments as scheduled.',
    priceValidity: 'This quotation is valid for 30 days from the quotation date.',
    gst: 'GST extra as applicable at the rate shown in this quotation.',
    variation: 'Additional work, design changes after freeze, or quantity variation will be billed at prevailing rates.',
}

const INTERIOR_LIBRARIES = {
    materialTypes: ['MR Grade Plywood', 'BWR Grade Plywood', 'BWP Grade Plywood', 'MDF', 'HDHMR', 'Bison Panel', 'Solid Wood', 'Teak', 'Glass', 'Gypsum', 'POP', 'PVC', 'WPC', 'Quartz', 'Granite', 'Corian'],
    brands: ['Century', 'Greenply', 'Kitply', 'Sonear', 'Merino', 'Greenlam', 'Asian Paints', 'Berger', 'Jaquar', 'Kohler', 'Häfele', 'Hettich', 'Blum', 'Other'],
    hardwareBrands: ['Standard', 'Hettich', 'Häfele', 'Blum', 'EBCO', 'Godrej'],
    finishes: ['Laminate', 'Acrylic', 'PU', 'Veneer', 'Membrane', 'Glass', 'Duco', 'Texture Paint'],
    thicknesses: ['6mm', '8mm', '12mm', '16mm', '18mm', '25mm'],
    colours: ['As per approved shade', 'White', 'Walnut', 'Oak', 'Grey', 'Black', 'Custom'],
}

function buildInteriorCatalog() {
    return [
        item('Living Room', 'TV Unit', 'Sq.ft', 420, 180, {
            standard: 'TV unit in MR plywood with laminate finish, standard hardware',
            premium: 'TV unit in BWR plywood with acrylic finish, Hettich hardware',
            luxury: 'Designer TV unit in BWP plywood with PU/veneer, Blum/Häfele',
        }),
        item('Living Room', 'False Ceiling', 'Sq.ft', 95, 70, {
            standard: 'Gypsum false ceiling, basic cove',
            premium: 'Gypsum + POP design with cove lighting provision',
            luxury: 'Designer gypsum/POP ceiling with layered coves',
            stdMaterial: 'Gypsum', premMaterial: 'Gypsum / POP', luxMaterial: 'Gypsum / POP',
            stdFinish: 'Emulsion', premFinish: 'Premium emulsion', luxFinish: 'Luxury finish',
        }, { materials: ['Gypsum', 'POP', 'PVC'], brands: ['Saint-Gobain', 'USG Boral', 'Other'] }),
        item('Living Room', 'Wall Panelling', 'Sq.ft', 280, 140, {
            standard: 'Laminate wall panelling on MR plywood',
            premium: 'Acrylic / veneer panelling on BWR plywood',
            luxury: 'PU / veneer designer panelling on BWP plywood',
        }),
        item('Living Room', 'Sofa', 'Set', 28000, 4000, {
            standard: 'Fabric sofa, standard foam',
            premium: 'Premium fabric / leatherette sofa',
            luxury: 'Designer sofa, high-density foam / leather',
            stdMaterial: 'Fabric', premMaterial: 'Fabric / Leatherette', luxMaterial: 'Leather / Premium fabric',
        }, { materials: ['Fabric', 'Leatherette', 'Leather'], brands: ['Local', 'Wakefit', 'Godrej Interio', 'Other'] }),
        item('Living Room', 'Center Table', 'Nos', 6500, 800, {
            standard: 'Engineered wood center table',
            premium: 'Veneer / glass center table',
            luxury: 'Solid wood / designer stone top table',
        }),
        item('Living Room', 'Curtains', 'R.ft', 220, 60, {
            standard: 'Blackout curtains, basic track',
            premium: 'Premium fabric curtains with motorised option provision',
            luxury: 'Designer drapes with layered sheers',
            stdMaterial: 'Polyester', premMaterial: 'Premium fabric', luxMaterial: 'Imported fabric',
        }, { materials: ['Polyester', 'Cotton', 'Linen', 'Velvet'] }),
        item('Living Room', 'TV Back Panel', 'Sq.ft', 360, 160),
        item('Living Room', 'Display Unit', 'Sq.ft', 400, 170),
        item('Living Room', 'Lighting', 'Nos', 850, 250, {
            standard: 'LED downlights / basic profile',
            premium: 'Decorative + profile lighting',
            luxury: 'Designer lighting with dimming',
            stdMaterial: 'LED', premMaterial: 'LED', luxMaterial: 'LED / Imported',
            stdBrand: 'Syska / Philips', premBrand: 'Philips / Havells', luxBrand: 'Philips / Lutron',
        }, { materials: ['LED'], brands: ['Philips', 'Havells', 'Syska', 'Wipro', 'Other'] }),
        item('Living Room', 'Electrical Points', 'Nos', 180, 220, {
            standard: 'Additional points with standard switches',
            premium: 'Modular switches, concealed piping',
            luxury: 'Premium modular / smart switches',
            stdBrand: 'Anchor / GM', premBrand: 'Legrand / GM', luxBrand: 'Legrand / Schneider',
        }, { brands: ['GM', 'Legrand', 'Anchor', 'Schneider'] }),
        item('Living Room', 'Painting', 'Sq.ft', 18, 14, {
            standard: 'Tractor emulsion',
            premium: 'Premium emulsion',
            luxury: 'Royale / luxury finish',
            stdBrand: 'Asian Paints', premBrand: 'Asian Paints', luxBrand: 'Asian Paints',
            stdMaterial: 'Emulsion', premMaterial: 'Premium emulsion', luxMaterial: 'Royale / Luxury',
        }, { brands: ['Asian Paints', 'Berger', 'Dulux'] }),
        item('Living Room', 'Décor', 'Lump Sum', 8000, 1500, {
            standard: 'Basic décor accessories',
            premium: 'Curated décor set',
            luxury: 'Designer décor package',
        }),

        item('Bedroom', 'Wardrobe', 'Sq.ft', 480, 200, {
            standard: 'Sliding/hinged wardrobe, MR + laminate, standard channels',
            premium: 'BWR + acrylic, soft-close Hettich',
            luxury: 'BWP + PU/veneer, Blum/Häfele internals',
        }),
        item('Bedroom', 'Bed', 'Nos', 18000, 2500, {
            standard: 'Plywood bed with laminate',
            premium: 'Storage bed, acrylic/veneer',
            luxury: 'Designer upholstered / veneer bed',
        }),
        item('Bedroom', 'Bedside Tables', 'Pair', 4200, 700),
        item('Bedroom', 'Headboard', 'Sq.ft', 320, 140),
        item('Bedroom', 'Study Table', 'Sq.ft', 380, 160),
        item('Bedroom', 'Dressing Unit', 'Sq.ft', 420, 180),
        item('Bedroom', 'False Ceiling', 'Sq.ft', 95, 70, {
            standard: 'Gypsum false ceiling',
            premium: 'Gypsum with cove lighting provision',
            luxury: 'Designer bedroom ceiling',
            stdMaterial: 'Gypsum', premMaterial: 'Gypsum / POP', luxMaterial: 'Gypsum / POP',
        }),
        item('Bedroom', 'Wall Panelling', 'Sq.ft', 280, 140),
        item('Bedroom', 'Curtains', 'R.ft', 220, 60),
        item('Bedroom', 'Lighting', 'Nos', 750, 220),
        item('Bedroom', 'Electrical Points', 'Nos', 180, 220),

        item('Modular Kitchen', 'Base Cabinets', 'R.ft', 1450, 420, {
            standard: 'MR carcass, laminate shutters, standard baskets',
            premium: 'BWR carcass, acrylic shutters, Hettich tandem',
            luxury: 'BWP carcass, PU/glass shutters, Blum tandem',
        }),
        item('Modular Kitchen', 'Wall Cabinets', 'R.ft', 1250, 380),
        item('Modular Kitchen', 'Tall Units', 'R.ft', 1650, 450),
        item('Modular Kitchen', 'Overhead Cabinets', 'R.ft', 1200, 360),
        item('Modular Kitchen', 'Island Unit', 'R.ft', 1850, 520),
        item('Modular Kitchen', 'Countertop', 'Sq.ft', 280, 90, {
            standard: 'Granite up to specified rate',
            premium: 'Quartz countertop',
            luxury: 'Premium quartz / sintered stone',
            stdMaterial: 'Granite', premMaterial: 'Quartz', luxMaterial: 'Quartz / Sintered',
            stdFinish: 'Polished', premFinish: 'Polished', luxFinish: 'Honed / Polished',
        }, { materials: ['Granite', 'Quartz', 'Corian', 'Sintered stone'] }),
        item('Modular Kitchen', 'Backsplash', 'Sq.ft', 95, 55, {
            standard: 'Ceramic tiles',
            premium: 'Designer tiles / glass',
            luxury: 'Stone / large-format cladding',
        }),
        item('Modular Kitchen', 'Kitchen Sink', 'Nos', 2800, 400, {
            standard: 'SS sink up to specified budget',
            premium: 'SS / quartz sink',
            luxury: 'Carysil / premium sink',
            stdBrand: 'Local / Nirali', premBrand: 'Nirali / Carysil', luxBrand: 'Carysil / Franke',
        }),
        item('Modular Kitchen', 'Faucet', 'Nos', 1800, 250, {
            standard: 'Standard CP faucet',
            premium: 'Jaquar / equivalent',
            luxury: 'Grohe / Kohler',
            stdBrand: 'Local', premBrand: 'Jaquar', luxBrand: 'Grohe / Kohler',
        }),
        item('Modular Kitchen', 'Hardware', 'Set', 4500, 0, {
            standard: 'Standard kitchen hardware kit',
            premium: 'Hettich hardware kit',
            luxury: 'Blum / Häfele hardware kit',
        }),
        item('Modular Kitchen', 'Soft-Close Channels', 'Set', 2200, 200),
        item('Modular Kitchen', 'Hinges', 'Set', 1600, 150),
        item('Modular Kitchen', 'Basket Accessories', 'Set', 3500, 250),
        item('Modular Kitchen', 'Profile Lighting', 'R.ft', 280, 80),

        item('Puja Room', 'Puja Unit', 'Sq.ft', 520, 210, {
            standard: 'Teak-look laminate puja unit',
            premium: 'Teak veneer puja unit',
            luxury: 'Solid teak / PU puja unit',
            stdMaterial: 'MR + Laminate', premMaterial: 'BWR + Veneer', luxMaterial: 'Teak / PU',
        }),
        item('Puja Room', 'Back Panel', 'Sq.ft', 340, 150),
        item('Puja Room', 'Storage', 'Sq.ft', 380, 160),
        item('Puja Room', 'Lighting', 'Nos', 650, 200),
        item('Puja Room', 'Ceiling', 'Sq.ft', 110, 75),
        item('Puja Room', 'Décor', 'Lump Sum', 5000, 800),

        item('Dining Area', 'Crockery Unit', 'Sq.ft', 430, 180),
        item('Dining Area', 'Dining Table', 'Nos', 14000, 1800, {
            standard: 'Engineered wood dining table',
            premium: 'Veneer / glass dining table',
            luxury: 'Solid wood / stone dining table',
        }),
        item('Dining Area', 'Chairs', 'Nos', 3200, 400),
        item('Dining Area', 'Wall Panelling', 'Sq.ft', 280, 140),
        item('Dining Area', 'False Ceiling', 'Sq.ft', 95, 70),
        item('Dining Area', 'Lighting', 'Nos', 900, 250),

        item('Bathroom', 'Vanity', 'R.ft', 980, 320, {
            standard: 'MR + laminate vanity, standard counter',
            premium: 'BWR + acrylic vanity, quartz top',
            luxury: 'BWP + PU vanity, premium stone top',
        }),
        item('Bathroom', 'Mirror', 'Sq.ft', 220, 80),
        item('Bathroom', 'Shower Partition', 'Sq.ft', 380, 140, {
            standard: 'Aluminium + clear glass',
            premium: 'SS + 8mm glass',
            luxury: 'Black profile / 10mm glass',
            stdMaterial: 'Aluminium + Glass', premMaterial: 'SS + Glass', luxMaterial: 'Profile + Toughened glass',
        }),
        item('Bathroom', 'Sanitary Ware', 'Set', 12000, 1800, {
            standard: 'CERA / Hindware range',
            premium: 'Jaquar / Roca',
            luxury: 'Kohler / TOTO / Grohe',
            stdBrand: 'CERA / Hindware', premBrand: 'Jaquar', luxBrand: 'Kohler / TOTO',
        }),
        item('Bathroom', 'CP Fittings', 'Set', 8500, 900, {
            standard: 'Standard CP set',
            premium: 'Jaquar CP set',
            luxury: 'Grohe / Kohler CP set',
        }),
        item('Bathroom', 'Accessories', 'Set', 2200, 350),
        item('Bathroom', 'Lighting', 'Nos', 650, 180),

        item('Utility', 'Utility Cabinets', 'R.ft', 980, 300),
        item('Utility', 'Washing Machine Unit', 'Nos', 6500, 1200),
        item('Utility', 'Storage', 'Sq.ft', 360, 150),
        item('Utility', 'Countertop', 'Sq.ft', 180, 70, {
            standard: 'Granite',
            premium: 'Quartz',
            luxury: 'Premium quartz',
            stdMaterial: 'Granite', premMaterial: 'Quartz', luxMaterial: 'Quartz',
        }),
        item('Utility', 'Sink', 'Nos', 2200, 350),
        item('Utility', 'Plumbing', 'Lump Sum', 4500, 3500),

        item('Common / General Works', 'False Ceiling', 'Sq.ft', 95, 70),
        item('Common / General Works', 'Electrical', 'Lump Sum', 18000, 12000, {
            standard: 'Additional interior electrical as per layout',
            premium: 'Enhanced points + DB review',
            luxury: 'Smart-ready electrical package',
        }),
        item('Common / General Works', 'Lighting', 'Nos', 750, 220),
        item('Common / General Works', 'Painting', 'Sq.ft', 18, 14),
        item('Common / General Works', 'Flooring', 'Sq.ft', 95, 45, {
            standard: 'Vitrified tiles up to specified rate',
            premium: 'Premium tiles / wooden look',
            luxury: 'Imported / large format / wood',
            stdMaterial: 'Vitrified', premMaterial: 'Premium vitrified', luxMaterial: 'Imported / Wood',
        }),
        item('Common / General Works', 'Wall Panelling', 'Sq.ft', 280, 140),
        item('Common / General Works', 'Doors', 'Nos', 8500, 1800, {
            standard: 'Flush / laminate door',
            premium: 'Membrane / veneer door',
            luxury: 'Teak / designer door',
        }),
        item('Common / General Works', 'Hardware', 'Set', 2800, 0),
        item('Common / General Works', 'Curtains', 'R.ft', 220, 60),
        item('Common / General Works', 'Blinds', 'Sq.ft', 85, 35),
        item('Common / General Works', 'Furniture', 'Lump Sum', 15000, 2500),
        item('Common / General Works', 'Décor', 'Lump Sum', 8000, 1200),
        item('Common / General Works', 'Glass Work', 'Sq.ft', 260, 90),
        item('Common / General Works', 'Civil Modification', 'Lump Sum', 8000, 6000),
    ]
}

module.exports = {
    buildInteriorCatalog,
    DEFAULT_PAYMENTS,
    DEFAULT_TERMS,
    INTERIOR_LIBRARIES,
}
