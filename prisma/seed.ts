/* eslint-disable no-console */
/**
 * Seed data for Rafid.
 *
 * DEMO ACCOUNTS (development only — change or remove before production):
 *   Admin     admin@rafid.test      Admin#2026
 *   Buyer     buyer@rafid.test      Buyer#2026
 *   Supplier  supplier@rafid.test   Supplier#2026   (Nile Polymer Industries — Premium, verified)
 *   Supplier  pending@rafid.test    Supplier#2026   (Delta Weave Textiles — awaiting admin approval)
 *   Supplier  free@rafid.test       Supplier#2026   (Sinai Stone & Marble — Free plan)
 *   Expert    expert@rafid.test       Expert#2026     (Eng. Hany Abdelaziz — approved, verified)
 * Every other seeded supplier account uses Supplier#2026; every other expert account uses Expert#2026.
 *
 * Company names below are fictional.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { applyUpgrade } from "./rafid-data";

const db = new PrismaClient();

const CATEGORIES: [string, string, string, string][] = [
  ["textiles-garments", "Textiles & Garments", "shirt", "Spinning, weaving, knitting, dyeing and ready-made garments."],
  ["food-beverage", "Food & Beverage Manufacturing", "cup", "Processed foods, beverages, confectionery and private-label production."],
  ["chemicals-petrochemicals", "Chemicals & Petrochemicals", "flask", "Industrial chemicals, petrochemical derivatives, paints and coatings."],
  ["plastics-rubber", "Plastics & Rubber", "cube", "Injection and blow moulding, films, pipes and rubber components."],
  ["metal-steel", "Metal & Steel Manufacturing", "beam", "Steel structures, sheet metal, castings, forgings and fabrication."],
  ["construction-materials", "Construction Materials", "brick", "Cement, ceramics, marble, granite, insulation and building products."],
  ["furniture-woodworking", "Furniture & Woodworking", "chair", "Residential, office and hospitality furniture; joinery and panels."],
  ["packaging-printing", "Packaging & Printing", "box", "Corrugated cartons, flexible packaging, labels and commercial print."],
  ["electronics-electrical", "Electronics & Electrical Equipment", "bolt", "Cables, switchgear, lighting, panels and electronic assemblies."],
  ["automotive-spare-parts", "Automotive & Spare Parts", "gear", "Vehicle components, filters, batteries and aftermarket parts."],
  ["pharma-medical", "Pharmaceuticals & Medical Supplies", "cross", "Generic pharmaceuticals, disposables and medical consumables."],
  ["paper-products", "Paper & Paper Products", "sheet", "Paper rolls, tissue, paperboard and converted paper products."],
  ["agri-food-processing-equipment", "Agricultural & Food Processing Equipment", "tractor", "Farm machinery, irrigation, and food processing lines."],
  ["industrial-machinery", "Industrial Machinery", "cog", "Production lines, CNC machining, pumps, compressors and tooling."],
  ["raw-materials", "Raw Materials", "ore", "Minerals, cotton, metals, resins and primary industrial inputs."],
  ["other-manufacturing", "Other Manufacturing Industries", "factory", "Specialised manufacturing not covered by other categories."],
];

const PLANS = [
  {
    code: "FREE", name: "Free", priceMonthly: 0, priceYearly: 0, maxListings: 5, categoryLeads: false, analytics: false, gallery: false, searchBoost: 0, featuredEligible: false, sortOrder: 0,
    features: ["Company profile in the directory", "Up to 5 product listings", "Direct RFQs and buyer inquiries", "Verification badge after review"],
  },
  {
    code: "GROWTH", name: "Growth", priceMonthly: 1500, priceYearly: 15000, maxListings: 50, categoryLeads: true, analytics: true, gallery: true, searchBoost: 1, featuredEligible: false, sortOrder: 1,
    features: ["Everything in Free", "Up to 50 product listings", "RFQ leads from your whole industry", "Profile & listing analytics", "Factory photo gallery", "Higher ranking in search"],
  },
  {
    code: "PREMIUM", name: "Premium", priceMonthly: 4000, priceYearly: 40000, maxListings: -1, categoryLeads: true, analytics: true, gallery: true, searchBoost: 2, featuredEligible: true, sortOrder: 2,
    features: ["Everything in Growth", "Unlimited product listings", "Eligible for homepage featured placement", "Top ranking in search results", "Premium profile badge"],
  },
];

type SeedListing = {
  title: string; type?: "PRODUCT" | "SERVICE"; desc: string; specs: [string, string][]; price?: [number, number | null, string]; moq?: [number, string]; lead?: number; caps?: string;
};
type SeedSupplier = {
  email: string; owner: string; name: string; slug: string; tagline: string; cat: string; type: string; gov: string; city: string; year: number; employees: string;
  desc: string; caps: string[]; products: string[]; certs: string; markets: string; moq?: [number, string]; plan: "FREE" | "GROWTH" | "PREMIUM";
  status?: "APPROVED" | "PENDING"; verified?: boolean; featured?: boolean; listings: SeedListing[]; daysAgo: number;
};

const SUPPLIERS: SeedSupplier[] = [
  {
    email: "supplier@rafid.test", owner: "Karim Adel", name: "Nile Polymer Industries", slug: "nile-polymer-industries", tagline: "Injection-moulded and blow-moulded plastics since 1998",
    cat: "plastics-rubber", type: "MANUFACTURER", gov: "Sharqia", city: "10th of Ramadan City", year: 1998, employees: "201-500", plan: "PREMIUM", verified: true, featured: true, daysAgo: 400,
    desc: "Nile Polymer Industries runs 46 injection-moulding and 12 blow-moulding machines across two plants in 10th of Ramadan City. We produce household containers, industrial crates, closures and custom technical parts for FMCG, agriculture and automotive customers in Egypt, the Gulf and East Africa. In-house mould design and maintenance keeps lead times short for new tooling.",
    caps: ["Injection moulding 80–1,200 tonnes", "Extrusion blow moulding up to 220 L", "In-house mould design and repair", "Pad printing and in-mould labelling", "Food-grade PP and HDPE production"],
    products: ["Plastic crates and pallets", "HDPE jerrycans and drums", "Closures and caps", "Custom technical parts"],
    certs: "ISO 9001:2015, ISO 14001, Food Contact (EU 10/2011)", markets: "Saudi Arabia, UAE, Kenya, Sudan", moq: [1000, "pieces"],
    listings: [
      { title: "Stackable HDPE Vegetable Crate 600×400 mm", desc: "Ventilated, stackable crate for fruit and vegetable handling, cold storage and retail display. UV-stabilised HDPE, reinforced corners, colour and logo customisation available.", specs: [["Material", "Virgin HDPE, UV-stabilised"], ["Dimensions", "600 × 400 × 250 mm"], ["Load capacity", "25 kg (static stack 500 kg)"], ["Colours", "Green, blue, black, custom"]], price: [95, 120, "piece"], moq: [500, "pieces"], lead: 14 },
      { title: "20 L HDPE Jerrycan, UN-Certified", desc: "UN-certified jerrycan for chemicals, lubricants and edible oils. Tamper-evident 61 mm cap, ergonomic handle and graduated level window.", specs: [["Capacity", "20 L"], ["Weight", "1,000 g"], ["Neck", "DIN 61 mm"], ["Certification", "UN 3H1/Y1.6/150"]], price: [48, null, "piece"], moq: [2000, "pieces"], lead: 10 },
      { title: "Custom Injection Moulding Service", type: "SERVICE", desc: "Turnkey injection moulding from your drawings or samples: DFM review, mould design, T1 samples, and serial production. Suitable for technical, automotive and appliance parts.", specs: [["Clamping force", "80 – 1,200 tonnes"], ["Shot weight", "up to 4.5 kg"], ["Materials", "PP, HDPE, ABS, PA6, PC, POM"], ["Tool lead time", "4 – 8 weeks"]], moq: [5000, "pieces"], lead: 45, caps: "DFM and mould-flow analysis\nT1 samples within 6 weeks\nPPAP documentation on request" },
      { title: "28 mm PCO Beverage Closure", desc: "Lightweight PCO 1881 closure with tamper band for water and carbonated soft drinks. Food-contact compliant, available in custom colours.", specs: [["Neck finish", "PCO 1881"], ["Weight", "2.1 g"], ["Material", "HDPE"], ["Packing", "Cartons of 5,000"]], price: [0.35, 0.42, "piece"], moq: [100000, "pieces"], lead: 21 },
    ],
  },
  {
    email: "steel@rafid.test", owner: "Hossam Fawzy", name: "Suez Gulf Steel Structures", slug: "suez-gulf-steel-structures", tagline: "Pre-engineered buildings and heavy steel fabrication",
    cat: "metal-steel", type: "FACTORY", gov: "Suez", city: "Ain Sokhna", year: 2006, employees: "501-1000", plan: "PREMIUM", verified: true, featured: true, daysAgo: 380,
    desc: "Fabricator of pre-engineered steel buildings, heavy structural steel and process-plant steelwork with 36,000 tonnes of annual capacity at Ain Sokhna. Automated beam lines, submerged-arc welding and an in-house galvanising partner let us deliver warehouses, factories and logistics hubs on tight schedules.",
    caps: ["36,000 t/year fabrication capacity", "CNC beam drilling and plasma cutting", "Submerged-arc and MIG welding", "Shot blasting and industrial painting", "Design-and-build for PEB warehouses"],
    products: ["Pre-engineered buildings", "Structural steel", "Steel platforms and mezzanines", "Pipe racks"],
    certs: "ISO 9001:2015, ISO 3834-2, EN 1090 EXC3", markets: "Saudi Arabia, Libya, Iraq", moq: [20, "tons"],
    listings: [
      { title: "Pre-Engineered Steel Warehouse Building", type: "SERVICE", desc: "Design, fabrication and erection of clear-span warehouse and factory buildings up to 90 m span. Includes cladding, insulation, doors and skylights.", specs: [["Clear span", "up to 90 m"], ["Eave height", "6 – 20 m"], ["Design code", "AISC / Egyptian Code"], ["Coating", "Epoxy or hot-dip galvanised"]], price: [42000, 55000, "ton"], moq: [20, "tons"], lead: 60 },
      { title: "Fabricated Steel Mezzanine Floor", desc: "Bolted steel mezzanine for warehouses and production halls with chequer-plate or grating deck, staircase and handrails.", specs: [["Load rating", "250 – 1,000 kg/m²"], ["Deck", "Chequer plate or grating"], ["Finish", "Powder coated"]], moq: [100, "sq. meters"], lead: 30 },
      { title: "Hot-Rolled Steel Pipe Rack Modules", desc: "Pre-assembled pipe rack modules for petrochemical and process plants, fabricated and trial-assembled in our yard.", specs: [["Steel grade", "S275 / S355"], ["Weld inspection", "UT / MT, 100% on critical joints"], ["Max module", "24 m × 6 m"]], moq: [50, "tons"], lead: 75 },
    ],
  },
  {
    email: "textiles@rafid.test", owner: "Mona Saber", name: "Mahalla Cotton Mills", slug: "mahalla-cotton-mills", tagline: "Egyptian cotton yarn, fabrics and home textiles",
    cat: "textiles-garments", type: "MANUFACTURER", gov: "Gharbia", city: "El Mahalla El Kubra", year: 1979, employees: "1000+", plan: "PREMIUM", verified: true, featured: true, daysAgo: 360,
    desc: "Vertically integrated mill spinning long- and extra-long-staple Egyptian cotton into combed yarns, woven fabrics and finished home textiles. Our dye house and finishing lines serve hotel, retail and private-label customers in Europe and the Middle East.",
    caps: ["Ring and compact spinning Ne 20–120", "Air-jet weaving, 320 cm width", "Reactive and vat dyeing", "Cut-and-sew for bedding and towels", "Private label and custom packaging"],
    products: ["Combed cotton yarn", "Percale and sateen fabrics", "Hotel bed linen", "Terry towels"],
    certs: "OEKO-TEX Standard 100, Cotton Egypt Association licence, BSCI", markets: "Germany, Italy, UK, UAE", moq: [500, "kg"],
    listings: [
      { title: "Egyptian Giza Cotton Combed Yarn Ne 60/1", desc: "Compact-spun combed yarn from Giza extra-long-staple cotton for premium shirting and bed linen. Low hairiness, high strength.", specs: [["Count", "Ne 60/1 compact"], ["Fibre", "Giza 86 / Giza 94"], ["Twist", "Weaving or knitting"], ["Packing", "Cones, 1.89 kg"]], price: [310, 360, "kg"], moq: [1000, "kg"], lead: 21 },
      { title: "400 Thread-Count Sateen Hotel Bed Sheet Set", desc: "Hotel-grade sateen bed sheets in 100% Egyptian cotton, made to your sizes with embroidered or printed branding.", specs: [["Thread count", "400 TC"], ["Weave", "Sateen 1×4"], ["Sizes", "Single, double, king, custom"], ["Colours", "White, ivory, custom dyed"]], price: [1150, 1600, "set"], moq: [200, "sets"], lead: 35 },
      { title: "Terry Bath Towel 600 GSM", desc: "Zero-twist terry bath towel woven from combed Egyptian cotton. Dobby border, custom logo jacquard available.", specs: [["Weight", "600 g/m²"], ["Size", "70 × 140 cm"], ["Construction", "Zero twist pile"]], price: [210, 260, "piece"], moq: [500, "pieces"], lead: 30 },
    ],
  },
  {
    email: "food@rafid.test", owner: "Tarek Mansour", name: "Delta Fresh Foods", slug: "delta-fresh-foods", tagline: "Frozen vegetables, fruit pulps and private-label food",
    cat: "food-beverage", type: "MANUFACTURER", gov: "Beheira", city: "Wadi El Natrun", year: 2009, employees: "201-500", plan: "GROWTH", verified: true, daysAgo: 300,
    desc: "IQF frozen vegetable and fruit processor located next to our contract farms in Beheira. We pack frozen molokhia, okra, peas, strawberries and mango pulp for retailers, food service and private-label brands.",
    caps: ["IQF tunnel freezing, 12 t/hour", "Aseptic fruit pulp line", "Retail and catering pack formats", "Private-label artwork and packing", "Cold store 4,000 pallets"],
    products: ["Frozen vegetables", "Frozen strawberries", "Mango and guava pulp", "Private-label frozen meals"],
    certs: "FSSC 22000, BRCGS Food, Halal", markets: "Saudi Arabia, Netherlands, Kuwait", moq: [1, "tons"],
    listings: [
      { title: "IQF Frozen Strawberries, Grade A", desc: "Individually quick-frozen whole strawberries from Egyptian Festival and Fortuna varieties, calibrated and metal-detected.", specs: [["Calibre", "25–35 mm"], ["Brix", "≥ 7"], ["Packing", "10 kg cartons or 1 t totes"], ["Shelf life", "24 months at −18 °C"]], price: [62000, 70000, "ton"], moq: [20, "tons"], lead: 20 },
      { title: "Frozen Molokhia 400 g Retail Pack", desc: "Minced molokhia frozen within hours of harvest. Ready-to-cook retail pack, custom private-label printing available.", specs: [["Pack size", "400 g"], ["Cartons", "20 packs"], ["Storage", "−18 °C"]], price: [24, 28, "pack"], moq: [5000, "packs"], lead: 14 },
      { title: "Private-Label Frozen Food Production", type: "SERVICE", desc: "We produce frozen vegetables and ready-to-cook products under your brand, from recipe and packaging development to export documentation.", specs: [["Formats", "Retail bags, catering cartons"], ["Certifications", "FSSC 22000, Halal"], ["Minimum run", "1 reefer container"]], moq: [1, "containers"], lead: 30 },
    ],
  },
  {
    email: "packaging@rafid.test", owner: "Yasmine Hegazy", name: "Obour Corrugated Packaging", slug: "obour-corrugated-packaging", tagline: "Corrugated cartons and printed boxes",
    cat: "packaging-printing", type: "MANUFACTURER", gov: "Qalyubia", city: "El Obour City", year: 2012, employees: "51-200", plan: "GROWTH", verified: true, daysAgo: 250,
    desc: "Corrugated board and carton manufacturer serving food, appliance and e-commerce brands across Greater Cairo. 2.5 m corrugator, flexo folder-gluers and die-cutters with up to 4-colour printing.",
    caps: ["3-ply, 5-ply and 7-ply board", "4-colour flexo printing", "Rotary and flatbed die-cutting", "Structural design and sampling within 48 h"],
    products: ["Shipping cartons", "Die-cut mailer boxes", "Fruit and vegetable trays", "Partitions and pads"],
    certs: "ISO 9001:2015, FSC Chain of Custody", markets: "Egypt, Libya", moq: [2000, "pieces"],
    listings: [
      { title: "5-Ply Heavy-Duty Export Carton", desc: "Double-wall corrugated carton for heavy and export shipments. Printed up to 4 colours, sized to your product.", specs: [["Board", "BC flute, 5-ply"], ["ECT", "up to 12 kN/m"], ["Printing", "Up to 4 colours flexo"]], price: [14, 38, "piece"], moq: [2000, "pieces"], lead: 10 },
      { title: "Printed E-Commerce Mailer Box", desc: "Self-locking die-cut mailer in E-flute with full-colour outer print. Ideal for subscription and D2C brands.", specs: [["Flute", "E-flute"], ["Print", "Outside, 1–4 colours"], ["Closure", "Tuck front, no tape"]], price: [7.5, 15, "piece"], moq: [3000, "pieces"], lead: 12 },
    ],
  },
  {
    email: "chem@rafid.test", owner: "Ahmed Rashwan", name: "Borg Arab Chemical Co.", slug: "borg-arab-chemical-co", tagline: "Industrial coatings, adhesives and specialty chemicals",
    cat: "chemicals-petrochemicals", type: "MANUFACTURER", gov: "Alexandria", city: "Borg El Arab", year: 2001, employees: "51-200", plan: "GROWTH", verified: true, daysAgo: 230,
    desc: "Formulator and manufacturer of industrial paints, protective coatings, PVA and hot-melt adhesives, and construction chemicals. Our R&D lab develops custom formulations for OEMs and contractors.",
    caps: ["Paint and coating batches up to 10 t", "Adhesive formulation and toll blending", "Colour matching laboratory", "Drum, IBC and bulk filling"],
    products: ["Epoxy floor coatings", "PVA wood adhesive", "Waterproofing membranes", "Industrial enamels"],
    certs: "ISO 9001:2015, ISO 45001", markets: "Jordan, Libya, Sudan", moq: [200, "kg"],
    listings: [
      { title: "Two-Component Epoxy Floor Coating", desc: "Solvent-free epoxy system for factory floors, warehouses and food plants. Chemical and abrasion resistant, available in RAL colours.", specs: [["Solids", "100%"], ["Coverage", "0.4 kg/m² per coat"], ["Pot life", "30 min at 25 °C"], ["Packing", "20 kg sets"]], price: [310, 380, "kg"], moq: [200, "kg"], lead: 7 },
      { title: "PVA D3 Wood Adhesive", desc: "Water-resistant D3 PVA adhesive for furniture, doors and joinery. Fast setting, non-yellowing.", specs: [["Class", "EN 204 D3"], ["Viscosity", "12,000 mPa·s"], ["Packing", "1 kg, 5 kg, 30 kg, IBC"]], price: [58, 72, "kg"], moq: [500, "kg"], lead: 5 },
    ],
  },
  {
    email: "furniture@rafid.test", owner: "Mahmoud El-Sayed", name: "Damietta Craft Furniture", slug: "damietta-craft-furniture", tagline: "Solid-wood and contract furniture from Damietta",
    cat: "furniture-woodworking", type: "MANUFACTURER", gov: "Damietta", city: "New Damietta", year: 1994, employees: "51-200", plan: "FREE", verified: true, daysAgo: 210,
    desc: "Family-owned workshop group producing solid beech and oak furniture for homes, hotels and offices. We combine CNC panel processing with traditional Damietta carving and upholstery.",
    caps: ["CNC routing and panel processing", "Hand carving and veneering", "Upholstery workshop", "Hotel FF&E packages"],
    products: ["Bedroom sets", "Dining sets", "Hotel room furniture", "Office desks"],
    certs: "", markets: "Saudi Arabia, Kuwait", moq: [10, "sets"],
    listings: [
      { title: "Solid Beech Hotel Room Furniture Package", type: "SERVICE", desc: "Custom FF&E package for hotel rooms: headboard, bedside tables, wardrobe, desk and luggage rack, made to your designer's drawings.", specs: [["Wood", "Solid beech / oak veneer"], ["Finish", "PU lacquer, custom colour"], ["Typical package", "7 pieces per room"]], moq: [20, "sets"], lead: 60 },
      { title: "Six-Seat Solid Oak Dining Set", desc: "Classic dining table with six upholstered chairs in solid oak, hand-finished.", specs: [["Table", "180 × 95 cm"], ["Upholstery", "Fabric or leather"]], price: [38000, 52000, "set"], moq: [5, "sets"], lead: 30 },
    ],
  },
  {
    email: "electrical@rafid.test", owner: "Sherif Nabil", name: "Sadat City Cables & Wires", slug: "sadat-city-cables-wires", tagline: "Low-voltage power cables and building wires",
    cat: "electronics-electrical", type: "FACTORY", gov: "Monufia", city: "Sadat City", year: 2004, employees: "201-500", plan: "GROWTH", verified: true, featured: false, daysAgo: 190,
    desc: "Manufacturer of copper and aluminium building wires, low-voltage power cables and flexible cords conforming to IEC and Egyptian standards.",
    caps: ["Copper rod drawing and stranding", "XLPE and PVC insulation lines", "Armoured cable production", "Type-tested to IEC 60502-1"],
    products: ["Building wires", "LV power cables", "Flexible cords", "Control cables"],
    certs: "ISO 9001:2015, IEC 60227, IEC 60502-1, EOS", markets: "Iraq, Libya, Ethiopia", moq: [1000, "meters"],
    listings: [
      { title: "Copper Building Wire H07V-U 2.5 mm²", desc: "Single-core solid copper conductor with PVC insulation for fixed installations in buildings.", specs: [["Conductor", "Class 1 copper"], ["Voltage", "450/750 V"], ["Standard", "IEC 60227"], ["Packing", "100 m coils"]], price: [11.5, 13, "meter"], moq: [5000, "meters"], lead: 7 },
      { title: "4-Core XLPE Armoured Power Cable 4×16 mm²", desc: "Steel-wire armoured LV power cable for underground and industrial distribution.", specs: [["Insulation", "XLPE"], ["Armour", "Galvanised steel wire"], ["Voltage", "0.6/1 kV"]], moq: [500, "meters"], lead: 14 },
    ],
  },
  {
    email: "auto@rafid.test", owner: "Ramy Gaber", name: "October Auto Components", slug: "october-auto-components", tagline: "Filters, brake parts and rubber components",
    cat: "automotive-spare-parts", type: "MANUFACTURER", gov: "Giza", city: "6th of October City", year: 2010, employees: "51-200", plan: "FREE", verified: false, daysAgo: 160,
    desc: "Producer of oil, air and fuel filters plus rubber mounts and bushings for passenger cars, light trucks and buses. OEM-equivalent specifications and private-label packaging for distributors.",
    caps: ["Filter element pleating and assembly", "Rubber compression moulding", "Private-label packaging", "Cross-reference engineering"],
    products: ["Oil filters", "Air filters", "Engine mounts", "Suspension bushings"],
    certs: "ISO 9001:2015", markets: "Egypt, Sudan", moq: [500, "pieces"],
    listings: [
      { title: "Spin-On Oil Filter for Passenger Cars", desc: "Spin-on oil filters for popular passenger car models with anti-drain-back valve. Cross-reference list available.", specs: [["Media", "Cellulose / synthetic blend"], ["Bypass valve", "Yes"], ["Coverage", "120+ models"]], price: [55, 85, "piece"], moq: [500, "pieces"], lead: 15 },
    ],
  },
  {
    email: "pharma@rafid.test", owner: "Dr. Nadia Fouad", name: "Badr Medical Supplies", slug: "badr-medical-supplies", tagline: "Sterile disposables and medical consumables",
    cat: "pharma-medical", type: "MANUFACTURER", gov: "Cairo", city: "Badr City", year: 2015, employees: "51-200", plan: "GROWTH", verified: true, daysAgo: 140,
    desc: "Clean-room manufacturer of sterile single-use medical devices including syringes, IV sets and blood collection tubes, supplying hospitals, distributors and tenders.",
    caps: ["ISO 8 clean-room moulding and assembly", "EO sterilisation", "Blister and pouch packing", "Tender documentation support"],
    products: ["Disposable syringes", "IV infusion sets", "Blood collection tubes"],
    certs: "ISO 13485:2016, CE (MDR), EDA registered", markets: "Egypt, Yemen, Iraq", moq: [10000, "pieces"],
    listings: [
      { title: "Sterile 3-Part Disposable Syringe 5 ml", desc: "Luer-slip three-part syringe with fixed needle option, EO sterilised, individually blister-packed.", specs: [["Volume", "5 ml"], ["Needle", "21G or 23G"], ["Sterilisation", "Ethylene oxide"], ["Packing", "100 / box, 2,000 / carton"]], price: [1.1, 1.4, "piece"], moq: [20000, "pieces"], lead: 21 },
    ],
  },
  {
    email: "machinery@rafid.test", owner: "Omar Lotfy", name: "Ramadan Precision Machining", slug: "ramadan-precision-machining", tagline: "CNC machining, tooling and spare parts",
    cat: "industrial-machinery", type: "SERVICES", gov: "Sharqia", city: "10th of Ramadan City", year: 2011, employees: "11-50", plan: "PREMIUM", verified: true, featured: true, daysAgo: 120,
    desc: "Precision CNC machining shop producing spare parts, jigs, fixtures and moulds for local factories. 5-axis milling, CNC turning, wire EDM and CMM inspection under one roof.",
    caps: ["5-axis CNC milling", "CNC turning up to Ø 600 mm", "Wire and sinker EDM", "CMM inspection reports", "Reverse engineering of worn parts"],
    products: ["Machined spare parts", "Jigs and fixtures", "Injection and die-casting moulds"],
    certs: "ISO 9001:2015", markets: "Egypt", moq: [1, "pieces"],
    listings: [
      { title: "CNC Machining of Spare Parts from Drawing or Sample", type: "SERVICE", desc: "One-off and batch machining of shafts, gears, housings and bushings. We can reverse-engineer worn parts to restore your production lines quickly.", specs: [["Tolerance", "± 0.01 mm"], ["Materials", "Steels, stainless, aluminium, bronze, plastics"], ["Inspection", "CMM report included"]], moq: [1, "pieces"], lead: 7 },
      { title: "Injection Mould Design and Manufacture", type: "SERVICE", desc: "Single and multi-cavity injection moulds with hot runner options, designed in-house and tested on our partner presses.", specs: [["Steel", "P20, 718H, H13"], ["Cavities", "1 – 32"], ["Tool life", "up to 1M shots"]], moq: [1, "sets"], lead: 45 },
    ],
  },
  {
    email: "agri@rafid.test", owner: "Waleed Hamdy", name: "Upper Egypt Agro Equipment", slug: "upper-egypt-agro-equipment", tagline: "Irrigation systems and post-harvest machinery",
    cat: "agri-food-processing-equipment", type: "EQUIPMENT", gov: "Minya", city: "New Minya", year: 2008, employees: "11-50", plan: "FREE", verified: false, daysAgo: 100,
    desc: "Manufacturer and installer of drip-irrigation systems, centre pivots and post-harvest equipment such as washers, graders and sorting tables for farms and packhouses.",
    caps: ["Drip irrigation design and installation", "Fabrication of washers and graders", "After-sales maintenance across Upper Egypt"],
    products: ["Drip irrigation kits", "Vegetable washing lines", "Grading tables"],
    certs: "", markets: "Egypt, Sudan", moq: [1, "sets"],
    listings: [
      { title: "Fruit & Vegetable Washing and Grading Line", desc: "Stainless steel bubble washer, roller sorting table and size grader for packhouses, capacity 2–5 t/hour.", specs: [["Capacity", "2 – 5 t/hour"], ["Material", "SS 304"], ["Power", "380 V / 3-phase"]], price: [450000, 900000, "line"], moq: [1, "sets"], lead: 45 },
    ],
  },
  {
    email: "paper@rafid.test", owner: "Hany Morsi", name: "Qena Paper Converting", slug: "qena-paper-converting", tagline: "Kraft paper, paper bags and tissue converting",
    cat: "paper-products", type: "MANUFACTURER", gov: "Qena", city: "Qena", year: 2003, employees: "51-200", plan: "FREE", verified: true, daysAgo: 80,
    desc: "Converter of kraft and bagasse-based paper into paper bags, sacks and tissue products for retail, bakery and industrial customers.",
    caps: ["Flexo-printed paper bags", "Multi-wall sack production", "Tissue roll converting"],
    products: ["Kraft paper bags", "Multi-wall sacks", "Tissue rolls"],
    certs: "ISO 9001:2015", markets: "Egypt", moq: [10000, "pieces"],
    listings: [
      { title: "Printed Kraft Paper Bag with Twisted Handles", desc: "Brown or white kraft carrier bag with twisted paper handles, printed up to 3 colours.", specs: [["Paper", "80–120 g/m² kraft"], ["Sizes", "Custom"], ["Print", "1–3 colours flexo"]], price: [3.2, 6.5, "piece"], moq: [10000, "pieces"], lead: 14 },
    ],
  },
  {
    email: "raw@rafid.test", owner: "Adel Shawky", name: "Red Sea Minerals Trading", slug: "red-sea-minerals-trading", tagline: "Feldspar, kaolin, silica sand and talc",
    cat: "raw-materials", type: "RAW_MATERIALS", gov: "Red Sea", city: "Safaga", year: 2007, employees: "51-200", plan: "GROWTH", verified: true, daysAgo: 60,
    desc: "Miner, processor and exporter of industrial minerals for ceramics, glass, paint and plastics industries. Crushing, washing, magnetic separation and micronising plants near Safaga port.",
    caps: ["Micronising to 325 mesh", "Magnetic separation", "Bulk and big-bag packing", "Export via Safaga port"],
    products: ["Potassium feldspar", "Kaolin", "Silica sand", "Talc powder"],
    certs: "ISO 9001:2015", markets: "India, Spain, Turkey, Saudi Arabia", moq: [25, "tons"],
    listings: [
      { title: "Glass-Grade Silica Sand, 99.5% SiO₂", desc: "Washed and graded silica sand for float glass, container glass and foundry applications.", specs: [["SiO₂", "≥ 99.5%"], ["Fe₂O₃", "≤ 0.03%"], ["Grain size", "0.1 – 0.6 mm"], ["Packing", "Bulk or 1.5 t big bags"]], price: [1900, 2400, "ton"], moq: [500, "tons"], lead: 15 },
      { title: "Potassium Feldspar Powder 200 Mesh", desc: "Micronised potassium feldspar for ceramic tiles, sanitaryware and glazes.", specs: [["K₂O", "≥ 10%"], ["Mesh", "200"], ["Whiteness", "≥ 85"]], price: [2800, 3300, "ton"], moq: [25, "tons"], lead: 10 },
    ],
  },
  {
    email: "free@rafid.test", owner: "Ibrahim Zaki", name: "Sinai Stone & Marble", slug: "sinai-stone-marble", tagline: "Galala marble and granite slabs and tiles",
    cat: "construction-materials", type: "FACTORY", gov: "Cairo", city: "Shaq El Thoban", year: 1999, employees: "51-200", plan: "FREE", verified: false, daysAgo: 40,
    desc: "Quarrying, cutting and polishing of Egyptian marble and granite, including Galala, Sunny and Triesta marble and Red Aswan granite, in Cairo's Shaq El Thoban marble cluster.",
    caps: ["Gang saws and block cutters", "Polishing and honing lines", "Waterjet cutting for medallions", "Cut-to-size projects"],
    products: ["Galala marble slabs", "Granite tiles", "Cut-to-size stairs and sills"],
    certs: "", markets: "Saudi Arabia, Italy, China", moq: [100, "sq. meters"],
    listings: [
      { title: "Galala Cream Marble Polished Slabs", desc: "Cream beige Galala marble in polished slabs, 2 cm and 3 cm thickness, for flooring and cladding.", specs: [["Thickness", "2 cm / 3 cm"], ["Finish", "Polished, honed, brushed"], ["Slab size", "up to 280 × 180 cm"]], price: [650, 1100, "sq. meter"], moq: [200, "sq. meters"], lead: 14 },
    ],
  },
  {
    email: "pending@rafid.test", owner: "Laila Samir", name: "Delta Weave Textiles", slug: "delta-weave-textiles", tagline: "Knitted fabrics and sportswear manufacturing",
    cat: "textiles-garments", type: "MANUFACTURER", gov: "Dakahlia", city: "Mansoura", year: 2018, employees: "11-50", plan: "FREE", status: "PENDING", daysAgo: 2,
    desc: "Circular knitting and cut-and-sew facility producing jersey, interlock and fleece fabrics plus sportswear and uniforms for local brands.",
    caps: ["Circular knitting machines", "Cut-and-sew lines", "Sublimation printing"],
    products: ["Single jersey fabric", "Sportswear", "Uniforms"],
    certs: "", markets: "Egypt", moq: [300, "pieces"],
    listings: [
      { title: "Custom Sublimated Sports Jerseys", type: "SERVICE", desc: "Fully sublimated football and team jerseys in polyester interlock with your designs, numbers and logos.", specs: [["Fabric", "Polyester interlock 160 g/m²"], ["Sizes", "XS – 3XL"]], price: [180, 260, "piece"], moq: [100, "pieces"], lead: 18 },
    ],
  },
];

// Production / hosted seeding: never use the published demo passwords.
//   SEED_ADMIN_EMAIL + SEED_ADMIN_PASSWORD  -> the admin login
//   SEED_DEMO_PASSWORD                      -> password for the sample buyer/supplier accounts (random if unset)
//   --if-empty                              -> do nothing when the database already has data
const hosted = !!process.env.SEED_ADMIN_PASSWORD;
const ADMIN_EMAIL = hosted ? (process.env.SEED_ADMIN_EMAIL || "admin@rafid.test").toLowerCase() : "admin@rafid.test";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Admin#2026";
const randomPw = () => randomBytes(24).toString("base64url");
const BUYER_PASSWORD = hosted ? process.env.SEED_DEMO_PASSWORD || randomPw() : "Buyer#2026";
const SUPPLIER_PASSWORD = hosted ? process.env.SEED_DEMO_PASSWORD || randomPw() : "Supplier#2026";
const EXPERT_PASSWORD = hosted ? process.env.SEED_DEMO_PASSWORD || randomPw() : "Expert#2026";

async function main() {
  if (process.argv.includes("--if-empty") && (await db.category.count()) > 0) {
    console.log("Database already seeded; skipping.");
    return;
  }
  if (hosted && ADMIN_PASSWORD.length < 12) throw new Error("SEED_ADMIN_PASSWORD must be at least 12 characters");
  console.log("Seeding Rafid…");
  // Clean in dependency order so the seed is re-runnable.
  await db.auditLog.deleteMany();
  await db.expertMessage.deleteMany();
  await db.expertRequest.deleteMany();
  await db.expert.deleteMany();
  await db.supplierSection.deleteMany();
  await db.dailyStat.deleteMany();
  await db.inquiryMessage.deleteMany();
  await db.inquiry.deleteMany();
  await db.rfqResponse.deleteMany();
  await db.rfqRecipient.deleteMany();
  await db.rfqAttachment.deleteMany();
  await db.rfq.deleteMany();
  await db.favorite.deleteMany();
  await db.listingImage.deleteMany();
  await db.listing.deleteMany();
  await db.supplierImage.deleteMany();
  await db.subscription.deleteMany();
  await db.supplier.deleteMany();
  await db.plan.deleteMany();
  await db.category.deleteMany();
  await db.user.deleteMany();

  const cats = new Map<string, string>();
  for (const [i, [slug, name, icon, description]] of CATEGORIES.entries()) {
    const c = await db.category.create({ data: { slug, name, icon, description, sortOrder: i } });
    cats.set(slug, c.id);
  }

  const plans = new Map<string, string>();
  for (const p of PLANS) {
    const plan = await db.plan.create({ data: { ...p, features: JSON.stringify(p.features) } });
    plans.set(p.code, plan.id);
  }

  const [adminHash, buyerHash, supplierHash] = await Promise.all([
    bcrypt.hash(ADMIN_PASSWORD, 11), bcrypt.hash(BUYER_PASSWORD, 11), bcrypt.hash(SUPPLIER_PASSWORD, 11),
  ]);

  const admin = await db.user.create({ data: { email: ADMIN_EMAIL, name: "Supplya Admin", passwordHash: adminHash, role: "ADMIN", phone: "+20 2 0000 0000" } });
  const buyer = await db.user.create({ data: { email: "buyer@rafid.test", name: "Nour Hassan", passwordHash: buyerHash, role: "BUYER", phone: "+20 100 000 0001", company: "Hassan Trading Co." } });
  const buyer2 = await db.user.create({ data: { email: "buyer2@rafid.test", name: "Mostafa Ali", passwordHash: buyerHash, role: "BUYER", phone: "+20 100 000 0002", company: "Cairo Retail Group" } });

  const supplierIds = new Map<string, string>();
  const listingIds: string[] = [];
  const day = 86400000;
  const now = Date.now();

  for (const s of SUPPLIERS) {
    const created = new Date(now - s.daysAgo * day);
    const owner = await db.user.create({ data: { email: s.email, name: s.owner, passwordHash: supplierHash, role: "SUPPLIER", phone: "+20 100 555 0000", createdAt: created } });
    const status = s.status ?? "APPROVED";
    const sup = await db.supplier.create({
      data: {
        slug: s.slug, ownerId: owner.id, name: s.name, tagline: s.tagline, description: s.desc, industryId: cats.get(s.cat)!, supplierType: s.type,
        governorate: s.gov, city: s.city, yearEstablished: s.year, employees: s.employees, capabilities: s.caps.join("\n"), productsSummary: s.products.join("\n"),
        certifications: s.certs, exportMarkets: s.markets, moq: s.moq?.[0], moqUnit: s.moq?.[1], phone: "+20 2 2000 0000", email: s.email.replace("@rafid.test", "@example.com"),
        website: `https://www.example.com/${s.slug}`, status, verified: !!s.verified, verifiedAt: s.verified ? created : null,
        featured: !!s.featured, featuredUntil: s.featured ? new Date(now + 90 * day) : null, createdAt: created, profileViews: 0,
      },
    });
    supplierIds.set(s.slug, sup.id);
    await db.subscription.create({
      data: {
        supplierId: sup.id, planId: plans.get(s.plan)!, status: "ACTIVE", billingCycle: "YEARLY",
        currentPeriodEnd: s.plan === "FREE" ? null : new Date(now + 200 * day),
      },
    });
    for (const [i, l] of s.listings.entries()) {
      const listing = await db.listing.create({
        data: {
          slug: `${s.slug.split("-").slice(0, 2).join("-")}-${l.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`,
          supplierId: sup.id, categoryId: cats.get(s.cat)!, type: l.type ?? "PRODUCT", title: l.title, description: l.desc,
          specs: JSON.stringify(l.specs.map(([label, value]) => ({ label, value }))), capabilities: l.caps ?? "",
          priceOnRequest: !l.price, priceMin: l.price?.[0], priceMax: l.price?.[1] ?? null, priceUnit: l.price?.[2],
          moq: l.moq?.[0], moqUnit: l.moq?.[1], leadTimeDays: l.lead,
          status: status === "APPROVED" ? "APPROVED" : "PENDING", approvedAt: status === "APPROVED" ? created : null,
          featured: !!s.featured && i === 0, createdAt: new Date(created.getTime() + (i + 1) * day),
        },
      });
      listingIds.push(listing.id);
    }
  }

  // A listing waiting for moderation from an approved supplier.
  await db.listing.create({
    data: {
      slug: "nile-polymer-ibc-tank-1000-l", supplierId: supplierIds.get("nile-polymer-industries")!, categoryId: cats.get("plastics-rubber")!,
      title: "1,000 L IBC Tank with Galvanised Cage", description: "Intermediate bulk container with HDPE inner bottle, galvanised steel cage and pallet base. Suitable for chemicals and food-grade liquids.",
      specs: JSON.stringify([{ label: "Capacity", value: "1,000 L" }, { label: "Valve", value: "DN50 butterfly" }]), priceOnRequest: true, moq: 50, moqUnit: "pieces", leadTimeDays: 21, status: "PENDING",
    },
  });

  // Analytics history for the demo supplier (last 30 days).
  const demoId = supplierIds.get("nile-polymer-industries")!;
  const demoListings = await db.listing.findMany({ where: { supplierId: demoId, status: "APPROVED" } });
  let totalProfile = 0;
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * day).toISOString().slice(0, 10);
    const pv = 8 + ((i * 7) % 13) + (i < 10 ? 6 : 0);
    totalProfile += pv;
    await db.dailyStat.create({ data: { supplierId: demoId, listingId: "", day: d, views: pv } });
    for (const [j, l] of demoListings.entries()) {
      await db.dailyStat.create({ data: { supplierId: demoId, listingId: l.id, day: d, views: 2 + ((i + j * 3) % 6) } });
    }
  }
  await db.supplier.update({ where: { id: demoId }, data: { profileViews: totalProfile } });
  for (const l of demoListings) {
    const agg = await db.dailyStat.aggregate({ where: { listingId: l.id }, _sum: { views: true } });
    await db.listing.update({ where: { id: l.id }, data: { views: agg._sum.views ?? 0 } });
  }

  // Favorites
  for (const slug of ["nile-polymer-industries", "mahalla-cotton-mills", "ramadan-precision-machining"]) {
    await db.favorite.create({ data: { userId: buyer.id, supplierId: supplierIds.get(slug)! } });
  }

  // RFQ broadcast to the plastics industry with a response from the demo supplier.
  const crateListing = demoListings.find((l) => l.title.startsWith("Stackable"));
  const rfq = await db.rfq.create({
    data: {
      reference: "RFQ-2611-A1B2C3", buyerId: buyer.id, categoryId: cats.get("plastics-rubber")!, title: "Ventilated plastic crates for produce export",
      quantity: 12000, unit: "pieces", specs: "600 × 400 × 250 mm, food-grade HDPE, stackable, green colour, our logo embossed on two sides.",
      deadline: new Date(now + 30 * day), deliveryGovernorate: "Beheira", notes: "Delivery in two lots. Please include tooling cost for the logo insert.",
      contactName: buyer.name, contactEmail: buyer.email, contactPhone: buyer.phone!, contactCompany: buyer.company, listingId: crateListing?.id,
      createdAt: new Date(now - 3 * day),
    },
  });
  await db.rfqRecipient.create({ data: { rfqId: rfq.id, supplierId: demoId, direct: false, viewedAt: new Date(now - 2 * day), createdAt: new Date(now - 3 * day) } });
  await db.rfqResponse.create({
    data: {
      rfqId: rfq.id, supplierId: demoId, unitPrice: 98, leadTimeDays: 21, validUntil: new Date(now + 20 * day), createdAt: new Date(now - 2 * day),
      message: "Thank you for the RFQ. We can supply 12,000 crates in two lots of 6,000. Logo insert tooling is EGP 18,000 one-time. Price includes delivery to Beheira.",
    },
  });

  // A direct RFQ to the demo supplier with no response yet.
  const rfq2 = await db.rfq.create({
    data: {
      reference: "RFQ-2611-D4E5F6", buyerId: buyer2.id, categoryId: cats.get("plastics-rubber")!, targetSupplierId: demoId, title: "20 L jerrycans for edible oil",
      quantity: 30000, unit: "pieces", specs: "Food-grade HDPE, natural colour, tamper-evident cap.", deadline: new Date(now + 21 * day), notes: "",
      contactName: buyer2.name, contactEmail: buyer2.email, contactPhone: buyer2.phone!, contactCompany: buyer2.company, createdAt: new Date(now - 1 * day),
    },
  });
  await db.rfqRecipient.create({ data: { rfqId: rfq2.id, supplierId: demoId, direct: true, createdAt: new Date(now - 1 * day) } });

  // An inquiry thread.
  const inquiry = await db.inquiry.create({
    data: { buyerId: buyer.id, supplierId: demoId, subject: "Sample request for 28 mm closures", supplierUnread: false, buyerUnread: true, createdAt: new Date(now - 4 * day) },
  });
  await db.inquiryMessage.create({ data: { inquiryId: inquiry.id, senderId: buyer.id, body: "Hello, could you send 200 samples of the 28 mm PCO closure in blue? We are testing them on our filling line.", createdAt: new Date(now - 4 * day) } });
  const supplierOwner = await db.user.findUniqueOrThrow({ where: { email: "supplier@rafid.test" } });
  await db.inquiryMessage.create({ data: { inquiryId: inquiry.id, senderId: supplierOwner.id, body: "Of course. Samples will be ready on Sunday; please share a delivery address in 10th of Ramadan or Cairo.", createdAt: new Date(now - 3 * day) } });

  // Pending upgrade request for the admin to process.
  const freeSupplier = supplierIds.get("sinai-stone-marble")!;
  await db.subscription.update({ where: { supplierId: freeSupplier }, data: { requestedPlanId: plans.get("GROWTH"), requestedCycle: "MONTHLY", requestedAt: new Date(now - day) } });

  // Bilingual names, supplier customization and sample experts.
  await applyUpgrade(db, await bcrypt.hash(EXPERT_PASSWORD, 11));

  // Sample expert help requests: one waiting for admin routing, one accepted with messages.
  const hany = await db.expert.findFirst({ where: { owner: { email: "expert@rafid.test" } }, include: { owner: true } });
  await db.expertRequest.create({
    data: {
      reference: "EXP-2611-G7H8J9", requesterId: buyer.id, area: "EXPORT", title: "First export order to Saudi Arabia — what do we need?",
      description: "We distribute household plastics and want to export our own brand to Saudi retailers. We need help with SASO/SABER registration, labelling and a realistic landed-cost price list.",
      businessName: "Hassan Trading Co.", requesterType: "BUYER", companySize: "11-50", budget: "EGP 30,000–50,000", urgency: "NORMAL", preferredLanguage: "ar",
      contactName: buyer.name, contactEmail: buyer.email, contactPhone: buyer.phone!, status: "NEW", expertUnread: false, createdAt: new Date(now - 2 * day),
    },
  });
  if (hany) {
    const req = await db.expertRequest.create({
      data: {
        reference: "EXP-2611-K2L3M4", requesterId: supplierOwner.id, expertId: hany.id, area: "OPERATIONS", title: "Scrap rate on crate line above 6%",
        description: "Our 1,200-tonne crate line runs at 6–7% scrap, mostly short shots and warpage after colour changes. We want it under 2% before peak season in March.",
        businessName: "Nile Polymer Industries", requesterType: "SUPPLIER", companySize: "200+", budget: "Open to a day-rate proposal", urgency: "URGENT", preferredLanguage: "en",
        contactName: supplierOwner.name, contactEmail: supplierOwner.email, contactPhone: "+20 100 555 0000", status: "ACCEPTED", acceptedAt: new Date(now - 3 * day),
        requesterUnread: true, expertUnread: false, createdAt: new Date(now - 4 * day),
      },
    });
    await db.expertMessage.create({ data: { requestId: req.id, senderId: hany.ownerId, body: "Thanks for the details. I can visit on Sunday for a one-day line assessment (process window, dryer and mould temperatures, colour-change procedure), then send a 4-week plan.", createdAt: new Date(now - 3 * day) } });
    await db.expertMessage.create({ data: { requestId: req.id, senderId: supplierOwner.id, body: "Sunday works. Please send your day rate and what you need from our side before the visit.", createdAt: new Date(now - 2 * day) } });
    await db.expertMessage.create({ data: { requestId: req.id, senderId: hany.ownerId, body: "Day rate is EGP 7,500. Please prepare last month's scrap log by defect type and the process sheets for the two crate moulds.", createdAt: new Date(now - 1 * day) } });
  }

  await db.auditLog.create({ data: { actorId: admin.id, action: "seed", entity: "system", entityId: "seed", detail: "Database seeded" } });

  const counts = await Promise.all([db.category.count(), db.supplier.count(), db.listing.count(), db.user.count()]);
  console.log(`Done: ${counts[0]} categories, ${counts[1]} suppliers, ${counts[2]} listings, ${counts[3]} users.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
