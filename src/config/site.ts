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
      name: "Ground Spices",
      slug: "ground-spices",
      count: "6 essentials",
      description: "High-curcumin Lakadong haldi, Kashmiri mirch & aromatic dhania.",
      image: "/images/spices/haldi.svg",
      accentColor: "#E3A81C",
    },
    {
      name: "Blended Masale",
      slug: "blended-masale",
      count: "6 house blends",
      description: "Slow-roasted Garam Masala, Kitchen King, Chole & Pav Bhaji blends.",
      image: "/images/spices/garam-masala.svg",
      accentColor: "#B3261E",
    },
    {
      name: "Whole Spices",
      slug: "whole-spices",
      count: "4 single-origin",
      description: "Bold Tellicherry pepper, green Idukki cardamom, cloves & cassia.",
      image: "/images/spices/cardamom.svg",
      accentColor: "#3F5E3A",
    },
    {
      name: "Regional & Herb Mixes",
      slug: "regional-mixes",
      count: "2 aromatics",
      description: "Sun-dried Nagaur kasuri methi & compounded Hathras hing.",
      image: "/images/spices/kasuri-methi.svg",
      accentColor: "#8C5A2B",
    },
  ],
  featuredProducts: [
    {
      name: "Selam & Lakadong Haldi",
      slug: "haldi-turmeric-powder",
      category: "Ground Spices",
      origin: "Meghalaya & Tamil Nadu",
      badge: "Bestseller",
      pricePaise: 12900,
      weights: [50, 100, 250, 500],
      image: "/images/spices/haldi.svg",
      shortNote: "5%+ natural curcumin, deep golden hue, earthy aroma.",
    },
    {
      name: "Kashmiri Lal Mirch",
      slug: "kashmiri-lal-mirch",
      category: "Ground Spices",
      origin: "Pampore & Byadgi",
      badge: "Mild Heat",
      pricePaise: 16500,
      weights: [50, 100, 250, 500],
      image: "/images/spices/lal-mirch.svg",
      shortNote: "Vibrant crimson colour with gentle warmth, zero artificial dye.",
    },
    {
      name: "Royal Garam Masala",
      slug: "royal-garam-masala",
      category: "Blended Masale",
      origin: "14 Whole Spices",
      badge: "Chef's Pick",
      pricePaise: 18900,
      weights: [50, 100, 250, 500],
      image: "/images/spices/garam-masala.svg",
      shortNote: "Dry-roasted in cast iron & stone-milled for rich finishing aroma.",
    },
    {
      name: "Idukki Green Cardamom",
      slug: "idukki-green-cardamom",
      category: "Whole Spices",
      origin: "Idukki Hills, Kerala",
      badge: "8mm Bold",
      pricePaise: 29900,
      weights: [50, 100, 250],
      image: "/images/spices/cardamom.svg",
      shortNote: "Hand-picked emerald pods bursting with sweet cineole oil.",
    },
    {
      name: "Shahi Biryani Masala",
      slug: "shahi-biryani-masala",
      category: "Blended Masale",
      origin: "Lucknowi & Malabar Blend",
      badge: "Small Batch",
      pricePaise: 19900,
      weights: [50, 100, 250, 500],
      image: "/images/spices/biryani-masala.svg",
      shortNote: "Balanced mace, nutmeg, shahi jeera & rose petals for dum cooking.",
    },
    {
      name: "Nagaur Kasuri Methi",
      slug: "nagaur-kasuri-methi",
      category: "Regional & Herb Mixes",
      origin: "Nagaur, Rajasthan",
      badge: "Shade Dried",
      pricePaise: 9500,
      weights: [50, 100, 250],
      image: "/images/spices/kasuri-methi.svg",
      shortNote: "Crisp emerald fenugreek leaves with zero woody stems.",
    },
  ],
  testimonials: [
    {
      name: "Meenakshi Kulkarni",
      city: "Pune, Maharashtra",
      quote:
        "The aroma when you open the Garam Masala pouch fills the entire kitchen. Even a quarter teaspoon transforms everyday dal.",
      product: "Royal Garam Masala (250g)",
    },
    {
      name: "Rajeshwar Iyer",
      city: "Chennai, Tamil Nadu",
      quote:
        "Finally a Kashmiri chilli powder with honest colour and zero synthetic red dust. India Post parcel reached our doorstep in 4 days.",
      product: "Kashmiri Lal Mirch (500g)",
    },
    {
      name: "Harpreet Kaur",
      city: "Chandigarh",
      quote:
        "We switched all our pantry staples to Jaydhan six months ago. The Chole Masala and Kasuri Methi taste like freshly pounded homemade blends.",
      product: "Amritsari Chole Masala (250g)",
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
        "Never. Our powders are 100% pure single-origin spices or whole-spice blends. Our Kashmiri mirch and haldi get their rich hue purely from sun-cured chillies and high-curcumin rhizomes.",
    },
    {
      question: "How does India Post delivery work and can I track my parcel?",
      answer:
        "We pack every order in moisture-barrier pouches inside tamper-evident boxes and ship via India Post (Speed Post / Registered Parcel). Once dispatched, your India Post tracking number appears directly in your Orders page.",
    },
    {
      question: "Which pack weights are available?",
      answer:
        "Most spices are offered in 50g trial packs, 100g everyday packs, 250g family packs, and 500g pantry refills so you only buy what stays aromatic in your kitchen.",
    },
    {
      question: "Why do I need to sign in to browse the full shop?",
      answer:
        "Our member storefront keeps your saved weights, cart across devices, India Post delivery addresses, and GST invoices synced privately to your account.",
    },
  ],
};

export type SiteConfig = typeof siteConfig;
