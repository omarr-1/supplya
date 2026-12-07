export const ROLES = ["BUYER", "SUPPLIER", "EXPERT", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const GOVERNORATES = [
  "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef", "Cairo", "Dakahlia", "Damietta",
  "Faiyum", "Gharbia", "Giza", "Ismailia", "Kafr El Sheikh", "Luxor", "Matrouh", "Minya",
  "Monufia", "New Valley", "North Sinai", "Port Said", "Qalyubia", "Qena", "Red Sea",
  "Sharqia", "Sohag", "South Sinai", "Suez",
] as const;

export const SUPPLIER_TYPE_KEYS = ["MANUFACTURER", "FACTORY", "WHOLESALER", "RAW_MATERIALS", "PACKAGING", "EQUIPMENT", "SERVICES"] as const;
export type SupplierType = (typeof SUPPLIER_TYPE_KEYS)[number];

export const EMPLOYEE_RANGES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"] as const;

export const SUPPLIER_STATUS = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as const;
export const LISTING_STATUS = ["DRAFT", "PENDING", "APPROVED", "REJECTED"] as const;

export const MOQ_FILTERS = ["100", "1000", "10000"] as const;

export const UNITS = ["pieces", "units", "kg", "tons", "meters", "sq. meters", "liters", "sets", "boxes", "rolls", "pallets", "containers"] as const;

/** Areas a business can ask an expert for help with. */
export const EXPERT_AREAS = ["OPERATIONS", "QUALITY", "MARKETING", "EXPORT", "FINANCE", "DIGITAL", "HR", "SUPPLY", "LEGAL", "STRATEGY"] as const;
export type ExpertArea = (typeof EXPERT_AREAS)[number];
export const RATE_TYPES = ["HOURLY", "DAILY", "PROJECT"] as const;
export const URGENCY = ["LOW", "NORMAL", "URGENT"] as const;
export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "200+"] as const;
export const EXPERT_REQUEST_STATUS = ["NEW", "ACCEPTED", "DECLINED", "COMPLETED", "CANCELLED"] as const;

/** 0 = Sunday … 6 = Saturday (the Egyptian work week usually runs Sunday–Thursday). */
export const DAYS = [0, 1, 2, 3, 4, 5, 6] as const;

export const PAGE_SIZE = 12;

export const SITE_NAME = "Rafid";
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
