import { z } from "zod";
import { COMPANY_SIZES, EMPLOYEE_RANGES, EXPERT_AREAS, GOVERNORATES, RATE_TYPES, SUPPLIER_TYPE_KEYS, UNITS, URGENCY } from "./constants";

// Error messages are translation codes ("err.min|30"), rendered in the viewer's language by the form components.
const req = (min: number, max: number) =>
  z.string({ required_error: "err.required" }).trim().min(min, min <= 1 ? "err.required" : `err.min|${min}`).max(max, `err.max|${max}`);
const optionalText = (max: number) =>
  z.string().trim().max(max, `err.max|${max}`).optional().transform((v) => (v ? v : undefined));
const optionalInt = (min: number, max: number) =>
  z
    .union([z.literal(""), z.coerce.number({ invalid_type_error: "err.number" }).int("err.int").min(min, `err.minVal|${min}`).max(max, `err.maxVal|${max}`)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v));
const optionalFloat = z
  .union([z.literal(""), z.coerce.number({ invalid_type_error: "err.number" }).min(0, "err.minVal|0").max(1e10)])
  .optional()
  .transform((v) => (v === "" || v === undefined ? undefined : v));
const phone = z.string().trim().regex(/^[+0-9 ()-]{7,20}$/, "err.phone");
const optionalPhone = z.union([z.literal(""), phone]).optional().transform((v) => v || undefined);
const optionalUrl = z
  .union([z.literal(""), z.string().trim().max(200, "err.max|200").url("err.url").refine((u) => /^https?:\/\//.test(u), "err.url")])
  .optional()
  .transform((v) => v || undefined);
const optionalEmail = z.union([z.literal(""), z.string().trim().email("err.email")]).optional().transform((v) => v || undefined);
const dateStr = z
  .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "err.date")])
  .optional()
  .transform((v) => (v ? new Date(`${v}T00:00:00Z`) : undefined));
const choice = <T extends readonly [string, ...string[]]>(vals: T) => z.enum(vals, { errorMap: () => ({ message: "err.choose" }) });
const unitEnum = choice(UNITS);
const optionalUnit = z.union([unitEnum, z.literal("")]).optional().transform((v) => v || undefined);
const supplierType = choice(SUPPLIER_TYPE_KEYS);
const governorate = choice(GOVERNORATES);
const time = z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "err.time")]).optional().transform((v) => v || undefined);
const email = z.string().trim().toLowerCase().email("err.email").max(120, "err.max|120");

export const passwordSchema = z.string().min(8, "err.pwLen").max(100, "err.max|100").regex(/[A-Za-z]/, "err.pwLetter").regex(/[0-9]/, "err.pwNumber");

export const loginSchema = z.object({ email, password: z.string().min(1, "err.required") });

export const registerSchema = z
  .object({
    accountType: z.enum(["BUYER", "SUPPLIER", "EXPERT"]),
    name: req(2, 80),
    email,
    phone,
    password: passwordSchema,
    company: optionalText(120),
    companyName: optionalText(120),
    industryId: optionalText(40),
    governorate: z.union([governorate, z.literal("")]).optional(),
    supplierType: z.union([supplierType, z.literal("")]).optional(),
    headline: optionalText(140),
    area: z.union([choice(EXPERT_AREAS), z.literal("")]).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.accountType === "SUPPLIER") {
      if (!v.companyName || v.companyName.length < 2) ctx.addIssue({ code: "custom", path: ["companyName"], message: "err.min|2" });
      if (!v.industryId) ctx.addIssue({ code: "custom", path: ["industryId"], message: "err.choose" });
      if (!v.supplierType) ctx.addIssue({ code: "custom", path: ["supplierType"], message: "err.choose" });
    }
    if (v.accountType === "SUPPLIER" || v.accountType === "EXPERT") {
      if (!v.governorate) ctx.addIssue({ code: "custom", path: ["governorate"], message: "err.choose" });
    }
    if (v.accountType === "EXPERT") {
      if (!v.headline || v.headline.length < 8) ctx.addIssue({ code: "custom", path: ["headline"], message: "err.min|8" });
      if (!v.area) ctx.addIssue({ code: "custom", path: ["area"], message: "err.choose" });
    }
  });

const hexColor = z.union([z.literal(""), z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "err.color")]).optional().transform((v) => v || undefined);

export const supplierProfileSchema = z
  .object({
    name: req(2, 120),
    nameAr: optionalText(120),
    tagline: optionalText(140),
    taglineAr: optionalText(140),
    description: req(30, 5000),
    descriptionAr: optionalText(5000),
    industryId: z.string().min(1, "err.choose"),
    supplierType,
    governorate,
    city: optionalText(80),
    address: optionalText(200),
    yearEstablished: optionalInt(1850, new Date().getFullYear()),
    employees: z.union([z.enum(EMPLOYEE_RANGES), z.literal("")]).optional().transform((v) => v || undefined),
    capabilities: z.string().trim().max(3000, "err.max|3000").default(""),
    productsSummary: z.string().trim().max(3000, "err.max|3000").default(""),
    certifications: z.string().trim().max(500, "err.max|500").default(""),
    exportMarkets: z.string().trim().max(500, "err.max|500").default(""),
    moq: optionalInt(1, 100_000_000),
    moqUnit: optionalUnit,
    phone: optionalPhone,
    email: optionalEmail,
    website: optionalUrl,
    whatsapp: optionalPhone,
    brandColor: hexColor,
    linkedinUrl: optionalUrl,
    facebookUrl: optionalUrl,
    instagramUrl: optionalUrl,
    youtubeUrl: optionalUrl,
    hoursDays: z.array(z.coerce.number().int().min(0).max(6)).max(7),
    hoursOpen: time,
    hoursClose: time,
  })
  .superRefine((v, ctx) => {
    if (v.hoursDays.length) {
      if (!v.hoursOpen) ctx.addIssue({ code: "custom", path: ["hoursOpen"], message: "err.time" });
      if (!v.hoursClose) ctx.addIssue({ code: "custom", path: ["hoursClose"], message: "err.time" });
    }
  });

export const sectionSchema = z.object({
  title: req(2, 80),
  titleAr: optionalText(80),
  body: req(10, 3000),
  bodyAr: optionalText(3000),
});

export const specRow = z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(200) });

export const listingSchema = z
  .object({
    title: req(4, 140),
    titleAr: optionalText(140),
    type: z.enum(["PRODUCT", "SERVICE"]),
    categoryId: z.string().min(1, "err.choose"),
    description: req(30, 6000),
    descriptionAr: optionalText(6000),
    capabilities: z.string().trim().max(3000, "err.max|3000").default(""),
    specs: z.array(specRow).max(30, "err.maxItems|30"),
    priceOnRequest: z.boolean(),
    priceMin: optionalFloat,
    priceMax: optionalFloat,
    priceUnit: optionalText(30),
    moq: optionalInt(1, 100_000_000),
    moqUnit: optionalUnit,
    leadTimeDays: optionalInt(0, 730),
    submit: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (!v.priceOnRequest) {
      if (v.priceMin === undefined) ctx.addIssue({ code: "custom", path: ["priceMin"], message: "err.priceRequired" });
      if (v.priceMin !== undefined && v.priceMax !== undefined && v.priceMax < v.priceMin)
        ctx.addIssue({ code: "custom", path: ["priceMax"], message: "err.maxPrice" });
    }
  });

export const rfqSchema = z.object({
  title: req(4, 140),
  categoryId: z.string().min(1, "err.choose"),
  quantity: z.coerce.number({ invalid_type_error: "err.number" }).int("err.int").min(1, "err.minVal|1").max(1_000_000_000),
  unit: unitEnum,
  specs: z.string().trim().max(5000, "err.max|5000").default(""),
  deadline: dateStr.refine((d) => !d || d.getTime() > Date.now() - 86400000, "err.future"),
  deliveryGovernorate: z.union([governorate, z.literal("")]).optional().transform((v) => v || undefined),
  notes: z.string().trim().max(3000, "err.max|3000").default(""),
  contactName: req(2, 80),
  contactEmail: email,
  contactPhone: phone,
  contactCompany: optionalText(120),
  targetSupplierId: optionalText(40),
  listingId: optionalText(40),
});

export const rfqResponseSchema = z.object({
  message: req(10, 4000),
  unitPrice: optionalFloat,
  leadTimeDays: optionalInt(0, 730),
  validUntil: dateStr,
});

export const messageSchema = z.object({ body: req(2, 4000) });
export const inquirySchema = z.object({ subject: req(4, 140), body: req(10, 4000) });

export const categorySchema = z.object({
  name: req(2, 80),
  nameAr: optionalText(80),
  description: optionalText(300),
  descriptionAr: optionalText(300),
  icon: z.string().trim().max(30).default("factory"),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const accountSchema = z.object({ name: req(2, 80), phone, company: optionalText(120) });

// ---------- Experts ----------

export const expertProfileSchema = z
  .object({
    name: req(2, 80),
    headline: req(8, 140),
    headlineAr: optionalText(140),
    bio: req(30, 4000),
    bioAr: optionalText(4000),
    specialties: z.array(choice(EXPERT_AREAS)).min(1, "err.minItems|1").max(4, "err.maxItems|4"),
    industries: z.string().trim().max(300, "err.max|300").default(""),
    languages: z.array(z.enum(["en", "ar"])).min(1, "err.minItems|1"),
    governorate,
    city: optionalText(80),
    yearsExperience: optionalInt(0, 60),
    rateType: choice(RATE_TYPES),
    rateMin: optionalFloat,
    rateMax: optionalFloat,
    freeConsultation: z.boolean(),
    linkedinUrl: optionalUrl,
    website: optionalUrl,
    phone: optionalPhone,
    email: optionalEmail,
  })
  .superRefine((v, ctx) => {
    if (v.rateMin !== undefined && v.rateMax !== undefined && v.rateMax < v.rateMin) ctx.addIssue({ code: "custom", path: ["rateMax"], message: "err.rateRange" });
  });

export const expertRequestSchema = z.object({
  expertId: optionalText(40),
  area: choice(EXPERT_AREAS),
  title: req(6, 140),
  description: req(40, 5000),
  businessName: req(2, 120),
  companySize: z.union([z.enum(COMPANY_SIZES), z.literal("")]).optional().transform((v) => v || undefined),
  budget: optionalText(80),
  urgency: choice(URGENCY),
  preferredLanguage: z.enum(["en", "ar"]),
  contactName: req(2, 80),
  contactEmail: email,
  contactPhone: phone,
});

export type FieldErrors = Record<string, string>;

export function zodErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function formToObject(fd: FormData) {
  const obj: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") obj[k] = v;
  return obj;
}

export type ActionState =
  | { ok?: boolean; message?: string; errors?: FieldErrors; values?: Record<string, string> }
  | undefined;
