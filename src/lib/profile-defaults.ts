import type { Supplier } from "@prisma/client";

export type ProfileValues = Record<
  "name" | "nameAr" | "tagline" | "taglineAr" | "description" | "descriptionAr" | "industryId" | "supplierType" | "governorate" | "city" | "address" | "yearEstablished" |
  "employees" | "capabilities" | "productsSummary" | "certifications" | "exportMarkets" | "moq" | "moqUnit" | "phone" | "email" | "website" | "whatsapp" |
  "logoUrl" | "coverUrl" | "brandColor" | "linkedinUrl" | "facebookUrl" | "instagramUrl" | "youtubeUrl" | "hoursDays" | "hoursOpen" | "hoursClose",
  string
>;

/** Helper to turn a Supplier row into form defaults. */
export function profileDefaults(s: Supplier, hours: { days: number[]; open: string; close: string } | null): ProfileValues {
  return {
    name: s.name, nameAr: s.nameAr ?? "", tagline: s.tagline ?? "", taglineAr: s.taglineAr ?? "", description: s.description, descriptionAr: s.descriptionAr ?? "",
    industryId: s.industryId, supplierType: s.supplierType, governorate: s.governorate, city: s.city ?? "", address: s.address ?? "",
    yearEstablished: s.yearEstablished?.toString() ?? "", employees: s.employees ?? "", capabilities: s.capabilities, productsSummary: s.productsSummary,
    certifications: s.certifications, exportMarkets: s.exportMarkets, moq: s.moq?.toString() ?? "", moqUnit: s.moqUnit ?? "", phone: s.phone ?? "", email: s.email ?? "",
    website: s.website ?? "", whatsapp: s.whatsapp ?? "", logoUrl: s.logoUrl ?? "", coverUrl: s.coverUrl ?? "", brandColor: s.brandColor ?? "",
    linkedinUrl: s.linkedinUrl ?? "", facebookUrl: s.facebookUrl ?? "", instagramUrl: s.instagramUrl ?? "", youtubeUrl: s.youtubeUrl ?? "",
    hoursDays: hours?.days.join(",") ?? "", hoursOpen: hours?.open ?? "08:00", hoursClose: hours?.close ?? "17:00",
  };
}

