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
    name: "Ground Spices",
    slug: "ground-spices",
    description:
      "Cold-milled single-origin powders rich in natural volatile oils and authentic colour.",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    sortOrder: 1,
  },
  {
    name: "Whole Spices",
    slug: "whole-spices",
    description:
      "Hand-sorted whole pods, berries, buds, and barks for tempering and slow infusions.",
    imageUrl: `${IMAGE_BASE}/cardamom.svg`,
    sortOrder: 2,
  },
  {
    name: "Blended Masale",
    slug: "blended-masale",
    description:
      "Small-batch cast-iron roasted blends crafted from classic regional recipes.",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    sortOrder: 3,
  },
  {
    name: "Regional & Herb Mixes",
    slug: "regional-mixes",
    description:
      "Shade-dried aromatic leaves and compounded kitchen essentials from specialist regions.",
    imageUrl: `${IMAGE_BASE}/kasuri-methi.svg`,
    sortOrder: 4,
  },
  {
    name: "Specialty Roasts",
    slug: "specialty-roasts",
    description:
      "Seasonal regional dry-chutneys and temple-style spice mixes (expanding soon).",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    sortOrder: 5,
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    name: "Selam & Lakadong Haldi",
    slug: "haldi-turmeric-powder",
    categorySlug: "ground-spices",
    description:
      "High-curcumin heirloom turmeric rhizomes sun-cured and stone-ground at low temperature for deep golden colour and warm, earthy flavour.",
    ingredients: "100% Pure Dried Turmeric Rhizomes (Curcuma longa)",
    usageTips: "Use 1/2 tsp in dals, sabzis, or warm haldi doodh with crushed black pepper.",
    shelfLife: "12 months from packaging",
    origin: "Meghalaya & Tamil Nadu",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 7900, stock: 45, sku: "JM-HLD-050" },
      { weightGram: 100, priceInr: 12900, stock: 60, sku: "JM-HLD-100" },
      { weightGram: 250, priceInr: 28900, stock: 35, sku: "JM-HLD-250" },
      { weightGram: 500, priceInr: 52900, stock: 22, sku: "JM-HLD-500" },
    ],
  },
  {
    name: "Kashmiri Lal Mirch",
    slug: "kashmiri-lal-mirch",
    categorySlug: "ground-spices",
    description:
      "Stem-removed Pampore and Byadgi chillies milled for vibrant crimson hue and smoky mild warmth without synthetic dyes.",
    ingredients: "100% Stemless Kashmiri & Byadgi Red Chillies",
    usageTips: "Bloom gently in warm ghee or oil for rogan josh, butter paneer, and tandoori marinades.",
    shelfLife: "12 months from packaging",
    origin: "Pampore & Byadgi",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 9500, stock: 40, sku: "JM-MLR-050" },
      { weightGram: 100, priceInr: 16500, stock: 55, sku: "JM-MLR-100" },
      { weightGram: 250, priceInr: 37900, stock: 30, sku: "JM-MLR-250" },
      { weightGram: 500, priceInr: 69900, stock: 18, sku: "JM-MLR-500" },
    ],
  },
  {
    name: "Kumbharwad Dhania Powder",
    slug: "dhania-coriander-powder",
    categorySlug: "ground-spices",
    description:
      "Fragrant green-tinged Kota coriander seeds lightly toasted and coarsely milled to deliver citrusy body to gravies.",
    ingredients: "100% Pure Roasted Coriander Seeds (Coriandrum sativum)",
    usageTips: "Add 1–2 tsp to tomato-onion bases to naturally thicken curries with bright aroma.",
    shelfLife: "9 months from packaging",
    origin: "Kota, Rajasthan",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 5900, stock: 50, sku: "JM-DHN-050" },
      { weightGram: 100, priceInr: 9900, stock: 64, sku: "JM-DHN-100" },
      { weightGram: 250, priceInr: 21900, stock: 40, sku: "JM-DHN-250" },
      { weightGram: 500, priceInr: 39900, stock: 25, sku: "JM-DHN-500" },
    ],
  },
  {
    name: "Unjha Roasted Jeera Powder",
    slug: "jeera-cumin-powder",
    categorySlug: "ground-spices",
    description:
      "Bold Unjha cumin seeds slow-roasted in iron pans and ground fresh for nutty, smoky depth in raitas and chaats.",
    ingredients: "100% Slow-Roasted Unjha Cumin Seeds",
    usageTips: "Sprinkle directly over dahi raita, jaljeera, or finished tadka.",
    shelfLife: "9 months from packaging",
    origin: "Unjha, Gujarat",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 7500, stock: 48, sku: "JM-JRA-050" },
      { weightGram: 100, priceInr: 13500, stock: 52, sku: "JM-JRA-100" },
      { weightGram: 250, priceInr: 29900, stock: 28, sku: "JM-JRA-250" },
      { weightGram: 500, priceInr: 55900, stock: 16, sku: "JM-JRA-500" },
    ],
  },
  {
    name: "Royal Garam Masala",
    slug: "royal-garam-masala",
    categorySlug: "blended-masale",
    description:
      "Our flagship 14-spice finishing blend balanced with Malabar black pepper, green & black cardamom, mace, cloves, and Ceylon cinnamon.",
    ingredients:
      "Coriander, Cumin, Black Pepper, Green Cardamom, Black Cardamom, Cloves, Cinnamon, Bay Leaf, Nutmeg, Mace, Fennel, Star Anise, Shahi Jeera, Dry Ginger",
    usageTips: "Stir 1/2 tsp into curries just 2 minutes before switching off the flame.",
    shelfLife: "9 months from packaging",
    origin: "House Blend (14 Spices)",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 10900, stock: 55, sku: "JM-GRM-050" },
      { weightGram: 100, priceInr: 18900, stock: 70, sku: "JM-GRM-100" },
      { weightGram: 250, priceInr: 42900, stock: 34, sku: "JM-GRM-250" },
      { weightGram: 500, priceInr: 79900, stock: 15, sku: "JM-GRM-500" },
    ],
  },
  {
    name: "Everyday Kitchen King",
    slug: "kitchen-king-masala",
    categorySlug: "blended-masale",
    description:
      "Versatile North Indian pantry blend combining roasted aromatics, mild turmeric, dry fenugreek, and subtle tang for daily sabzis.",
    ingredients:
      "Coriander, Cumin, Turmeric, Kashmiri Chilli, Dry Fenugreek, Mustard, Black Pepper, Cloves, Cardamom, Cinnamon, Dry Ginger, Garlic Flakes, Salt",
    usageTips: "Ideal for paneer bhurji, aloo gobhi, mixed veg kadhai, and stuffed parathas.",
    shelfLife: "9 months from packaging",
    origin: "House Blend",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 8900, stock: 42, sku: "JM-KKM-050" },
      { weightGram: 100, priceInr: 15900, stock: 58, sku: "JM-KKM-100" },
      { weightGram: 250, priceInr: 34900, stock: 26, sku: "JM-KKM-250" },
      { weightGram: 500, priceInr: 64900, stock: 12, sku: "JM-KKM-500" },
    ],
  },
  {
    name: "Amritsari Chole Masala",
    slug: "chole-masala",
    categorySlug: "blended-masale",
    description:
      "Tangy, robust Punjabi chickpea blend featuring roasted anardana (pomegranate seeds), black salt, dry mango, and warm cloves.",
    ingredients:
      "Coriander, Anardana, Cumin, Amchoor, Black Salt, Black Pepper, Ginger, Kashmiri Chilli, Cloves, Cinnamon, Cardamom, Bay Leaf",
    usageTips: "Simmer 2 tsp with boiled Kabuli chana and finish with julienned ginger tadka.",
    shelfLife: "9 months from packaging",
    origin: "Amritsar-Style Blend",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 8500, stock: 38, sku: "JM-CHL-050" },
      { weightGram: 100, priceInr: 14900, stock: 50, sku: "JM-CHL-100" },
      { weightGram: 250, priceInr: 32900, stock: 24, sku: "JM-CHL-250" },
      { weightGram: 500, priceInr: 59900, stock: 10, sku: "JM-CHL-500" },
    ],
  },
  {
    name: "Mumbai Pav Bhaji Masala",
    slug: "pav-bhaji-masala",
    categorySlug: "blended-masale",
    description:
      "Street-style Chowpatty blend crafted with Byadgi chillies, fennel, dry mango, and stone flower for buttery, vibrant bhaji.",
    ingredients:
      "Byadgi Chilli, Coriander, Cumin, Fennel, Cinnamon, Black Cardamom, Cloves, Dry Mango, Black Pepper, Stone Flower (Dagad Phool), Turmeric",
    usageTips: "Saute 2 tbsp in salted butter with mashed vegetables and finish with fresh lime.",
    shelfLife: "9 months from packaging",
    origin: "Mumbai-Style Blend",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 8500, stock: 44, sku: "JM-PBM-050" },
      { weightGram: 100, priceInr: 14900, stock: 55, sku: "JM-PBM-100" },
      { weightGram: 250, priceInr: 33500, stock: 29, sku: "JM-PBM-250" },
      { weightGram: 500, priceInr: 61900, stock: 14, sku: "JM-PBM-500" },
    ],
  },
  {
    name: "Udupi Sambar Masala",
    slug: "sambar-masala",
    categorySlug: "blended-masale",
    description:
      "Slow-roasted chana dal, urad dal, Guntur & Byadgi chillies, fenugreek, and fragrant curry leaves milled into classic South Indian sambar podi.",
    ingredients:
      "Coriander, Chana Dal, Urad Dal, Byadgi Chilli, Fenugreek Seeds, Turmeric, Cumin, Black Pepper, Curry Leaves, Hing",
    usageTips: "Whisk 2 tsp into tamarind-toor dal broth along with drumsticks and shallots.",
    shelfLife: "9 months from packaging",
    origin: "Coastal Karnataka Style",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 8900, stock: 36, sku: "JM-SMB-050" },
      { weightGram: 100, priceInr: 15500, stock: 48, sku: "JM-SMB-100" },
      { weightGram: 250, priceInr: 34900, stock: 22, sku: "JM-SMB-250" },
      { weightGram: 500, priceInr: 64900, stock: 11, sku: "JM-SMB-500" },
    ],
  },
  {
    name: "Banarasi Chaat Masala",
    slug: "chaat-masala",
    categorySlug: "regional-mixes",
    description:
      "Zesty, punchy finishing sprinkler with Himalayan black salt, green mango amchoor, roasted cumin, and mint.",
    ingredients:
      "Black Salt (Kala Namak), Amchoor, Roasted Cumin, Coriander, Dry Ginger, Black Pepper, Mint Leaves, Hing, Chilli",
    usageTips: "Dust over cut fruits, roasted sweet potatoes, pakoras, and nimbu pani.",
    shelfLife: "12 months from packaging",
    origin: "Varanasi-Style Blend",
    imageUrl: `${IMAGE_BASE}/kasuri-methi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 6900, stock: 50, sku: "JM-CHT-050" },
      { weightGram: 100, priceInr: 11900, stock: 62, sku: "JM-CHT-100" },
      { weightGram: 250, priceInr: 25900, stock: 31, sku: "JM-CHT-250" },
    ],
  },
  {
    name: "Nagaur Kasuri Methi",
    slug: "nagaur-kasuri-methi",
    categorySlug: "regional-mixes",
    description:
      "Hand-cleaned, shade-dried fenugreek leaves from Nagaur fields—de-stemmed for maximum crispness and bittersweet aroma.",
    ingredients: "100% Shade-Dried Fenugreek Leaves (Trigonella foenum-graecum)",
    usageTips: "Rub 1 tbsp gently between warm palms over dal makhani or butter chicken.",
    shelfLife: "12 months from packaging",
    origin: "Nagaur, Rajasthan",
    imageUrl: `${IMAGE_BASE}/kasuri-methi.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 5500, stock: 60, sku: "JM-KSM-050" },
      { weightGram: 100, priceInr: 9500, stock: 54, sku: "JM-KSM-100" },
      { weightGram: 250, priceInr: 20900, stock: 26, sku: "JM-KSM-250" },
    ],
  },
  {
    name: "Hathras Pure Compounded Hing",
    slug: "hathras-hing-asafoetida",
    categorySlug: "regional-mixes",
    description:
      "Potent resinous asafoetida compounded traditionally so just a pinch releases unmistakable umami warmth in hot ghee.",
    ingredients: "Asafoetida Resin, Edible Gum Arabic, Rice Flour",
    usageTips: "Drop a tiny pinch into smoking ghee before adding dal, kadhi, or jeera aloo.",
    shelfLife: "18 months from packaging",
    origin: "Hathras, Uttar Pradesh",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 14900, stock: 35, sku: "JM-HNG-050" },
      { weightGram: 100, priceInr: 26900, stock: 28, sku: "JM-HNG-100" },
      { weightGram: 250, priceInr: 59900, stock: 8, sku: "JM-HNG-250" },
    ],
  },
  {
    name: "Tellicherry Bold Black Pepper",
    slug: "tellicherry-black-pepper",
    categorySlug: "whole-spices",
    description:
      "Sun-dried late-harvest TGSEB Tellicherry peppercorns prized for high piperine bite and citrusy pine notes.",
    ingredients: "100% Whole Tellicherry Black Peppercorns (Piper nigrum)",
    usageTips: "Crack freshly in a mortar just before finishing rasam, pongal, or soups.",
    shelfLife: "18 months from packaging",
    origin: "Thalassery, Kerala",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 9900, stock: 42, sku: "JM-BPP-050" },
      { weightGram: 100, priceInr: 17900, stock: 46, sku: "JM-BPP-100" },
      { weightGram: 250, priceInr: 41900, stock: 24, sku: "JM-BPP-250" },
      { weightGram: 500, priceInr: 78900, stock: 12, sku: "JM-BPP-500" },
    ],
  },
  {
    name: "Idukki Green Cardamom",
    slug: "idukki-green-cardamom",
    categorySlug: "whole-spices",
    description:
      "Hand-graded 8mm emerald green cardamom pods bursting with sweet, camphoraceous seeds for chai, kheer, and biryanis.",
    ingredients: "100% Whole 8mm Bold Green Cardamom Pods",
    usageTips: "Lightly bruise 2 pods before steeping in masala chai or slow-simmered payasam.",
    shelfLife: "15 months from packaging",
    origin: "Idukki Hills, Kerala",
    imageUrl: `${IMAGE_BASE}/cardamom.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 16900, stock: 32, sku: "JM-CRD-050" },
      { weightGram: 100, priceInr: 29900, stock: 38, sku: "JM-CRD-100" },
      { weightGram: 250, priceInr: 69900, stock: 14, sku: "JM-CRD-250" },
    ],
  },
  {
    name: "Malabar Whole Cloves (Laung)",
    slug: "malabar-whole-cloves",
    categorySlug: "whole-spices",
    description:
      "Plump, oil-rich unopened flower buds selected by hand—intact heads ensure rich eugenol warmth for pulao and spice infusions.",
    ingredients: "100% Whole Dried Clove Buds (Syzygium aromaticum)",
    usageTips: "Temper 3–4 whole cloves in ghee with bay leaves for aromatic jeera rice.",
    shelfLife: "18 months from packaging",
    origin: "Nagercoil & Malabar",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 11500, stock: 40, sku: "JM-CLV-050" },
      { weightGram: 100, priceInr: 20900, stock: 34, sku: "JM-CLV-100" },
      { weightGram: 250, priceInr: 47900, stock: 16, sku: "JM-CLV-250" },
    ],
  },
  {
    name: "Ceylon Sweet Cinnamon Quills",
    slug: "ceylon-cinnamon-dalchini",
    categorySlug: "whole-spices",
    description:
      "Delicate multi-layered true Ceylon cinnamon quills with subtle floral sweetness and ultra-low coumarin.",
    ingredients: "100% True Ceylon Cinnamon Inner Bark (Cinnamomum verum)",
    usageTips: "Simmer a 2-inch quill in biryanis, kormas, or spiced apple compotes.",
    shelfLife: "18 months from packaging",
    origin: "Southern Spice Coast",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 10500, stock: 30, sku: "JM-CIN-050" },
      { weightGram: 100, priceInr: 18900, stock: 36, sku: "JM-CIN-100" },
      { weightGram: 250, priceInr: 43900, stock: 15, sku: "JM-CIN-250" },
    ],
  },
  {
    name: "Shahi Biryani Masala",
    slug: "shahi-biryani-masala",
    categorySlug: "blended-masale",
    description:
      "Fragrant dum biryani blend pairing black & green cardamom, shahi jeera, nutmeg, mace, kebab chini, and dried rose petals.",
    ingredients:
      "Shahi Jeera, Green Cardamom, Black Cardamom, Mace, Nutmeg, Cinnamon, Cloves, Bay Leaf, Rose Petals, Star Anise, White Pepper, Saffron Extract",
    usageTips: "Layer 1.5 tsp between parboiled basmati rice and spiced yakhni before sealing for dum.",
    shelfLife: "9 months from packaging",
    origin: "Lucknowi & Malabar Blend",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 50, priceInr: 11900, stock: 44, sku: "JM-BRY-050" },
      { weightGram: 100, priceInr: 19900, stock: 50, sku: "JM-BRY-100" },
      { weightGram: 250, priceInr: 44900, stock: 20, sku: "JM-BRY-250" },
      { weightGram: 500, priceInr: 82900, stock: 6, sku: "JM-BRY-500" },
    ],
  },
  {
    name: "Homestyle Meat Masala",
    slug: "homestyle-meat-masala",
    categorySlug: "blended-masale",
    description:
      "Deep, slow-roasted blend of Guntur chilli, black cardamom, stone flower, and coriander crafted for rich slow-cooked curries and jackfruit.",
    ingredients:
      "Coriander, Guntur Chilli, Cumin, Black Cardamom, Cloves, Cinnamon, Turmeric, Nutmeg, Stone Flower, Dry Ginger, Garlic",
    usageTips: "Marinate or slow-braise with caramelized onions and tomatoes for deep gravy glaze.",
    shelfLife: "9 months from packaging",
    origin: "House Blend",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 50, priceInr: 10500, stock: 34, sku: "JM-MTM-050" },
      { weightGram: 100, priceInr: 17900, stock: 42, sku: "JM-MTM-100" },
      { weightGram: 250, priceInr: 39900, stock: 18, sku: "JM-MTM-250" },
      { weightGram: 500, priceInr: 74900, stock: 5, sku: "JM-MTM-500" },
    ],
  },
];

async function main() {
  console.log("Seeding Jaydhan Masale database...");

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

  // Seed default address for Aryan if none exists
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

  // Upsert store settings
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

  // Upsert 5 categories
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

  // Upsert 18 active products and their weight variants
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

  console.log(
    `Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} active masale, and demo accounts (aryan / admin).`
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
