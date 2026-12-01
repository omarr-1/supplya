import { z } from "zod";
import { GOVERNORATES, SUPPLIER_TYPE_KEYS, UNITS, EMPLOYEE_RANGES } from "./constants";

const req = (min: number, max: number, label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));
const optionalInt = (min: number, max: number, label = "Value") =>
  z
    .union([z.literal(""), z.coerce.number({ invalid_type_error: `${label} must be a number` }).int(`${label} must be a whole number`).min(min, `${label} must be at least ${min}`).max(max, `${label} must be at most ${max}`)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v));
const optionalFloat = (label = "Value") =>
  z
    .union([z.literal(""), z.coerce.number({ invalid_type_error: `${label} must be a number` }).min(0, `${label} cannot be negative`).max(1e10)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v));
const phone = z.string().trim().regex(/^[+0-9 ()-]{7,20}$/, "Enter a valid phone number");
const optionalPhone = z.union([z.literal(""), phone]).optional().transform((v) => v || undefined);
const optionalUrl = z
  .union([z.literal(""), z.string().trim().url("Enter a full URL starting with https://").max(200).refine((u) => /^https?:\/\//.test(u), "URL must start with http:// or https://")])
  .optional()
  .transform((v) => v || undefined);
const dateStr = z
  .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")])
  .optional()
  .transform((v) => (v ? new Date(`${v}T00:00:00Z`) : undefined));
const unitEnum = z.enum(UNITS);
const optionalUnit = z.union([unitEnum, z.literal("")]).optional().transform((v) => v || undefined);
const supplierType = z.enum(SUPPLIER_TYPE_KEYS as [string, ...string[]], { errorMap: () => ({ message: "Choose a supplier type" }) });
const governorate = z.enum(GOVERNORATES, { errorMap: () => ({ message: "Choose a governorate" }) });

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100)
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    accountType: z.enum(["BUYER", "SUPPLIER"]),
    name: req(2, 80, "Full name"),
    email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
    phone,
    password: passwordSchema,
    company: optionalText(120),
    companyName: optionalText(120),
    industryId: optionalText(40),
    governorate: z.union([governorate, z.literal("")]).optional(),
    supplierType: z.union([supplierType, z.literal("")]).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.accountType === "SUPPLIER") {
      if (!v.companyName || v.companyName.length < 2) ctx.addIssue({ code: "custom", path: ["companyName"], message: "Company name is required" });
      if (!v.industryId) ctx.addIssue({ code: "custom", path: ["industryId"], message: "Choose your industry" });
      if (!v.governorate) ctx.addIssue({ code: "custom", path: ["governorate"], message: "Choose your governorate" });
      if (!v.supplierType) ctx.addIssue({ code: "custom", path: ["supplierType"], message: "Choose a supplier type" });
    }
  });

export const supplierProfileSchema = z.object({
  name: req(2, 120, "Company name"),
  tagline: optionalText(140),
  description: req(30, 5000, "Description"),
  industryId: z.string().min(1, "Choose an industry"),
  supplierType,
  governorate,
  city: optionalText(80),
  address: optionalText(200),
  yearEstablished: optionalInt(1850, new Date().getFullYear(), "Year established"),
  employees: z.union([z.enum(EMPLOYEE_RANGES), z.literal("")]).optional().transform((v) => v || undefined),
  capabilities: z.string().trim().max(3000).default(""),
  productsSummary: z.string().trim().max(3000).default(""),
  certifications: z.string().trim().max(500).default(""),
  exportMarkets: z.string().trim().max(500).default(""),
  moq: optionalInt(1, 100_000_000, "MOQ"),
  moqUnit: optionalUnit,
  phone: optionalPhone,
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]).optional().transform((v) => v || undefined),
  website: optionalUrl,
  whatsapp: optionalPhone,
});

export const specRow = z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(200) });

export const listingSchema = z
  .object({
    title: req(4, 140, "Title"),
    type: z.enum(["PRODUCT", "SERVICE"]),
    categoryId: z.string().min(1, "Choose a category"),
    description: req(30, 6000, "Description"),
    capabilities: z.string().trim().max(3000).default(""),
    specs: z.array(specRow).max(30, "At most 30 specification rows"),
    priceOnRequest: z.boolean(),
    priceMin: optionalFloat("Price"),
    priceMax: optionalFloat("Max price"),
    priceUnit: optionalText(30),
    moq: optionalInt(1, 100_000_000, "MOQ"),
    moqUnit: optionalUnit,
    leadTimeDays: optionalInt(0, 730, "Lead time"),
    submit: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (!v.priceOnRequest) {
      if (v.priceMin === undefined) ctx.addIssue({ code: "custom", path: ["priceMin"], message: "Enter a price, or tick price on request" });
      if (v.priceMin !== undefined && v.priceMax !== undefined && v.priceMax < v.priceMin)
        ctx.addIssue({ code: "custom", path: ["priceMax"], message: "Max price must be at least the min price" });
    }
  });

export const rfqSchema = z.object({
  title: req(4, 140, "Product or service"),
  categoryId: z.string().min(1, "Choose a category"),
  quantity: z.coerce.number({ invalid_type_error: "Enter a quantity" }).int("Quantity must be a whole number").min(1, "Quantity must be at least 1").max(1_000_000_000),
  unit: unitEnum,
  specs: z.string().trim().max(5000).default(""),
  deadline: dateStr.refine((d) => !d || d.getTime() > Date.now() - 86400000, "Deadline must be in the future"),
  deliveryGovernorate: z.union([governorate, z.literal("")]).optional().transform((v) => v || undefined),
  notes: z.string().trim().max(3000).default(""),
  contactName: req(2, 80, "Contact name"),
  contactEmail: z.string().trim().toLowerCase().email("Enter a valid email"),
  contactPhone: phone,
  contactCompany: optionalText(120),
  targetSupplierId: optionalText(40),
  listingId: optionalText(40),
});

export const rfqResponseSchema = z.object({
  message: req(10, 4000, "Message"),
  unitPrice: optionalFloat("Unit price"),
  leadTimeDays: optionalInt(0, 730, "Lead time"),
  validUntil: dateStr,
});

export const messageSchema = z.object({ body: req(2, 4000, "Message") });
export const inquirySchema = z.object({ subject: req(4, 140, "Subject"), body: req(10, 4000, "Message") });

export const categorySchema = z.object({
  name: req(2, 80, "Name"),
  description: optionalText(300),
  icon: z.string().trim().max(30).default("factory"),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const accountSchema = z.object({
  name: req(2, 80, "Full name"),
  phone,
  company: optionalText(120),
});

export type FieldErrors = Record<string, string>;

export function zodErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_form";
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
