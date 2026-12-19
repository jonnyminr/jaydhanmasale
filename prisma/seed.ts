import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Swap SEED_IMAGE_BASE to your Cloudinary folder URL after uploading product photos, e.g.:
 * SEED_IMAGE_BASE="https://res.cloudinary.com/your-cloud-name/image/upload/v1/masale"
 */
const IMAGE_BASE = process.env.SEED_IMAGE_BASE || "/images/spices";

interface SeedVariant {
  weightGram: number;
  priceInr: number; // paise
  stock: number;
  sku: string;
}

interface SeedProduct {
  name: string;
  slug: string;
  categorySlug: string;
  description: string;
  ingredients: string;
  usageTips: string;
  shelfLife: string;
  origin: string;
  imageUrl: string;
  isFeatured: boolean;
  variants: SeedVariant[];
}

const CATEGORIES = [
  {
    name: "Maharashtrian Special",
    slug: "maharashtrian-special",
    description:
      "Traditional regional roasted masale including Ghati, Malvani, Agri, Kala, Misal, and Goda blends.",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    sortOrder: 1,
  },
  {
    name: "Non-Veg & Biryani",
    slug: "non-veg-biryani",
    description:
      "Rich slow-cooked Mutton, Chicken, and aromatic Chicken Biryani blends.",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    sortOrder: 2,
  },
  {
    name: "Blended Masale",
    slug: "blended-masale",
    description:
      "Everyday house blends crafted for fragrant pulao, dals, and homestyle gravies.",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    sortOrder: 3,
  },
  {
    name: "Ground Spices",
    slug: "ground-spices",
    description:
      "100% pure single-origin coriander, turmeric, spicy chilli, and Kashmiri chilli powders.",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    sortOrder: 4,
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    name: "Sp. Ghati Masala",
    slug: "sp-ghati-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Authentic Sahyadri Ghati masala slow-roasted with dry coconut, fiery red chillies, and whole spices for bold rustic curries.",
    ingredients:
      "Red Chillies, Coriander, Cumin, Dry Coconut, Sesame, Cloves, Cinnamon, Black Pepper, Stone Flower, Bay Leaf, Asafoetida",
    usageTips: "Use 1–2 tsp for rassa bhaji, pithla, or spicy dry sabzis.",
    shelfLife: "9 months from packaging",
    origin: "Western Ghats Blend",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 6000, stock: 50, sku: "JM-GHT-100" },
      { weightGram: 1000, priceInr: 56000, stock: 20, sku: "JM-GHT-1000" },
    ],
  },
  {
    name: "Sp. Malvani Masala",
    slug: "sp-malvani-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Coastal Konkan 16-spice blend balanced with Bedgi chillies, tirphal, coriander, and warm aromatics for authentic Malvani curries.",
    ingredients:
      "Bedgi Chilli, Coriander, Cumin, Fennel, Black Pepper, Cloves, Cinnamon, Star Anise, Nutmeg, Mace, Triphal, Stone Flower",
    usageTips: "Ideal for Malvani fish curry, kombdi vade, and kaju usal.",
    shelfLife: "9 months from packaging",
    origin: "Konkan Coast Blend",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 7600, stock: 45, sku: "JM-MLV-100" },
      { weightGram: 1000, priceInr: 72000, stock: 18, sku: "JM-MLV-1000" },
    ],
  },
  {
    name: "Sp. Agri Masala",
    slug: "sp-agri-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Signature Raigad & Thane Agri-Koli masala crafted for robust heat, deep colour, and rich coastal flavour.",
    ingredients:
      "Guntur & Kashmiri Chilli, Coriander, Cumin, Black Pepper, Cloves, Cardamom, Cinnamon, Mustard, Fenugreek, Turmeric",
    usageTips: "Add 1.5 tsp while roasting onion-garlic paste for Agri curries.",
    shelfLife: "9 months from packaging",
    origin: "Raigad Coastal Blend",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 8000, stock: 42, sku: "JM-AGR-100" },
      { weightGram: 1000, priceInr: 76000, stock: 15, sku: "JM-AGR-1000" },
    ],
  },
  {
    name: "Sp. Mutton Masala",
    slug: "sp-mutton-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Rich slow-roasted blend of black cardamom, stone flower, nutmeg, and Guntur chilli tailored for tender slow-simmered mutton.",
    ingredients:
      "Coriander, Red Chilli, Cumin, Black Cardamom, Cloves, Cinnamon, Black Pepper, Mace, Nutmeg, Stone Flower, Dry Ginger",
    usageTips: "Marinate or slow-braise with caramelized onions for thick mutton rassa.",
    shelfLife: "9 months from packaging",
    origin: "House Non-Veg Blend",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 9600, stock: 48, sku: "JM-MTN-100" },
      { weightGram: 1000, priceInr: 96000, stock: 14, sku: "JM-MTN-1000" },
    ],
  },
  {
    name: "Sp. Chicken Masala",
    slug: "sp-chicken-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Balanced aromatic blend of roasted coriander, Kashmiri chilli, kasuri methi, and warm whole spices for homestyle chicken curries.",
    ingredients:
      "Coriander, Kashmiri Chilli, Cumin, Turmeric, Kasuri Methi, Cloves, Cinnamon, Green Cardamom, Black Pepper, Garlic, Ginger",
    usageTips: "Use 2 tsp per 500g chicken for gravy, sukka, or tandoori style.",
    shelfLife: "9 months from packaging",
    origin: "House Non-Veg Blend",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 9800, stock: 50, sku: "JM-CHK-100" },
      { weightGram: 1000, priceInr: 96000, stock: 16, sku: "JM-CHK-1000" },
    ],
  },
  {
    name: "Chicken Biryani Masala",
    slug: "chicken-biryani-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Royal dum biryani masala combining shahi jeera, green & black cardamom, mace, star anise, and fragrant dried rose petals.",
    ingredients:
      "Shahi Jeera, Green Cardamom, Black Cardamom, Mace, Nutmeg, Cinnamon, Cloves, Bay Leaf, Star Anise, Rose Petals, White Pepper",
    usageTips: "Layer 1.5 tbsp between basmati rice and chicken masala before sealing for dum.",
    shelfLife: "9 months from packaging",
    origin: "Shahi Dum Blend",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 13000, stock: 40, sku: "JM-CBR-100" },
      { weightGram: 1000, priceInr: 120000, stock: 12, sku: "JM-CBR-1000" },
    ],
  },
  {
    name: "Veg Pulao Masala",
    slug: "veg-pulao-masala",
    categorySlug: "blended-masale",
    description:
      "Delicately spiced aromatic blend of green cardamom, fennel, cinnamon, and bay leaf for fragrant vegetable pulao and tehri.",
    ingredients:
      "Coriander, Fennel, Shahi Jeera, Green Cardamom, Cinnamon, Cloves, Bay Leaf, Black Pepper, Mace, Nutmeg",
    usageTips: "Stir 1.5 tsp into sizzling ghee with basmati rice and seasonal vegetables.",
    shelfLife: "9 months from packaging",
    origin: "Aromatic Rice Blend",
    imageUrl: `${IMAGE_BASE}/cardamom.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 13000, stock: 38, sku: "JM-VPL-100" },
      { weightGram: 1000, priceInr: 120000, stock: 10, sku: "JM-VPL-1000" },
    ],
  },
  {
    name: "Sp. Garam Masala",
    slug: "sp-garam-masala",
    categorySlug: "blended-masale",
    description:
      "Our flagship slow-roasted 14-spice finishing blend stone-milled to deliver rich warmth and fresh aroma to everyday dals and curries.",
    ingredients:
      "Coriander, Cumin, Black Pepper, Green Cardamom, Black Cardamom, Cloves, Cinnamon, Bay Leaf, Nutmeg, Mace, Fennel, Star Anise, Shahi Jeera, Dry Ginger",
    usageTips: "Sprinkle 1/2 tsp at the end of cooking and cover for 2 minutes.",
    shelfLife: "9 months from packaging",
    origin: "14-Spice House Blend",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 7600, stock: 65, sku: "JM-GRM-100" },
      { weightGram: 1000, priceInr: 72000, stock: 22, sku: "JM-GRM-1000" },
    ],
  },
  {
    name: "Sp. Kala Masala",
    slug: "sp-kala-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Dark-roasted traditional Maharashtrian Kala Masala with toasted dry coconut, sesame, dagad phool, and earthy whole spices.",
    ingredients:
      "Coriander, Dry Coconut, Sesame Seeds, Black Pepper, Cumin, Cloves, Cinnamon, Stone Flower, Bay Leaf, Red Chilli, Asafoetida",
    usageTips: "Perfect for bharli vangi, amti, shev bhaji, and kala mutton.",
    shelfLife: "9 months from packaging",
    origin: "Deccan Roast Blend",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 7200, stock: 46, sku: "JM-KLM-100" },
      { weightGram: 1000, priceInr: 64000, stock: 16, sku: "JM-KLM-1000" },
    ],
  },
  {
    name: "Sp. Misal Masala",
    slug: "sp-misal-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Punchy Puneri & Kolhapuri tarri masala crafted to build fiery red kat over sprouted matki usal.",
    ingredients:
      "Byadgi & Guntur Chilli, Coriander, Cumin, Dry Coconut, Sesame, Cloves, Cinnamon, Black Pepper, Stone Flower, Dry Ginger, Turmeric",
    usageTips: "Bloom 2 tbsp in warm oil with garlic-ginger paste for authentic misal tarri.",
    shelfLife: "9 months from packaging",
    origin: "Kolhapur & Pune Style",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 6800, stock: 54, sku: "JM-MSL-100" },
      { weightGram: 1000, priceInr: 64000, stock: 18, sku: "JM-MSL-1000" },
    ],
  },
  {
    name: "Sp. Goda Masala",
    slug: "sp-goda-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Mild, fragrant sweet-spice Maharashtrian blend featuring toasted sesame, dry coconut, nagkesar, and stone flower.",
    ingredients:
      "Coriander, Dry Coconut, White Sesame, Cumin, Cinnamon, Cloves, Black Cardamom, Bay Leaf, Nagkesar, Stone Flower, Asafoetida",
    usageTips: "Essential for masale bhat, katachi amti, and festive varan-bhat.",
    shelfLife: "9 months from packaging",
    origin: "Heritage Puneri Blend",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 6800, stock: 48, sku: "JM-GDA-100" },
      { weightGram: 1000, priceInr: 64000, stock: 15, sku: "JM-GDA-1000" },
    ],
  },
  {
    name: "Coriander Powder",
    slug: "coriander-powder",
    categorySlug: "ground-spices",
    description:
      "Fragrant Kota coriander seeds lightly toasted and coarsely stone-milled for bright, citrusy body in everyday cooking.",
    ingredients: "100% Pure Roasted Coriander Seeds (Coriandrum sativum)",
    usageTips: "Add 1–2 tsp to tomato-onion bases to naturally thicken gravies.",
    shelfLife: "9 months from packaging",
    origin: "Kota, Rajasthan",
    imageUrl: `${IMAGE_BASE}/kasuri-methi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 4000, stock: 70, sku: "JM-COR-100" },
      { weightGram: 1000, priceInr: 36000, stock: 26, sku: "JM-COR-1000" },
    ],
  },
  {
    name: "Turmeric Powder",
    slug: "turmeric-powder",
    categorySlug: "ground-spices",
    description:
      "High-curcumin Selam & Sangli turmeric rhizomes sun-cured and cold-ground for deep golden colour and earthy aroma.",
    ingredients: "100% Pure Dried Turmeric Rhizomes (Curcuma longa)",
    usageTips: "Use 1/2 tsp in dals, sabzis, or warm haldi milk with crushed black pepper.",
    shelfLife: "12 months from packaging",
    origin: "Sangli & Selam",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 5000, stock: 75, sku: "JM-TRM-100" },
      { weightGram: 1000, priceInr: 48000, stock: 28, sku: "JM-TRM-1000" },
    ],
  },
  {
    name: "Spicy Chili Powder",
    slug: "spicy-chili-powder",
    categorySlug: "ground-spices",
    description:
      "Sun-dried stemless Guntur & Lavangi red chillies milled pure for crisp, clean heat with zero artificial colour.",
    ingredients: "100% Pure Stemless Red Chillies",
    usageTips: "Use sparingly for tadkas, chutneys, and spicy regional curries.",
    shelfLife: "12 months from packaging",
    origin: "Guntur & Sankeshwar",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 5000, stock: 68, sku: "JM-SCH-100" },
      { weightGram: 1000, priceInr: 48000, stock: 24, sku: "JM-SCH-1000" },
    ],
  },
  {
    name: "Kashmiri Chili Powder",
    slug: "kashmiri-chili-powder",
    categorySlug: "ground-spices",
    description:
      "Vibrant crimson Kashmiri chillies with gentle smoky warmth and 100% natural colour—zero synthetic red dye.",
    ingredients: "100% Stemless Kashmiri Red Chillies",
    usageTips: "Bloom gently in warm ghee or oil for butter paneer, rogan josh, and tandoori.",
    shelfLife: "12 months from packaging",
    origin: "Pampore, Kashmir",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 10000, stock: 58, sku: "JM-KCH-100" },
      { weightGram: 1000, priceInr: 98000, stock: 18, sku: "JM-KCH-1000" },
    ],
  },
];

async function main() {
  console.log("Seeding Jaydhan Masale database with 15 products...");

  // Temporary development credentials only.
  // Change these credentials and enforce a strong password policy before going live.
  const customerPasswordHash = await bcrypt.hash("0000", 12);
  const adminPasswordHash = await bcrypt.hash("admin", 12);

  const aryan = await prisma.user.upsert({
    where: { phone: "9820012345" },
    update: {
      name: "Aryan Sharma",
      username: "aryan",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
    create: {
      name: "Aryan Sharma",
      username: "aryan",
      phone: "9820012345",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  await prisma.user.upsert({
    where: { phone: "9999999999" },
    update: {
      name: "Store Owner",
      username: "admin",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      name: "Store Owner",
      username: "admin",
      phone: "9999999999",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: aryan.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: aryan.id,
        fullName: "Aryan Sharma",
        phone: "9820012345",
        line1: "402, Saffron Residency, MG Road",
        line2: "Near Shivaji Park",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400028",
        isDefault: true,
      },
    });
  }

  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "Jaydhan Masale",
      fssaiNumber: "11524000000000",
      supportEmail: "namaste@jaydhanmasale.in",
      supportPhone: "+91 98200 00000",
      freeShippingAbovePaise: 99900,
      baseShippingPaise: 5500,
      per500gAdditionalPaise: 2500,
    },
  });

  // Upsert the 4 active categories
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // Remove unwanted old products (or deactivate if referenced by existing OrderItems)
  const targetSlugs = PRODUCTS.map((p) => p.slug);
  const unwantedProducts = await prisma.product.findMany({
    where: { slug: { notIn: targetSlugs } },
    include: {
      variants: {
        include: {
          _count: { select: { orderItems: true } },
        },
      },
    },
  });

  for (const oldProduct of unwantedProducts) {
    const hasOrders = oldProduct.variants.some((v) => v._count.orderItems > 0);
    if (hasOrders) {
      await prisma.product.update({
        where: { id: oldProduct.id },
        data: { isActive: false, isFeatured: false },
      });
    } else {
      await prisma.product.delete({ where: { id: oldProduct.id } });
    }
  }

  // Upsert the 15 products and keep only their 100g & 1kg variants
  for (const item of PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for ${item.categorySlug}`);
    }

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        ingredients: item.ingredients,
        usageTips: item.usageTips,
        shelfLife: item.shelfLife,
        origin: item.origin,
        imageUrl: item.imageUrl,
        categoryId,
        isActive: true,
        isFeatured: item.isFeatured,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        ingredients: item.ingredients,
        usageTips: item.usageTips,
        shelfLife: item.shelfLife,
        origin: item.origin,
        imageUrl: item.imageUrl,
        categoryId,
        isActive: true,
        isFeatured: item.isFeatured,
      },
    });

    const targetWeights = item.variants.map((v) => v.weightGram);
    await prisma.productVariant.deleteMany({
      where: {
        productId: product.id,
        weightGram: { notIn: targetWeights },
        orderItems: { none: {} },
      },
    });

    for (const variant of item.variants) {
      await prisma.productVariant.upsert({
        where: {
          productId_weightGram: {
            productId: product.id,
            weightGram: variant.weightGram,
          },
        },
        update: {
          priceInr: variant.priceInr,
          stock: variant.stock,
          sku: variant.sku,
        },
        create: {
          productId: product.id,
          weightGram: variant.weightGram,
          priceInr: variant.priceInr,
          stock: variant.stock,
          sku: variant.sku,
        },
      });
    }
  }

  // Clean up old unused categories with 0 products
  await prisma.category.deleteMany({
    where: {
      slug: { notIn: CATEGORIES.map((c) => c.slug) },
      products: { none: {} },
    },
  });

  console.log(
    `Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} active masale (100g & 1kg), and demo accounts.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
