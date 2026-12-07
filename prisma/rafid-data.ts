/* eslint-disable no-console */
/**
 * Shared sample data and an idempotent upgrade used by both:
 *  - prisma/seed.ts     (fresh databases)
 *  - prisma/upgrade.ts  (existing databases, e.g. the live site: fills new bilingual/customization
 *                        fields where they are empty and adds sample experts if there are none)
 * All company and person names are fictional.
 */
import type { PrismaClient } from "@prisma/client";

export const CATEGORY_AR: Record<string, [string, string]> = {
  "textiles-garments": ["المنسوجات والملابس", "الغزل والنسيج والتريكو والصباغة والملابس الجاهزة."],
  "food-beverage": ["تصنيع الأغذية والمشروبات", "الأغذية المصنّعة والمشروبات والحلويات والتصنيع لحساب الغير."],
  "chemicals-petrochemicals": ["الكيماويات والبتروكيماويات", "الكيماويات الصناعية ومشتقات البتروكيماويات والدهانات والطلاءات."],
  "plastics-rubber": ["البلاستيك والمطاط", "الحقن والنفخ والأفلام والمواسير ومكونات المطاط."],
  "metal-steel": ["تصنيع المعادن والصلب", "الهياكل المعدنية والصاج والمسبوكات والمطروقات وأعمال التشغيل."],
  "construction-materials": ["مواد البناء", "الأسمنت والسيراميك والرخام والجرانيت والعزل ومنتجات البناء."],
  "furniture-woodworking": ["الأثاث والأعمال الخشبية", "أثاث المنازل والمكاتب والفنادق والنجارة والألواح."],
  "packaging-printing": ["التعبئة والتغليف والطباعة", "الكرتون المموج والتغليف المرن والملصقات والطباعة التجارية."],
  "electronics-electrical": ["الإلكترونيات والمعدات الكهربائية", "الكابلات ولوحات التوزيع والإضاءة والتجميعات الإلكترونية."],
  "automotive-spare-parts": ["السيارات وقطع الغيار", "مكونات المركبات والفلاتر والبطاريات وقطع الغيار."],
  "pharma-medical": ["الأدوية والمستلزمات الطبية", "الأدوية الجنيسة والمستلزمات الطبية أحادية الاستخدام."],
  "paper-products": ["الورق ومنتجاته", "بكرات الورق والمناديل والكرتون والمنتجات الورقية المحوّلة."],
  "agri-food-processing-equipment": ["معدات الزراعة وتصنيع الأغذية", "الآلات الزراعية والري وخطوط تصنيع الأغذية."],
  "industrial-machinery": ["الآلات الصناعية", "خطوط الإنتاج وتشغيل CNC والمضخات والضواغط والعِدد."],
  "raw-materials": ["المواد الخام", "الخامات المعدنية والقطن والمعادن والراتنجات ومدخلات الصناعة الأساسية."],
  "other-manufacturing": ["صناعات تحويلية أخرى", "تصنيع متخصص لا تشمله الفئات الأخرى."],
};

export const PLAN_AR: Record<string, { nameAr: string; featuresAr: string[] }> = {
  FREE: { nameAr: "المجانية", featuresAr: ["ملف للشركة في الدليل", "حتى 5 عروض منتجات", "طلبات عروض الأسعار المباشرة واستفسارات المشترين", "شارة التوثيق بعد المراجعة"] },
  GROWTH: { nameAr: "النمو", featuresAr: ["كل مزايا المجانية", "حتى 50 عرض منتج", "طلبات عروض الأسعار من قطاعك كله", "تحليلات الملف والعروض", "معرض صور للمنشأة", "ترتيب أعلى في نتائج البحث"] },
  PREMIUM: { nameAr: "المميّزة", featuresAr: ["كل مزايا النمو", "عروض منتجات غير محدودة", "إمكانية الظهور المميّز في الصفحة الرئيسية", "أعلى ترتيب في نتائج البحث", "شارة الملف المميّز"] },
};

type Section = { title: string; titleAr: string; body: string; bodyAr: string };
export const SUPPLIER_EXTRAS: Record<string, { nameAr: string; taglineAr: string; descriptionAr?: string; brandColor?: string; hours?: { days: number[]; open: string; close: string }; linkedinUrl?: string; facebookUrl?: string; sections?: Section[] }> = {
  "nile-polymer-industries": {
    nameAr: "النيل للصناعات البلاستيكية", taglineAr: "منتجات بلاستيكية بالحقن والنفخ منذ 1998", brandColor: "#1F4E79",
    descriptionAr: "تشغّل النيل للصناعات البلاستيكية 46 ماكينة حقن و12 ماكينة نفخ في مصنعين بمدينة العاشر من رمضان. ننتج العبوات المنزلية والصناديق الصناعية والأغطية والقطع الفنية حسب الطلب لعملاء السلع الاستهلاكية والزراعة والسيارات في مصر والخليج وشرق أفريقيا.",
    hours: { days: [0, 1, 2, 3, 4], open: "08:00", close: "17:00" }, linkedinUrl: "https://www.linkedin.com/company/example-nile-polymer", facebookUrl: "https://www.facebook.com/example.nilepolymer",
    sections: [
      { title: "Quality system", titleAr: "نظام الجودة", body: "Every production lot is sampled per ISO 2859-1 and tested for dimensions, drop impact and top load. Food-contact lines run in a segregated hall with positive pressure.", bodyAr: "تُسحب عينات من كل دفعة إنتاج وفق ISO 2859-1 وتُختبر الأبعاد ومقاومة السقوط والتحميل العلوي. وتعمل خطوط المنتجات الملامسة للغذاء في صالة منفصلة بضغط هواء إيجابي." },
      { title: "After-sales and tooling", titleAr: "خدمة ما بعد البيع والقوالب", body: "Customer moulds are stored and maintained free of charge for as long as orders continue. We keep spare inserts for repeat colours and logos.", bodyAr: "نخزّن قوالب العملاء ونصونها مجانًا طالما استمرت الطلبات، ونحتفظ بقطع غيار للألوان والشعارات المتكررة." },
    ],
  },
  "suez-gulf-steel-structures": { nameAr: "خليج السويس للهياكل المعدنية", taglineAr: "مبانٍ معدنية سابقة التجهيز وأعمال تصنيع ثقيلة", brandColor: "#8A3B12", hours: { days: [0, 1, 2, 3, 4, 6], open: "07:30", close: "16:30" } },
  "mahalla-cotton-mills": { nameAr: "مصانع المحلة للقطن", taglineAr: "غزل وأقمشة ومفروشات من القطن المصري", brandColor: "#0E7490" },
  "delta-fresh-foods": { nameAr: "دلتا للأغذية الطازجة", taglineAr: "خضروات مجمّدة ولب فاكهة وتصنيع لحساب الغير", brandColor: "#2F7D3A" },
  "obour-corrugated-packaging": { nameAr: "العبور للكرتون المموج", taglineAr: "كراتين مموجة وعلب مطبوعة" },
  "borg-arab-chemical-co": { nameAr: "برج العرب للكيماويات", taglineAr: "طلاءات صناعية ولواصق وكيماويات متخصصة" },
  "damietta-craft-furniture": { nameAr: "دمياط للأثاث الحرفي", taglineAr: "أثاث خشب طبيعي وأثاث تعاقدي من دمياط", brandColor: "#6B4226" },
  "sadat-city-cables-wires": { nameAr: "السادات للكابلات والأسلاك", taglineAr: "كابلات قوى جهد منخفض وأسلاك مباني" },
  "october-auto-components": { nameAr: "أكتوبر لمكونات السيارات", taglineAr: "فلاتر وقطع فرامل ومكونات مطاط" },
  "badr-medical-supplies": { nameAr: "بدر للمستلزمات الطبية", taglineAr: "مستلزمات طبية معقّمة أحادية الاستخدام" },
  "ramadan-precision-machining": { nameAr: "رمضان للتشغيل الدقيق", taglineAr: "تشغيل CNC وعِدد وقطع غيار", brandColor: "#16181B" },
  "upper-egypt-agro-equipment": { nameAr: "الصعيد للمعدات الزراعية", taglineAr: "أنظمة ري ومعدات ما بعد الحصاد" },
  "qena-paper-converting": { nameAr: "قنا لتحويل الورق", taglineAr: "ورق كرافت وأكياس ورقية ومناديل" },
  "red-sea-minerals-trading": { nameAr: "البحر الأحمر لتجارة الخامات", taglineAr: "فلسبار وكاولين ورمل سيليكا وتلك" },
  "sinai-stone-marble": { nameAr: "سيناء للأحجار والرخام", taglineAr: "ألواح وبلاطات رخام الجلالة والجرانيت" },
  "delta-weave-textiles": { nameAr: "دلتا ويف للمنسوجات", taglineAr: "أقمشة تريكو وتصنيع ملابس رياضية" },
};

type ExpertSeed = {
  email: string; name: string; headline: string; headlineAr: string; bio: string; bioAr: string; specialties: string; industries: string; languages: string;
  governorate: string; city: string; years: number; rateType: string; rateMin: number | null; rateMax: number | null; free: boolean; verified: boolean;
};

export const EXPERTS: ExpertSeed[] = [
  {
    email: "expert@rafid.test", name: "Eng. Hany Abdelaziz", headline: "Lean manufacturing & OEE improvement for plastics and packaging plants",
    headlineAr: "التصنيع الرشيق ورفع كفاءة المعدات لمصانع البلاستيك والتغليف",
    bio: "Former plant manager with 18 years in injection moulding and corrugated packaging. I run 6–10 week shop-floor programmes: OEE baselining, SMED changeovers, scrap reduction and daily management boards. Typical result: 12–25% more output from the same machines.",
    bioAr: "مدير مصنع سابق بخبرة 18 عامًا في الحقن والكرتون المموج. أقدّم برامج ميدانية من 6 إلى 10 أسابيع: قياس كفاءة المعدات، وتقليل وقت تغيير القوالب، وخفض الهالك، ولوحات الإدارة اليومية. النتيجة المعتادة: زيادة الإنتاج 12–25% بنفس الماكينات.",
    specialties: "OPERATIONS,QUALITY", industries: "Plastics, Packaging, Metal fabrication", languages: "ar,en", governorate: "Sharqia", city: "10th of Ramadan City",
    years: 18, rateType: "DAILY", rateMin: 6000, rateMax: 9000, free: true, verified: true,
  },
  {
    email: "export.expert@rafid.test", name: "Dina Mostafa", headline: "Export readiness: EU & Gulf market entry, certification and buyer meetings",
    headlineAr: "الجاهزية للتصدير: دخول أسواق أوروبا والخليج والشهادات ولقاءات المشترين",
    bio: "I help Egyptian manufacturers sell abroad: choosing target markets, preparing export documentation, CE/Halal/SASO certification roadmaps, pricing for Incoterms, and preparing for trade fairs. Previously export manager at a textile group exporting to 14 countries.",
    bioAr: "أساعد المصنّعين المصريين على البيع للخارج: اختيار الأسواق المستهدفة، وإعداد مستندات التصدير، وخطط شهادات CE والحلال وSASO، والتسعير وفق شروط التجارة الدولية، والاستعداد للمعارض. عملت سابقًا مديرة تصدير في مجموعة نسيج تصدّر إلى 14 دولة.",
    specialties: "EXPORT,MARKETING,LEGAL", industries: "Textiles, Food, Furniture", languages: "ar,en", governorate: "Cairo", city: "New Cairo",
    years: 12, rateType: "PROJECT", rateMin: 25000, rateMax: 80000, free: false, verified: true,
  },
  {
    email: "finance.expert@rafid.test", name: "Ahmed Samir, CMA", headline: "Product costing, cash flow and pricing for small and mid-size factories",
    headlineAr: "تكاليف المنتجات والتدفق النقدي والتسعير للمصانع الصغيرة والمتوسطة",
    bio: "Certified management accountant. I build product cost models from your BOMs and routings, find which products actually make money, and set up a 13-week cash-flow forecast your bank will trust.",
    bioAr: "محاسب إداري معتمد. أبني نماذج تكلفة المنتجات من قوائم المواد ومسارات التشغيل، وأحدد المنتجات الرابحة فعلًا، وأعدّ توقعًا للتدفق النقدي لمدة 13 أسبوعًا يثق به البنك.",
    specialties: "FINANCE,STRATEGY", industries: "Food, Chemicals, Furniture", languages: "ar", governorate: "Giza", city: "6th of October City",
    years: 15, rateType: "HOURLY", rateMin: 900, rateMax: 1500, free: true, verified: false,
  },
  {
    email: "digital.expert@rafid.test", name: "Mariam Farouk", headline: "B2B digital sales: websites, catalogues and lead generation for manufacturers",
    headlineAr: "المبيعات الرقمية بين الشركات: المواقع والكتالوجات وجذب العملاء للمصنّعين",
    bio: "I set up the digital side of industrial sales: product catalogues buyers can search, LinkedIn and Google Ads that bring RFQs, and a simple CRM so no lead is lost.",
    bioAr: "أؤسس الجانب الرقمي للمبيعات الصناعية: كتالوجات منتجات قابلة للبحث، وحملات لينكدإن وإعلانات جوجل تجلب طلبات عروض الأسعار، ونظام بسيط لإدارة العملاء حتى لا تضيع أي فرصة.",
    specialties: "DIGITAL,MARKETING", industries: "Packaging, Electrical, Construction materials", languages: "ar,en", governorate: "Alexandria", city: "Smouha",
    years: 9, rateType: "PROJECT", rateMin: 15000, rateMax: 45000, free: true, verified: true,
  },
  {
    email: "quality.expert@rafid.test", name: "Eng. Tamer Kamal", headline: "ISO 9001 / 22000 / 13485 implementation and audit preparation",
    headlineAr: "تطبيق أنظمة ISO 9001 و22000 و13485 والاستعداد للمراجعات",
    bio: "Lead auditor for quality, food-safety and medical-device systems. I take factories from zero to certification in 4–6 months, or prepare you for a customer audit in weeks.",
    bioAr: "مراجع رئيسي لأنظمة الجودة وسلامة الغذاء والأجهزة الطبية. أنقل المصانع من الصفر إلى الحصول على الشهادة خلال 4–6 أشهر، أو أجهّزك لمراجعة العميل خلال أسابيع.",
    specialties: "QUALITY,LEGAL", industries: "Food, Pharma & medical, Plastics", languages: "ar,en", governorate: "Cairo", city: "Badr City",
    years: 20, rateType: "PROJECT", rateMin: 40000, rateMax: 120000, free: false, verified: true,
  },
  {
    email: "pending.expert@rafid.test", name: "Omar Nabil", headline: "Supply chain and procurement for import-dependent manufacturers",
    headlineAr: "سلاسل الإمداد والمشتريات للمصنّعين المعتمدين على الاستيراد",
    bio: "Procurement lead with experience reducing raw-material lead times and building local sourcing alternatives for imported components.",
    bioAr: "مسؤول مشتريات بخبرة في تقليل مدد توريد الخامات وبناء بدائل توريد محلية للمكونات المستوردة.",
    specialties: "SUPPLY", industries: "Automotive, Electrical", languages: "ar,en", governorate: "Qalyubia", city: "Obour City",
    years: 7, rateType: "DAILY", rateMin: 4000, rateMax: null, free: false, verified: false,
  },
];

/**
 * Idempotent: fills empty bilingual / customization fields and adds sample experts if none exist.
 * Never overwrites values that are already set.
 */
export async function applyUpgrade(db: PrismaClient, expertPasswordHash: string) {
  for (const [slug, [nameAr, descriptionAr]] of Object.entries(CATEGORY_AR)) {
    await db.category.updateMany({ where: { slug, nameAr: null }, data: { nameAr } });
    await db.category.updateMany({ where: { slug, descriptionAr: null }, data: { descriptionAr } });
  }
  for (const [code, v] of Object.entries(PLAN_AR)) {
    await db.plan.updateMany({ where: { code, nameAr: null }, data: { nameAr: v.nameAr } });
    await db.plan.updateMany({ where: { code, featuresAr: "[]" }, data: { featuresAr: JSON.stringify(v.featuresAr) } });
  }
  for (const [slug, x] of Object.entries(SUPPLIER_EXTRAS)) {
    const s = await db.supplier.findUnique({ where: { slug }, include: { _count: { select: { sections: true } } } });
    if (!s) continue;
    await db.supplier.update({
      where: { id: s.id },
      data: {
        nameAr: s.nameAr ?? x.nameAr,
        taglineAr: s.taglineAr ?? x.taglineAr,
        descriptionAr: s.descriptionAr ?? x.descriptionAr ?? null,
        brandColor: s.brandColor ?? x.brandColor ?? null,
        hours: s.hours ?? (x.hours ? JSON.stringify(x.hours) : null),
        linkedinUrl: s.linkedinUrl ?? x.linkedinUrl ?? null,
        facebookUrl: s.facebookUrl ?? x.facebookUrl ?? null,
      },
    });
    if (x.sections && s._count.sections === 0) {
      for (const [k, sec] of x.sections.entries()) await db.supplierSection.create({ data: { supplierId: s.id, sortOrder: k, ...sec } });
    }
  }
  if ((await db.expert.count()) === 0) {
    for (const [k, e] of EXPERTS.entries()) {
      const existing = await db.user.findUnique({ where: { email: e.email } });
      if (existing) continue;
      const owner = await db.user.create({ data: { email: e.email, name: e.name, passwordHash: expertPasswordHash, role: "EXPERT", phone: "+20 100 777 0000" } });
      await db.expert.create({
        data: {
          ownerId: owner.id, slug: e.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: e.name, headline: e.headline, headlineAr: e.headlineAr,
          bio: e.bio, bioAr: e.bioAr, specialties: e.specialties, industries: e.industries, languages: e.languages, governorate: e.governorate, city: e.city,
          yearsExperience: e.years, rateType: e.rateType, rateMin: e.rateMin, rateMax: e.rateMax, freeConsultation: e.free,
          linkedinUrl: `https://www.linkedin.com/in/example-expert-${k + 1}`, email: e.email.replace("@rafid.test", "@example.com"), phone: "+20 100 777 0000",
          status: e.email.startsWith("pending") ? "PENDING" : "APPROVED", verified: e.verified, verifiedAt: e.verified ? new Date() : null,
          createdAt: new Date(Date.now() - (90 - k * 12) * 86400000),
        },
      });
    }
    console.log(`Added ${EXPERTS.length} sample experts.`);
  }
}
