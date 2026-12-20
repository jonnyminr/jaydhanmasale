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
  nameHi: string;
  nameMr: string;
  slug: string;
  categorySlug: string;
  description: string;
  descriptionHi: string;
  descriptionMr: string;
  ingredients: string;
  ingredientsHi: string;
  ingredientsMr: string;
  usageTips: string;
  usageTipsHi: string;
  usageTipsMr: string;
  shelfLife: string;
  shelfLifeHi: string;
  shelfLifeMr: string;
  origin: string;
  originHi: string;
  originMr: string;
  imageUrl: string;
  isFeatured: boolean;
  variants: SeedVariant[];
}

const CATEGORIES = [
  {
    name: "Maharashtrian Special",
    nameHi: "महाराष्ट्रीयन स्पेशल",
    nameMr: "महाराष्ट्रीयन स्पेशल",
    slug: "maharashtrian-special",
    description:
      "Traditional regional roasted masale including Ghati, Malvani, Agri, Kala, Misal, and Goda blends.",
    descriptionHi:
      "पारंपरिक रूप से भुने गए क्षेत्रीय मसाले — घाटी, मालवणी, आगरी, काला, मिसल और गोडा मसाला।",
    descriptionMr:
      "पारंपरिक पद्धतीने भाजलेले प्रादेशिक मसाले — घाटी, मालवणी, आगरी, काळा, मिसळ आणि गोडा मसाला.",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    sortOrder: 1,
  },
  {
    name: "Non-Veg & Biryani",
    nameHi: "नॉन-वेज और बिरयानी",
    nameMr: "नॉन-व्हेज आणि बिर्याणी",
    slug: "non-veg-biryani",
    description:
      "Rich slow-cooked Mutton, Chicken, and aromatic Chicken Biryani blends.",
    descriptionHi:
      "धीमी आंच पर पकने वाले मटन, चिकन और शाही चिकन बिरयानी के लिए सुगंधित मसाले।",
    descriptionMr:
      "मटण, चिकन आणि सुवासिक चिकन बिर्याणीसाठी खास तयार केलेले खमंग मसाले.",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    sortOrder: 2,
  },
  {
    name: "Blended Masale",
    nameHi: "ब्लेंडेड मसाले",
    nameMr: "मिश्र मसाले",
    slug: "blended-masale",
    description:
      "Everyday house blends crafted for fragrant pulao, dals, and homestyle gravies.",
    descriptionHi:
      "रोज़मर्रा की दाल, सब्ज़ी और खुशबूदार पुलाव के लिए घर जैसे खास मसाला ब्लेंड।",
    descriptionMr:
      "दररोजची आमटी, भाजी आणि सुवासिक पुलावासाठी खास तयार केलेले घरगुती मिश्र मसाले.",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    sortOrder: 3,
  },
  {
    name: "Ground Spices",
    nameHi: "पिसे हुए मसाले",
    nameMr: "दळलेले शुद्ध मसाले",
    slug: "ground-spices",
    description:
      "100% pure single-origin coriander, turmeric, spicy chilli, and Kashmiri chilli powders.",
    descriptionHi:
      "100% शुद्ध एकल-स्रोत धनिया, हल्दी, तीखी लाल मिर्च और कश्मीरी मिर्च पाउडर।",
    descriptionMr:
      "100% शुद्ध धणे, हळद, तिखट लाल मिरची आणि काश्मिरी मिरची पूड.",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    sortOrder: 4,
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    name: "Sp. Ghati Masala",
    nameHi: "स्पेशल घाटी मसाला",
    nameMr: "स्पेशल घाटी मसाला",
    slug: "sp-ghati-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Authentic Sahyadri Ghati masala slow-roasted with dry coconut, fiery red chillies, and whole spices for bold rustic curries.",
    descriptionHi:
      "सूखे नारियल, तीखी लाल मिर्च और खड़े मसालों के साथ धीमी आंच पर भुना गया असली सह्याद्रि घाटी मसाला, गाढ़े रस्से के लिए।",
    descriptionMr:
      "सुकं खोबरं, झणझणीत लाल मिरची आणि खडे मसाले मंद आचेवर भाजून तयार केलेला अस्सल सह्याद्री घाटी मसाला.",
    ingredients:
      "Red Chillies, Coriander, Cumin, Dry Coconut, Sesame, Cloves, Cinnamon, Black Pepper, Stone Flower, Bay Leaf, Asafoetida",
    ingredientsHi:
      "लाल मिर्च, साबुत धनिया, जीरा, सूखा नारियल, तिल, लौंग, दालचीनी, काली मिर्च, पत्थर फूल, तेज पत्ता, हींग",
    ingredientsMr:
      "लाल मिरची, धणे, जिरे, सुकं खोबरं, तीळ, लवंग, दालचिनी, काळी मिरी, दगडफूल, तमालपत्र, हिंग",
    usageTips: "Use 1–2 tsp for rassa bhaji, pithla, or spicy dry sabzis.",
    usageTipsHi: "रस्सा भाजी, पिठला या मसालेदार सूखी सब्ज़ी में 1–2 छोटे चम्मच डालें।",
    usageTipsMr: "रस्सा भाजी, झणझणीत पिठलं किंवा सुक्या भाजीत 1–2 चमचे वापरा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Western Ghats Blend",
    originHi: "पश्चिमी घाट विशेष",
    originMr: "पश्चिम घाट विशेष",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 6000, stock: 50, sku: "JM-GHT-100" },
      { weightGram: 1000, priceInr: 56000, stock: 20, sku: "JM-GHT-1000" },
    ],
  },
  {
    name: "Sp. Malvani Masala",
    nameHi: "स्पेशल मालवणी मसाला",
    nameMr: "स्पेशल मालवणी मसाला",
    slug: "sp-malvani-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Coastal Konkan 16-spice blend balanced with Bedgi chillies, tirphal, coriander, and warm aromatics for authentic Malvani curries.",
    descriptionHi:
      "कोंकण तट की 16 मसालों वाली परंपरागत रेसिपी—बेडगी मिर्च, तिरफल, धनिया और सुगंधित मसालों से भरपूर मालवणी करी के लिए।",
    descriptionMr:
      "ब्याडगी मिरची, तिरफळ, धणे आणि अस्सल कोकणी गरम मसाल्यांच्या 16 घटकांचा सुवासिक मालवणी मसाला.",
    ingredients:
      "Bedgi Chilli, Coriander, Cumin, Fennel, Black Pepper, Cloves, Cinnamon, Star Anise, Nutmeg, Mace, Triphal, Stone Flower",
    ingredientsHi:
      "बेडगी मिर्च, साबुत धनिया, जीरा, सौंफ, काली मिर्च, लौंग, दालचीनी, चक्र फूल, जायफल, जावित्री, तिरफल, पत्थर फूल",
    ingredientsMr:
      "ब्याडगी मिरची, धणे, जिरे, बडीशेप, काळी मिरी, लवंग, दालचिनी, चक्रीफूल, जायफळ, जायपत्री, तिरफळ, दगडफूल",
    usageTips: "Ideal for Malvani fish curry, kombdi vade, and kaju usal.",
    usageTipsHi: "मालवणी फिश करी, कोंबडी वडे और काजू उसल के लिए बेहतरीन।",
    usageTipsMr: "मालवणी फिश करी, कोंबडी वडे आणि काजू उसळीसाठी उत्तम.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Konkan Coast Blend",
    originHi: "कोंकण तटीय विशेष",
    originMr: "कोकण किनारपट्टी विशेष",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 7600, stock: 45, sku: "JM-MLV-100" },
      { weightGram: 1000, priceInr: 72000, stock: 18, sku: "JM-MLV-1000" },
    ],
  },
  {
    name: "Sp. Agri Masala",
    nameHi: "स्पेशल आगरी मसाला",
    nameMr: "स्पेशल आगरी मसाला",
    slug: "sp-agri-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Signature Raigad & Thane Agri-Koli masala crafted for robust heat, deep colour, and rich coastal flavour.",
    descriptionHi:
      "रायगढ़ और ठाणे की आगरी-कोली परंपरा से प्रेरित तेज स्वाद, गहरे रंग और भरपूर तटीय सुगंध वाला खास मसाला।",
    descriptionMr:
      "रायगड आणि ठाण्यातील अस्सल आगरी-कोळी चवीचा झणझणीत, गडद रंगाचा आणि खमंग सुगंधी मसाला.",
    ingredients:
      "Guntur & Kashmiri Chilli, Coriander, Cumin, Black Pepper, Cloves, Cardamom, Cinnamon, Mustard, Fenugreek, Turmeric",
    ingredientsHi:
      "गुंटूर व कश्मीरी मिर्च, साबुत धनिया, जीरा, काली मिर्च, लौंग, इलायची, दालचीनी, राई, मेथी, हल्दी",
    ingredientsMr:
      "गुंटूर व काश्मिरी मिरची, धणे, जिरे, काळी मिरी, लवंग, वेलची, दालचिनी, मोहरी, मेथी, हळद",
    usageTips: "Add 1.5 tsp while roasting onion-garlic paste for Agri curries.",
    usageTipsHi: "आगरी करी बनाते समय प्याज़-लहसुन के पेस्ट के साथ 1.5 छोटा चम्मच भूनें।",
    usageTipsMr: "आगरी कालवणात कांदा-लसूण परतताना 1.5 चमचा मसाला घाला.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Raigad Coastal Blend",
    originHi: "रायगढ़ तटीय विशेष",
    originMr: "रायगड विशेष",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 8000, stock: 42, sku: "JM-AGR-100" },
      { weightGram: 1000, priceInr: 76000, stock: 15, sku: "JM-AGR-1000" },
    ],
  },
  {
    name: "Sp. Mutton Masala",
    nameHi: "स्पेशल मटन मसाला",
    nameMr: "स्पेशल मटण मसाला",
    slug: "sp-mutton-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Rich slow-roasted blend of black cardamom, stone flower, nutmeg, and Guntur chilli tailored for tender slow-simmered mutton.",
    descriptionHi:
      "बड़ी इलायची, पत्थर फूल, जायफल और गुंटूर मिर्च का धीमी आंच पर भुना गया शाही मिश्रण—नरम और रसीले मटन के लिए।",
    descriptionMr:
      "मोठी वेलची, दगडफूल, जायफळ आणि गुंटूर मिरची मंद आचेवर भाजून केलेला खास मटण रस्सा मसाला.",
    ingredients:
      "Coriander, Red Chilli, Cumin, Black Cardamom, Cloves, Cinnamon, Black Pepper, Mace, Nutmeg, Stone Flower, Dry Ginger",
    ingredientsHi:
      "साबुत धनिया, लाल मिर्च, जीरा, बड़ी इलायची, लौंग, दालचीनी, काली मिर्च, जावित्री, जायफल, पत्थर फूल, सोंठ",
    ingredientsMr:
      "धणे, लाल मिरची, जिरे, मोठी वेलची, लवंग, दालचिनी, काळी मिरी, जायपत्री, जायफळ, दगडफूल, सुंठ",
    usageTips: "Marinate or slow-braise with caramelized onions for thick mutton rassa.",
    usageTipsHi: "गाढ़े मटन रस्से के लिए भुने प्याज़ के साथ मैरिनेशन या धीमी पकाई में उपयोग करें।",
    usageTipsMr: "घट्ट मटण रस्स्यासाठी परतलेल्या कांद्यासोबत मॅरिनेट करताना किंवा शिजवताना वापरा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "House Non-Veg Blend",
    originHi: "हाउस स्पेशल नॉन-वेज ब्लेंड",
    originMr: "घरगुती नॉन-व्हेज विशेष",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 9600, stock: 48, sku: "JM-MTN-100" },
      { weightGram: 1000, priceInr: 96000, stock: 14, sku: "JM-MTN-1000" },
    ],
  },
  {
    name: "Sp. Chicken Masala",
    nameHi: "स्पेशल चिकन मसाला",
    nameMr: "स्पेशल चिकन मसाला",
    slug: "sp-chicken-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Balanced aromatic blend of roasted coriander, Kashmiri chilli, kasuri methi, and warm whole spices for homestyle chicken curries.",
    descriptionHi:
      "भुना धनिया, कश्मीरी मिर्च, कसूरी मेथी और गरम खड़े मसालों का संतुलित स्वाद—घर जैसी चिकन करी और सुक्का के लिए।",
    descriptionMr:
      "भाजलेले धणे, काश्मिरी मिरची, कसुरी मेथी आणि गरम मसाल्यांचा अचूक मेळ—चविष्ट चिकन करी आणि सुक्यासाठी.",
    ingredients:
      "Coriander, Kashmiri Chilli, Cumin, Turmeric, Kasuri Methi, Cloves, Cinnamon, Green Cardamom, Black Pepper, Garlic, Ginger",
    ingredientsHi:
      "साबुत धनिया, कश्मीरी मिर्च, जीरा, हल्दी, कसूरी मेथी, लौंग, दालचीनी, छोटी इलायची, काली मिर्च, लहसुन, अदरक",
    ingredientsMr:
      "धणे, काश्मिरी मिरची, जिरे, हळद, कसुरी मेथी, लवंग, दालचिनी, हिरवी वेलची, काळी मिरी, लसूण, आलं",
    usageTips: "Use 2 tsp per 500g chicken for gravy, sukka, or tandoori style.",
    usageTipsHi: "500 ग्राम चिकन की ग्रेवी, सुक्का या तंदूरी डिश में 2 छोटे चम्मच डालें।",
    usageTipsMr: "500 ग्रॅम चिकन ग्रेव्ही, सुकं किंवा तंदुरीसाठी 2 चमचे वापरा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "House Non-Veg Blend",
    originHi: "हाउस स्पेशल नॉन-वेज ब्लेंड",
    originMr: "घरगुती नॉन-व्हेज विशेष",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 9800, stock: 50, sku: "JM-CHK-100" },
      { weightGram: 1000, priceInr: 96000, stock: 16, sku: "JM-CHK-1000" },
    ],
  },
  {
    name: "Chicken Biryani Masala",
    nameHi: "चिकन बिरयानी मसाला",
    nameMr: "चिकन बिर्याणी मसाला",
    slug: "chicken-biryani-masala",
    categorySlug: "non-veg-biryani",
    description:
      "Royal dum biryani masala combining shahi jeera, green & black cardamom, mace, star anise, and fragrant dried rose petals.",
    descriptionHi:
      "शाही जीरा, हरी और बड़ी इलायची, जावित्री, चक्र फूल और सूखी गुलाब की पंखुड़ियों से बना शाही दम बिरयानी मसाला।",
    descriptionMr:
      "शाही जिरे, हिरवी व मोठी वेलची, जायपत्री, चक्रीफूल आणि वाळलेल्या गुलाबाच्या पाकळ्यांचा शाही दम बिर्याणी मसाला.",
    ingredients:
      "Shahi Jeera, Green Cardamom, Black Cardamom, Mace, Nutmeg, Cinnamon, Cloves, Bay Leaf, Star Anise, Rose Petals, White Pepper",
    ingredientsHi:
      "शाही जीरा, छोटी इलायची, बड़ी इलायची, जावित्री, जायफल, दालचीनी, लौंग, तेज पत्ता, चक्र फूल, गुलाब पंखुड़ियां, सफेद मिर्च",
    ingredientsMr:
      "शाही जिरे, हिरवी वेलची, मोठी वेलची, जायपत्री, जायफळ, दालचिनी, लवंग, तमालपत्र, चक्रीफूल, गुलाब पाकळ्या, पांढरी मिरी",
    usageTips: "Layer 1.5 tbsp between basmati rice and chicken masala before sealing for dum.",
    usageTipsHi: "दम लगाने से पहले बासमती चावल और चिकन की परतों के बीच 1.5 बड़ा चम्मच छिड़कें।",
    usageTipsMr: "दम देण्यापूर्वी बासमती भात आणि चिकनच्या थरांमध्ये 1.5 मोठा चमचा पसरवा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Shahi Dum Blend",
    originHi: "शाही दम विशेष",
    originMr: "शाही दम विशेष",
    imageUrl: `${IMAGE_BASE}/biryani-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 13000, stock: 40, sku: "JM-CBR-100" },
      { weightGram: 1000, priceInr: 120000, stock: 12, sku: "JM-CBR-1000" },
    ],
  },
  {
    name: "Veg Pulao Masala",
    nameHi: "वेज पुलाव मसाला",
    nameMr: "व्हेज पुलाव मसाला",
    slug: "veg-pulao-masala",
    categorySlug: "blended-masale",
    description:
      "Delicately spiced aromatic blend of green cardamom, fennel, cinnamon, and bay leaf for fragrant vegetable pulao and tehri.",
    descriptionHi:
      "छोटी इलायची, सौंफ, दालचीनी और तेज पत्ते का सौम्य और सुगंधित मिश्रण—स्वादिष्ट वेज पुलाव और तहरी के लिए।",
    descriptionMr:
      "हिरवी वेलची, बडीशेप, दालचिनी आणि तमालपत्राचा सौम्य सुवासिक मसाला—मोकळ्या व्हेज पुलावासाठी उत्तम.",
    ingredients:
      "Coriander, Fennel, Shahi Jeera, Green Cardamom, Cinnamon, Cloves, Bay Leaf, Black Pepper, Mace, Nutmeg",
    ingredientsHi:
      "साबुत धनिया, सौंफ, शाही जीरा, छोटी इलायची, दालचीनी, लौंग, तेज पत्ता, काली मिर्च, जावित्री, जायफल",
    ingredientsMr:
      "धणे, बडीशेप, शाही जिरे, हिरवी वेलची, दालचिनी, लवंग, तमालपत्र, काळी मिरी, जायपत्री, जायफळ",
    usageTips: "Stir 1.5 tsp into sizzling ghee with basmati rice and seasonal vegetables.",
    usageTipsHi: "ताज़ा घी में मौसमी सब्ज़ियों और बासमती चावल के साथ 1.5 छोटा चम्मच भूनें।",
    usageTipsMr: "साजूक तुपावर बासमती तांदूळ आणि भाज्यांसोबत 1.5 चमचा परता.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Aromatic Rice Blend",
    originHi: "सुगंधित राइस ब्लेंड",
    originMr: "सुवासिक भात विशेष",
    imageUrl: `${IMAGE_BASE}/cardamom.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 13000, stock: 38, sku: "JM-VPL-100" },
      { weightGram: 1000, priceInr: 120000, stock: 10, sku: "JM-VPL-1000" },
    ],
  },
  {
    name: "Sp. Garam Masala",
    nameHi: "स्पेशल गरम मसाला",
    nameMr: "स्पेशल गरम मसाला",
    slug: "sp-garam-masala",
    categorySlug: "blended-masale",
    description:
      "Our flagship slow-roasted 14-spice finishing blend stone-milled to deliver rich warmth and fresh aroma to everyday dals and curries.",
    descriptionHi:
      "14 चुनिंदा साबुत मसालों को लोहे की कड़ाही में भूनकर चक्की में पिसा गया हमारा सिग्नेचर गरम मसाला—हर दाल और सब्ज़ी में ताज़ी खुशबू के लिए।",
    descriptionMr:
      "14 निवडक खडे मसाले लोखंडी कढईत मंद आचेवर भाजून दळलेला आमचा खास गरम मसाला—दररोजच्या आमटी व भाजीला खमंग चव.",
    ingredients:
      "Coriander, Cumin, Black Pepper, Green Cardamom, Black Cardamom, Cloves, Cinnamon, Bay Leaf, Nutmeg, Mace, Fennel, Star Anise, Shahi Jeera, Dry Ginger",
    ingredientsHi:
      "साबुत धनिया, जीरा, काली मिर्च, छोटी इलायची, बड़ी इलायची, लौंग, दालचीनी, तेज पत्ता, जायफल, जावित्री, सौंफ, चक्र फूल, शाही जीरा, सोंठ",
    ingredientsMr:
      "धणे, जिरे, काळी मिरी, हिरवी वेलची, मोठी वेलची, लवंग, दालचिनी, तमालपत्र, जायफळ, जायपत्री, बडीशेप, चक्रीफूल, शाही जिरे, सुंठ",
    usageTips: "Sprinkle 1/2 tsp at the end of cooking and cover for 2 minutes.",
    usageTipsHi: "पकाने के अंत में 1/2 छोटा चम्मच छिड़कें और 2 मिनट ढककर रखें।",
    usageTipsMr: "भाजी किंवा आमटी तयार झाल्यावर शेवटी 1/2 चमचा घालून 2 मिनिटे झाकण ठेवा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "14-Spice House Blend",
    originHi: "14 मसालों का खास ब्लेंड",
    originMr: "14 मसाल्यांचा घरगुती ब्लेंड",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 7600, stock: 65, sku: "JM-GRM-100" },
      { weightGram: 1000, priceInr: 72000, stock: 22, sku: "JM-GRM-1000" },
    ],
  },
  {
    name: "Sp. Kala Masala",
    nameHi: "स्पेशल काला मसाला",
    nameMr: "स्पेशल काळा मसाला",
    slug: "sp-kala-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Dark-roasted traditional Maharashtrian Kala Masala with toasted dry coconut, sesame, dagad phool, and earthy whole spices.",
    descriptionHi:
      "भुने सूखे नारियल, तिल, दगड़फूल और साबुत मसालों को गहरा भूनकर बनाया गया पारंपरिक महाराष्ट्रीयन काला मसाला।",
    descriptionMr:
      "भाजलेलं सुकं खोबरं, तीळ, दगडफूल आणि अस्सल खडे मसाले खरपूस भाजून तयार केलेला पारंपरिक महाराष्ट्रीयन काळा मसाला.",
    ingredients:
      "Coriander, Dry Coconut, Sesame Seeds, Black Pepper, Cumin, Cloves, Cinnamon, Stone Flower, Bay Leaf, Red Chilli, Asafoetida",
    ingredientsHi:
      "साबुत धनिया, सूखा नारियल, तिल, काली मिर्च, जीरा, लौंग, दालचीनी, पत्थर फूल, तेज पत्ता, लाल मिर्च, हींग",
    ingredientsMr:
      "धणे, सुकं खोबरं, तीळ, काळी मिरी, जिरे, लवंग, दालचिनी, दगडफूल, तमालपत्र, लाल मिरची, हिंग",
    usageTips: "Perfect for bharli vangi, amti, shev bhaji, and kala mutton.",
    usageTipsHi: "भरली वांगी, आमटी, शेव भाजी और काला मटन के लिए लाजवाब।",
    usageTipsMr: "भरली वांगी, आमटी, शेव भाजी आणि काळ्या मटणासाठी अप्रतिम.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Deccan Roast Blend",
    originHi: "दक्कन रोस्ट विशेष",
    originMr: "दख्खनी पारंपरिक ब्लेंड",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 7200, stock: 46, sku: "JM-KLM-100" },
      { weightGram: 1000, priceInr: 64000, stock: 16, sku: "JM-KLM-1000" },
    ],
  },
  {
    name: "Sp. Misal Masala",
    nameHi: "स्पेशल मिसल मसाला",
    nameMr: "स्पेशल मिसळ मसाला",
    slug: "sp-misal-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Punchy Puneri & Kolhapuri tarri masala crafted to build fiery red kat over sprouted matki usal.",
    descriptionHi:
      "अंकुरित मटकी उसल पर तीखी लाल तरी और कट लाने के लिए कोल्हापुरी व पुणेरी शैली का स्पेशल मिसल मसाला।",
    descriptionMr:
      "मटकीच्या उसळीवर अस्सल पुणेरी आणि कोल्हापुरी झणझणीत लाल तर्री (कट) येण्यासाठी खास मिसळ मसाला.",
    ingredients:
      "Byadgi & Guntur Chilli, Coriander, Cumin, Dry Coconut, Sesame, Cloves, Cinnamon, Black Pepper, Stone Flower, Dry Ginger, Turmeric",
    ingredientsHi:
      "ब्याडगी व गुंटूर मिर्च, साबुत धनिया, जीरा, सूखा नारियल, तिल, लौंग, दालचीनी, काली मिर्च, पत्थर फूल, सोंठ, हल्दी",
    ingredientsMr:
      "ब्याडगी व गुंटूर मिरची, धणे, जिरे, सुकं खोबरं, तीळ, लवंग, दालचिनी, काळी मिरी, दगडफूल, सुंठ, हळद",
    usageTips: "Bloom 2 tbsp in warm oil with garlic-ginger paste for authentic misal tarri.",
    usageTipsHi: "असली मिसल तरी के लिए गर्म तेल में अदरक-लहसुन पेस्ट के साथ 2 बड़े चम्मच पकाएं।",
    usageTipsMr: "खमंग कट बनवण्यासाठी तेलावर आले-लसूण वाटणासोबत 2 मोठे चमचे मसाला परता.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Kolhapur & Pune Style",
    originHi: "कोल्हापुर व पुणे शैली",
    originMr: "कोल्हापूर व पुणेरी शैली",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 6800, stock: 54, sku: "JM-MSL-100" },
      { weightGram: 1000, priceInr: 64000, stock: 18, sku: "JM-MSL-1000" },
    ],
  },
  {
    name: "Sp. Goda Masala",
    nameHi: "स्पेशल गोडा मसाला",
    nameMr: "स्पेशल गोडा मसाला",
    slug: "sp-goda-masala",
    categorySlug: "maharashtrian-special",
    description:
      "Mild, fragrant sweet-spice Maharashtrian blend featuring toasted sesame, dry coconut, nagkesar, and stone flower.",
    descriptionHi:
      "भुने तिल, सूखे नारियल, नागकेसर और पत्थर फूल से बना सौम्य व सुगंधित पारंपरिक महाराष्ट्रीयन गोडा मसाला।",
    descriptionMr:
      "भाजलेले तीळ, सुकं खोबरं, नागकेशर आणि दगडफुलाचा सौम्य, गोडसर सुगंध असलेला पारंपरिक पुणेरी गोडा मसाला.",
    ingredients:
      "Coriander, Dry Coconut, White Sesame, Cumin, Cinnamon, Cloves, Black Cardamom, Bay Leaf, Nagkesar, Stone Flower, Asafoetida",
    ingredientsHi:
      "साबुत धनिया, सूखा नारियल, सफेद तिल, जीरा, दालचीनी, लौंग, बड़ी इलायची, तेज पत्ता, नागकेसर, पत्थर फूल, हींग",
    ingredientsMr:
      "धणे, सुकं खोबरं, पांढरे तीळ, जिरे, दालचिनी, लवंग, मोठी वेलची, तमालपत्र, नागकेशर, दगडफूल, हिंग",
    usageTips: "Essential for masale bhat, katachi amti, and festive varan-bhat.",
    usageTipsHi: "मसाले भात, कटाची आमटी और त्योहार के खास व्यंजनों के लिए ज़रूरी।",
    usageTipsMr: "मसाले भात, कटाची आमटी आणि सणासुदीच्या खास स्वयंपाकासाठी आवश्यक.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Heritage Puneri Blend",
    originHi: "पारंपरिक पुणेरी ब्लेंड",
    originMr: "अस्सल पुणेरी परंपरा",
    imageUrl: `${IMAGE_BASE}/garam-masala.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 6800, stock: 48, sku: "JM-GDA-100" },
      { weightGram: 1000, priceInr: 64000, stock: 15, sku: "JM-GDA-1000" },
    ],
  },
  {
    name: "Coriander Powder",
    nameHi: "साबुत धनिया पाउडर (धनिया)",
    nameMr: "धणे पूड (धने पावडर)",
    slug: "coriander-powder",
    categorySlug: "ground-spices",
    description:
      "Fragrant Kota coriander seeds lightly toasted and coarsely stone-milled for bright, citrusy body in everyday cooking.",
    descriptionHi:
      "कोटा के सुगंधित साबुत धनिया के दानों को हल्का भूनकर चक्की में दरदरा पिसा हुआ ताज़ा धनिया पाउडर।",
    descriptionMr:
      "कोटा येथील सुवासिक अख्खे धणे हलके भाजून दगडी जात्यावर दळलेली ताजी, सुगंधित धणे पूड.",
    ingredients: "100% Pure Roasted Coriander Seeds (Coriandrum sativum)",
    ingredientsHi: "100% शुद्ध भुने हुए साबुत धनिया के दाने",
    ingredientsMr: "100% शुद्ध भाजलेले अख्खे धणे",
    usageTips: "Add 1–2 tsp to tomato-onion bases to naturally thicken gravies.",
    usageTipsHi: "टमाटर-प्याज़ की ग्रेवी को प्राकृतिक गाढ़ापन और ताज़गी देने के लिए 1–2 छोटे चम्मच डालें।",
    usageTipsMr: "भाजी आणि ग्रेव्हीला दाटपणा व ताजा सुगंध येण्यासाठी 1–2 चमचे वापरा.",
    shelfLife: "9 months from packaging",
    shelfLifeHi: "पैकिंग से 9 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 9 महिने",
    origin: "Kota, Rajasthan",
    originHi: "कोटा, राजस्थान",
    originMr: "कोटा, राजस्थान",
    imageUrl: `${IMAGE_BASE}/kasuri-methi.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 4000, stock: 70, sku: "JM-COR-100" },
      { weightGram: 1000, priceInr: 36000, stock: 26, sku: "JM-COR-1000" },
    ],
  },
  {
    name: "Turmeric Powder",
    nameHi: "शुद्ध हल्दी पाउडर",
    nameMr: "शुद्ध हळद पूड",
    slug: "turmeric-powder",
    categorySlug: "ground-spices",
    description:
      "High-curcumin Selam & Sangli turmeric rhizomes sun-cured and cold-ground for deep golden colour and earthy aroma.",
    descriptionHi:
      "उच्च करक्यूमिन वाली सांगली और सेलम की हल्दी गांठों को धूप में सुखाकर ठंडी चक्की में पिसा हुआ गहरा सुनहरा हल्दी पाउडर।",
    descriptionMr:
      "सांगली आणि सेलमच्या उच्च दर्जाच्या हळकुंडांपासून नैसर्गिकरीत्या वाळवून थंड पद्धतीने दळलेली शुद्ध सोनेरी हळद पूड.",
    ingredients: "100% Pure Dried Turmeric Rhizomes (Curcuma longa)",
    ingredientsHi: "100% शुद्ध सूखी हल्दी की गांठें",
    ingredientsMr: "100% शुद्ध वाळलेली हळकुंडे",
    usageTips: "Use 1/2 tsp in dals, sabzis, or warm haldi milk with crushed black pepper.",
    usageTipsHi: "दाल, सब्ज़ी या कुटी काली मिर्च के साथ गुनगुने हल्दी दूध में 1/2 छोटा चम्मच उपयोग करें।",
    usageTipsMr: "आमटी, भाजी किंवा कुटलेल्या काळी मिरीसोबत गरम हळदीच्या दुधात 1/2 चमचा वापरा.",
    shelfLife: "12 months from packaging",
    shelfLifeHi: "पैकिंग से 12 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 12 महिने",
    origin: "Sangli & Selam",
    originHi: "सांगली और सेलम",
    originMr: "सांगली आणि सेलम",
    imageUrl: `${IMAGE_BASE}/haldi.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 5000, stock: 75, sku: "JM-TRM-100" },
      { weightGram: 1000, priceInr: 48000, stock: 28, sku: "JM-TRM-1000" },
    ],
  },
  {
    name: "Spicy Chili Powder",
    nameHi: "तीखी लाल मिर्च पाउडर",
    nameMr: "झणझणीत लाल तिखट",
    slug: "spicy-chili-powder",
    categorySlug: "ground-spices",
    description:
      "Sun-dried stemless Guntur & Lavangi red chillies milled pure for crisp, clean heat with zero artificial colour.",
    descriptionHi:
      "डंठल-रहित गुंटूर और लवंगी लाल मिर्च को धूप में सुखाकर बिना किसी मिलावटी रंग के पिसा गया तीखा लाल मिर्च पाउडर।",
    descriptionMr:
      "देठ काढलेली गुंटूर व लवंगी मिरची उन्हात वाळवून कोणताही कृत्रिम रंग न वापरता दळलेले अस्सल झणझणीत लाल तिखट.",
    ingredients: "100% Pure Stemless Red Chillies",
    ingredientsHi: "100% शुद्ध डंठल-रहित लाल मिर्च",
    ingredientsMr: "100% शुद्ध देठविरहित लाल मिरची",
    usageTips: "Use sparingly for tadkas, chutneys, and spicy regional curries.",
    usageTipsHi: "तड़का, चटनी और तीखी क्षेत्रीय सब्ज़ियों में स्वादानुसार डालें।",
    usageTipsMr: "फोडणी, चटणी आणि झणझणीत आमटी-भाज्यांमध्ये बेताने वापरा.",
    shelfLife: "12 months from packaging",
    shelfLifeHi: "पैकिंग से 12 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 12 महिने",
    origin: "Guntur & Sankeshwar",
    originHi: "गुंटूर और संकेश्वर",
    originMr: "गुंटूर आणि संकेश्वर",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: false,
    variants: [
      { weightGram: 100, priceInr: 5000, stock: 68, sku: "JM-SCH-100" },
      { weightGram: 1000, priceInr: 48000, stock: 24, sku: "JM-SCH-1000" },
    ],
  },
  {
    name: "Kashmiri Chili Powder",
    nameHi: "कश्मीरी लाल मिर्च पाउडर",
    nameMr: "काश्मिरी लाल मिरची पूड",
    slug: "kashmiri-chili-powder",
    categorySlug: "ground-spices",
    description:
      "Vibrant crimson Kashmiri chillies with gentle smoky warmth and 100% natural colour—zero synthetic red dye.",
    descriptionHi:
      "हल्के तीखेपन और 100% प्राकृतिक सुर्ख लाल रंग वाली पंपोर की कश्मीरी मिर्च—बिना किसी कृत्रिम रंग के।",
    descriptionMr:
      "सौम्य तिखटपणा आणि 100% नैसर्गिक गडद लाल रंग देणारी पंपोरची काश्मिरी मिरची पूड—कृत्रिम रंगाशिवाय.",
    ingredients: "100% Stemless Kashmiri Red Chillies",
    ingredientsHi: "100% डंठल-रहित कश्मीरी लाल मिर्च",
    ingredientsMr: "100% देठविरहित काश्मिरी लाल मिरची",
    usageTips: "Bloom gently in warm ghee or oil for butter paneer, rogan josh, and tandoori.",
    usageTipsHi: "बटर पनीर, रोगन जोश और तंदूरी में सुंदर रंग के लिए हल्के गर्म घी या तेल में पकाएं।",
    usageTipsMr: "पनीर मसाला, तंदुरी आणि ग्रेव्हीला नैसर्गिक लाल रंग येण्यासाठी कोमट तुपावर परता.",
    shelfLife: "12 months from packaging",
    shelfLifeHi: "पैकिंग से 12 महीने तक",
    shelfLifeMr: "पॅकिंगपासून 12 महिने",
    origin: "Pampore, Kashmir",
    originHi: "पंपोर, कश्मीर",
    originMr: "पंपोर, काश्मीर",
    imageUrl: `${IMAGE_BASE}/lal-mirch.svg`,
    isFeatured: true,
    variants: [
      { weightGram: 100, priceInr: 10000, stock: 58, sku: "JM-KCH-100" },
      { weightGram: 1000, priceInr: 98000, stock: 18, sku: "JM-KCH-1000" },
    ],
  },
];

async function main() {
  console.log("Seeding Jaydhan Masale database with 15 localized products...");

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
      locale: "en",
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
      locale: "en",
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

  // Upsert the 4 active categories with Hindi & Marathi translations
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        nameHi: cat.nameHi,
        nameMr: cat.nameMr,
        description: cat.description,
        descriptionHi: cat.descriptionHi,
        descriptionMr: cat.descriptionMr,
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

  // Upsert the 15 localized products and keep only their 100g & 1kg variants
  for (const item of PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for ${item.categorySlug}`);
    }

    const { categorySlug: _slug, variants, ...productData } = item;
    void _slug;

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        ...productData,
        categoryId,
        isActive: true,
      },
      create: {
        ...productData,
        categoryId,
        isActive: true,
      },
    });

    const targetWeights = variants.map((v) => v.weightGram);
    await prisma.productVariant.deleteMany({
      where: {
        productId: product.id,
        weightGram: { notIn: targetWeights },
        orderItems: { none: {} },
      },
    });

    for (const variant of variants) {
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
    `Seeded ${CATEGORIES.length} localized categories, ${PRODUCTS.length} active masale (EN/HI/MR), and demo accounts.`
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
