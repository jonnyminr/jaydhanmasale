export const siteConfig = {
  name: "Jaydhan Masale",
  shortName: "Jaydhan",
  tagline: "Stone-Ground Heirloom Indian Spices",
  description:
    "Single-origin, small-batch Indian masale stone-ground to preserve natural essential oils. 100% pure, no added colour, delivered across India via India Post.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  establishedYear: 1984,
  originCity: "Unjha & Sangli",
  fssaiNumber: "11524000000000", // Replace with your verified 14-digit FSSAI license number before launch
  gstin: "27AABCJ0000A1Z5",
  supportEmail: "namaste@jaydhanmasale.in",
  supportPhone: "+91 98200 00000",
  whatsappNumber: "+91 98200 00000",
  address: {
    line1: "Plot 14, Spice Market Yard",
    city: "Navi Mumbai",
    state: "Maharashtra",
    pincode: "400703",
    country: "India",
  },
  delivery: {
    carrier: "India Post (Speed Post / Registered Parcel)",
    dispatchWindow: "Dispatched within 24-48 hours of order confirmation",
    estimatedDays: "3-7 business days pan-India",
    freeShippingThresholdPaise: 99900, // Rs. 999
  },
  trustSignals: [
    "100% Pure, No Added Colour",
    "FSSAI Certified Kitchen",
    "Cold-Ground in Small Batches",
    "Pan-India Post Delivery",
  ],
  navLinks: [
    { label: "Featured", href: "#featured" },
    { label: "Categories", href: "#categories" },
    { label: "Our Story", href: "#story" },
    { label: "Why Us", href: "#why-us" },
    { label: "FAQ", href: "#faq" },
  ],
  featuredCategories: [
    {
      name: "Maharashtrian Special",
      slug: "maharashtrian-special",
      count: "6 signature blends",
      description: "Ghati, Malvani, Agri, Kala, Misal & heritage Goda masala.",
      image: "/images/spices/garam-masala.svg",
      accentColor: "#B3261E",
    },
    {
      name: "Non-Veg & Biryani",
      slug: "non-veg-biryani",
      count: "3 rich blends",
      description: "Sp. Mutton, Sp. Chicken & royal Chicken Biryani masala.",
      image: "/images/spices/biryani-masala.svg",
      accentColor: "#8C5A2B",
    },
    {
      name: "Blended Masale",
      slug: "blended-masale",
      count: "2 house blends",
      description: "Fragrant Veg Pulao & 14-spice Sp. Garam Masala.",
      image: "/images/spices/cardamom.svg",
      accentColor: "#3F5E3A",
    },
    {
      name: "Ground Spices",
      slug: "ground-spices",
      count: "4 pure powders",
      description: "Coriander, Turmeric, Spicy Chili & Kashmiri Chili powder.",
      image: "/images/spices/haldi.svg",
      accentColor: "#E3A81C",
    },
  ],
  featuredProducts: [
    {
      name: "Sp. Ghati Masala",
      slug: "sp-ghati-masala",
      category: "Maharashtrian Special",
      origin: "Western Ghats Blend",
      badge: "Bestseller",
      pricePaise: 6000,
      weights: [100, 1000],
      image: "/images/spices/lal-mirch.svg",
      shortNote: "Slow-roasted dry coconut, chillies & whole spices for bold rassa.",
    },
    {
      name: "Sp. Malvani Masala",
      slug: "sp-malvani-masala",
      category: "Maharashtrian Special",
      origin: "Konkan Coast Blend",
      badge: "Coastal Pick",
      pricePaise: 7600,
      weights: [100, 1000],
      image: "/images/spices/lal-mirch.svg",
      shortNote: "Balanced Bedgi chillies, tirphal & aromatics for Konkan curries.",
    },
    {
      name: "Sp. Mutton Masala",
      slug: "sp-mutton-masala",
      category: "Non-Veg & Biryani",
      origin: "House Roast Blend",
      badge: "Chef's Pick",
      pricePaise: 9600,
      weights: [100, 1000],
      image: "/images/spices/garam-masala.svg",
      shortNote: "Black cardamom, stone flower & nutmeg for rich slow-simmered meat.",
    },
    {
      name: "Sp. Garam Masala",
      slug: "sp-garam-masala",
      category: "Blended Masale",
      origin: "14 Whole Spices",
      badge: "Signature",
      pricePaise: 7600,
      weights: [100, 1000],
      image: "/images/spices/garam-masala.svg",
      shortNote: "Dry-roasted in cast iron & stone-milled for rich finishing aroma.",
    },
    {
      name: "Turmeric Powder",
      slug: "turmeric-powder",
      category: "Ground Spices",
      origin: "Sangli & Selam",
      badge: "100% Pure",
      pricePaise: 5000,
      weights: [100, 1000],
      image: "/images/spices/haldi.svg",
      shortNote: "High-curcumin golden turmeric cold-ground in small batches.",
    },
    {
      name: "Kashmiri Chili Powder",
      slug: "kashmiri-chili-powder",
      category: "Ground Spices",
      origin: "Pampore, Kashmir",
      badge: "Natural Colour",
      pricePaise: 10000,
      weights: [100, 1000],
      image: "/images/spices/lal-mirch.svg",
      shortNote: "Vibrant crimson colour with gentle warmth, zero artificial dye.",
    },
  ],
  testimonials: [
    {
      name: "Meenakshi Kulkarni",
      city: "Pune, Maharashtra",
      quote:
        "The aroma when you open the Sp. Garam Masala pouch fills the entire kitchen. Even a quarter teaspoon transforms everyday dal.",
      product: "Sp. Garam Masala (100g)",
    },
    {
      name: "Rajeshwar Iyer",
      city: "Chennai, Tamil Nadu",
      quote:
        "Finally a Kashmiri Chili Powder with honest colour and zero synthetic red dust. India Post parcel reached our doorstep in 4 days.",
      product: "Kashmiri Chili Powder (1kg)",
    },
    {
      name: "Harpreet Kaur",
      city: "Chandigarh",
      quote:
        "We switched our kitchen staples to Jaydhan. The Sp. Ghati and Sp. Misal Masala taste just like freshly pounded homemade blends.",
      product: "Sp. Misal Masala (100g)",
    },
  ],
  faqs: [
    {
      question: "How fresh are Jaydhan Masale batches?",
      answer:
        "We roast and stone-grind in micro-batches every week rather than warehousing spices for months. Each pouch carries the batch grinding date and ships with at least 9-12 months of vibrant shelf life.",
    },
    {
      question: "Do your spices contain artificial colours, fillers, or preservatives?",
      answer:
        "Never. Our powders are 100% pure single-origin spices or whole-spice blends. Our Kashmiri chili and turmeric get their rich hue purely from sun-cured chillies and high-curcumin rhizomes.",
    },
    {
      question: "How does India Post delivery work and can I track my parcel?",
      answer:
        "We pack every order in moisture-barrier pouches inside tamper-evident boxes and ship via India Post (Speed Post / Registered Parcel). Once dispatched, your India Post tracking number appears directly in your Orders page.",
    },
    {
      question: "Which pack weights are available?",
      answer:
        "Every spice in our pantry is available in 100g everyday kitchen packs and 1kg family/bulk packs so you get honest pricing for both daily cooking and yearly pantry stocking.",
    },
    {
      question: "Do I need an account to browse the store?",
      answer:
        "No! You can browse all masale, compare 100g and 1kg prices, and fill your spice bag freely. You only sign in with mobile OTP or create a quick account when placing your order at checkout.",
    },
  ],
};

export type SiteConfig = typeof siteConfig;
