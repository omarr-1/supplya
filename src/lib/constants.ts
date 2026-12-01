export const ROLES = ["BUYER", "SUPPLIER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const GOVERNORATES = [
  "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef", "Cairo", "Dakahlia", "Damietta",
  "Faiyum", "Gharbia", "Giza", "Ismailia", "Kafr El Sheikh", "Luxor", "Matrouh", "Minya",
  "Monufia", "New Valley", "North Sinai", "Port Said", "Qalyubia", "Qena", "Red Sea",
  "Sharqia", "Sohag", "South Sinai", "Suez",
] as const;

export const SUPPLIER_TYPES = {
  MANUFACTURER: "Manufacturer",
  FACTORY: "Factory",
  WHOLESALER: "Industrial wholesaler",
  RAW_MATERIALS: "Raw-material supplier",
  PACKAGING: "Packaging company",
  EQUIPMENT: "Equipment provider",
  SERVICES: "Manufacturing services",
} as const;
export type SupplierType = keyof typeof SUPPLIER_TYPES;
export const SUPPLIER_TYPE_KEYS = Object.keys(SUPPLIER_TYPES) as SupplierType[];

export const EMPLOYEE_RANGES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"] as const;

export const SUPPLIER_STATUS = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as const;
export const LISTING_STATUS = ["DRAFT", "PENDING", "APPROVED", "REJECTED"] as const;
export const LISTING_TYPES = { PRODUCT: "Product", SERVICE: "Custom manufacturing / service" } as const;

export const MOQ_FILTERS = [
  { value: "100", label: "Up to 100 units" },
  { value: "1000", label: "Up to 1,000 units" },
  { value: "10000", label: "Up to 10,000 units" },
] as const;

export const UNITS = ["pieces", "units", "kg", "tons", "meters", "sq. meters", "liters", "sets", "boxes", "rolls", "pallets", "containers"] as const;

export const PAGE_SIZE = 12;

export const SITE_NAME = "Supplya";
export const SITE_TAGLINE = "The Industrial Marketplace for Egypt";
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
