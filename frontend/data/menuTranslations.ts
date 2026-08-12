import { MenuItem } from './menu';
import { LanguageCode } from '@/translations';

export interface MenuItemTranslation {
  name: string;
  description: string;
  subType?: string;
  category?: string;
}

export const MENU_ITEM_TRANSLATIONS: Record<string, Record<LanguageCode, MenuItemTranslation>> = {
  'macchiato-00': {
    en: {
      name: 'Macchiato',
      description: 'Espresso marked with a dash of frothy steamed milk foam.',
      subType: 'Hot',
      category: 'Coffee',
    },
    am: {
      name: 'ማኪያቶ',
      description: 'በትንሽ የወተት አረፋ የተቀመመ ምርጥ ኤስፕሬሶ ቡና።',
      subType: 'ትኩስ',
      category: 'ቡና',
    },
    om: {
      name: 'Maakiyaatoo',
      description: 'Buna espreessoo ho\'a aannaniitiin xumura aara gubbaa qabu.',
      subType: 'Ho\'aa',
      category: 'Buna',
    },
  },
  'espresso-00': {
    en: {
      name: 'Espresso',
      description: 'Concentrated dark roast espresso shot with rich golden crema.',
      subType: 'Hot',
      category: 'Coffee',
    },
    am: {
      name: 'ኤስፕሬሶ',
      description: 'የበሰለና ወፍራም ወርቃማ ክሬማ ያለው የኤስፕሬሶ ቡና።',
      subType: 'ትኩስ',
      category: 'ቡና',
    },
    om: {
      name: 'Espreessoo',
      description: 'Buna eebbaa fi ulfaata kireemaa worqamaa qabu.',
      subType: 'Ho\'aa',
      category: 'Buna',
    },
  },
  'dark-choc-cake-03': {
    en: {
      name: 'Dark Chocolate Cake',
      description: 'Rich, dense cocoa sponge layered with dark espresso ganache and sea salt flakes.',
      subType: 'Dessert',
      category: 'Pastries',
    },
    am: {
      name: 'ዳርክ ቸኮሌት ኬክ',
      description: 'በጥቁር ኤስፕሬሶ እና ቸኮሌት ጋናሽ የተቀመመ ጣፋጭ ኬክ።',
      subType: 'ጣፋጭ',
      category: 'ፓስትሪና ኬክ',
    },
    om: {
      name: 'Keekii Coklaata Dimaa',
      description: 'Keekii coklaata dimaa fi espreessoo mi\'aawaa dhandhama addaa qabu.',
      subType: 'Mi\'aawaa',
      category: 'Keekii fi Paastrii',
    },
  },
  'eth-trad-01': {
    en: {
      name: 'Ethiopian Traditional',
      description: 'Authentic jebena brew, roasted and ground fresh per order. A ceremonial experience with Frankincense aroma.',
      subType: 'Ceremonial',
      category: 'Coffee',
    },
    am: {
      name: 'ባህላዊ የጀበና ቡና',
      description: 'በትኩስነቱ ተቆልቶና ተፈጭቶ በጀበና የፈላ፣ የእጣን ጠረን ያለው ባህላዊ ቡና።',
      subType: 'ባህላዊ',
      category: 'ቡና',
    },
    om: {
      name: 'Buna Aadaa Itoophiyaa',
      description: 'Buna jabanaatiin danfe, aara qumbaa fi urgaa aadaa qabu.',
      subType: 'Aadaa',
      category: 'Buna',
    },
  },
  'caramel-macch-02': {
    en: {
      name: 'Caramel Macchiato',
      description: 'Espresso stained with a touch of steamed milk and homemade golden caramel drizzle.',
      subType: 'Specialty',
      category: 'Coffee',
    },
    am: {
      name: 'ካራሜል ማኪያቶ',
      description: 'በወተት እና ጣፋጭ የካራሜል ሶስ የተቀመመ ድንቅ ማኪያቶ።',
      subType: 'ልዩ',
      category: 'ቡና',
    },
    om: {
      name: 'Karaamel Maakiyaatoo',
      description: 'Buna maakiyaatoo dhandhama karaamellaa fi aannaniitiin mi\'eeffame.',
      subType: 'Addaa',
      category: 'Buna',
    },
  },
  'mocha-latte-04': {
    en: {
      name: 'Mocha Latte',
      description: 'Double espresso blended with single-origin dark Belgian chocolate and velvety steamed milk.',
      subType: 'Hot',
      category: 'Coffee',
    },
    am: {
      name: 'ሞካ ላቴ',
      description: 'ድርብ ኤስፕሬሶ ከቤልጂየም ዳርክ ቸኮሌት እና ከለሰለሰ ወተት ጋር የተቀላቀለ።',
      subType: 'ትኩስ',
      category: 'ቡና',
    },
    om: {
      name: 'Mookaa Laattee',
      description: 'Espreessoo dachaa coklaata fi aannan ho\'aa wajjin walitti makame.',
      subType: 'Ho\'aa',
      category: 'Buna',
    },
  },
  'nitro-cold-brew-06': {
    en: {
      name: 'Yirgacheffe Nitro Cold Brew',
      description: 'Slow 18-hour cold steeped single-origin Yirgacheffe coffee infused with nitrogen for a silky cascading finish.',
      subType: 'Cold Brew',
      category: 'Coffee',
    },
    am: {
      name: 'ይርጋጨፌ ናይትሮ ኮልድ ብሩ',
      description: 'ለ18 ሰዓታት በቀዝቃዛ የተቀቀለ የይርጋጨፌ ቡና ከናይትሮጅን ጋር ተቀላቅሎ የቀረበ።',
      subType: 'ቀዝቃዛ ቡና',
      category: 'ቡና',
    },
    om: {
      name: 'Yirgaacafee Naayitroo Kold Biruu',
      description: 'Buna Yirgaacafee sa\'aatii 18f qabbanaatti danfe naayitroojiiniin kenname.',
      subType: 'Buna Qabbanaawaa',
      category: 'Buna',
    },
  },
  'pistachio-croissant-09': {
    en: {
      name: 'Artisanal Pistachio Croissant',
      description: 'Flaky French butter pastry filled with rich pistachio cream and sprinkled with crushed roasted pistachios.',
      subType: 'Bakery',
      category: 'Pastries',
    },
    am: {
      name: 'ፒስታቺዮ ክሩሳን',
      description: 'በፒስታቺዮ ክሬም የተሞላ እና በቆሎ ፒስታቺዮ የተነሰነሰ የፈረንሳይ ቅቤ ፓስትሪ።',
      subType: 'የእሸት ምግብ',
      category: 'ፓስትሪና ኬክ',
    },
    om: {
      name: 'Kroosaanti Pisstaachoo',
      description: 'Kroosaanti dadaa Firaansii kireemii pisstaachootiin guutame.',
      subType: 'Bakery',
      category: 'Keekii fi Paastrii',
    },
  },
  'margherita-pizza-10': {
    en: {
      name: 'Wood-Fired Margherita Pizza',
      description: 'Traditional San Marzano tomato sauce, fresh mozzarella, aromatic basil leaves, and extra virgin olive oil.',
      subType: 'Mains',
      category: 'Pizza',
    },
    am: {
      name: 'ማርጌሪታ ፒዛ',
      description: 'የቲማቲም ሶስ፣ ትኩስ ሞዛሬላ ቺዝ፣ የባሲል ቅጠል እና የወይራ ዘይት ያለው የተጠበሰ ፒዛ።',
      subType: 'ዋና ምግብ',
      category: 'ፒዛ',
    },
    om: {
      name: 'Piizaa Maargariitaa',
      description: 'Piizaa soosii ximaatiimii, chiizii mozaareellaa, baala baasiilii fi zayita eebbaa qabu.',
      subType: 'Nyaata Ijoo',
      category: 'Piizaa',
    },
  },
  'peri-peri-chicken-pizza-11': {
    en: {
      name: 'Spicy Peri-Peri Chicken Pizza',
      description: 'Flame-grilled spicy peri-peri chicken breast chunks, bell peppers, caramelized onions, and chili oil.',
      subType: 'Mains',
      category: 'Pizza',
    },
    am: {
      name: 'ፔሪ-ፔሪ የዶሮ ፒዛ',
      description: 'በእሳት የተጠበሰ በሚቃጠል ፔሪ-ፔሪ ሶስ የተከሸነ የዶሮ ስጋ፣ ቃሪያ እና ሽንኩርት ያለው ፒዛ።',
      subType: 'ዋና ምግብ',
      category: 'ፒዛ',
    },
    om: {
      name: 'Piizaa Foon Lukkuu Pechii',
      description: 'Piizaa foon lukkuu gubaawaa peri-peri, karsaani fi shunkurta mi\'aawaa qabu.',
      subType: 'Nyaata Ijoo',
      category: 'Piizaa',
    },
  },
  'pesto-chicken-sandwich-12': {
    en: {
      name: 'Grilled Chicken Pesto Sandwich',
      description: 'Juicy chicken breast tenderloins, homemade basil pine nut pesto, melted provolone, and toasted brioche.',
      subType: 'Sandwiches',
      category: 'Mains',
    },
    am: {
      name: 'የዶሮ ፔስቶ ሳንድዊች',
      description: 'የተጠበሰ የዶሮ ስጋ ከፔስቶ ሶስ፣ ከቀለጠ ቺዝ እና ከተጠበሰ ዳቦ ጋር።',
      subType: 'ሳንድዊች',
      category: 'ዋና ምግብ',
    },
    om: {
      name: 'Saandawichii Foon Lukkuu Peesto',
      description: 'Saandawichii foon lukkuu waadame soosii peesto fi chiizii qabu.',
      subType: 'Saandawichii',
      category: 'Nyaata Ijoo',
    },
  },
  'spicy-tibs-pizza-13': {
    en: {
      name: 'Spicy Ethiopian Tibs Pizza',
      description: 'Sautéed spiced meat, jalapeño peppers, berbere drizzle, and melted mozzarella on crispy stone-baked crust.',
      subType: 'Mains',
      category: 'Pizza',
    },
    am: {
      name: 'የጥብስ ፒዛ (በርበሬ ያለው)',
      description: 'የተጠበሰ ስጋ፣ ሚጥሚጣ፣ በርበሬ እና የሞዛሬላ ቺዝ ያለው በድንጋይ ምጣድ የተጋገረ ልዩ ፒዛ።',
      subType: 'ዋና ምግብ',
      category: 'ፒዛ',
    },
    om: {
      name: 'Piizaa Tibs Barbaree',
      description: 'Piizaa foon waadame, barbaree fi chiizii mozaareellaa mi\'aawaa qabu.',
      subType: 'Nyaata Ijoo',
      category: 'Piizaa',
    },
  },
  'garden-feast-pizza-14': {
    en: {
      name: 'Garden Veggie Feast Pizza',
      description: 'Roasted artichokes, black olives, cherry tomatoes, baby spinach, and goat cheese on herb infused crust.',
      subType: 'Mains',
      category: 'Pizza',
    },
    am: {
      name: 'የአትክልትና ቺዝ ፒዛ',
      description: 'የተጠበሱ አትክልቶች፣ ወይራ፣ የቼሪ ቲማቲም፣ ስፒናች እና አይብ ያለው ፒዛ።',
      subType: 'ዋና ምግብ',
      category: 'ፒዛ',
    },
    om: {
      name: 'Piizaa Kuduraa fi Ayibii',
      description: 'Piizaa kuduraalee waadaman, zeeytuun dimaa fi ayibii re\'ee qabu.',
      subType: 'Nyaata Ijoo',
      category: 'Piizaa',
    },
  },
  'chicken-alfredo-pasta-15': {
    en: {
      name: 'Creamy Chicken Alfredo Pasta',
      description: 'Handcrafted fettuccine tossed in rich parmesan cream sauce with grilled herb chicken and cracked black pepper.',
      subType: 'Pasta',
      category: 'Mains',
    },
    am: {
      name: 'ቺከን አልፍሬዶ ፓስታ',
      description: 'ፓስታ በወፍራም የፓርሜሳን ክሬም ሶስ፣ ከተጠበሰ የዶሮ ስጋ እና ቁስቁስ ቁንዶ በርበሬ ጋር።',
      subType: 'ፓስታ',
      category: 'ዋና ምግብ',
    },
    om: {
      name: 'Paastaa Foon Lukkuu Kireemii',
      description: 'Paastaa fietuchiinii soosii kireemii paarmijaanii fi foon lukkuu waadame wajjin.',
      subType: 'Paastaa',
      category: 'Nyaata Ijoo',
    },
  },
  'spicy-arrabbiata-pasta-16': {
    en: {
      name: 'Spicy Penne Arrabbiata',
      description: 'Penne pasta enveloped in fire-roasted red chili tomato sauce, crushed garlic, and fresh Italian parsley.',
      subType: 'Pasta',
      category: 'Mains',
    },
    am: {
      name: 'ፔኔ አራቢያታ ፓስታ',
      description: 'ፔኔ ፓስታ በሚቃጠል የቲማቲምና ቃሪያ ሶስ፣ ነጭ ሽንኩርት እና ፓርስሊ ቅጠል ጋር።',
      subType: 'ፓስታ',
      category: 'ዋና ምግብ',
    },
    om: {
      name: 'Paastaa Peennee Arraabiyaata',
      description: 'Paastaa peennee soosii ximaatiima gubaawaa, qullubbii adii fi paarsilii wajjin.',
      subType: 'Paastaa',
      category: 'Nyaata Ijoo',
    },
  },
  'nutty-honey-tart-17': {
    en: {
      name: 'Honey Roasted Nut Tart',
      description: 'Crisp shortcrust tart filled with caramelized Ethiopian wild honey, roasted pecans, almonds, and walnuts.',
      subType: 'Dessert',
      category: 'Pastries',
    },
    am: {
      name: 'የማርና ለውዝ ታርት ኬክ',
      description: 'በሀበሻ ንፁህ ማር እና በቆሎ ለውዝ የተከሸነ ቆንጆ ታርት ኬክ።',
      subType: 'ጣፋጭ',
      category: 'ፓስትሪና ኬክ',
    },
    om: {
      name: 'Taartii Damma fi Nuutii',
      description: 'Taartii damma uumamaa fi nuutii waadameen guutame.',
      subType: 'Mi\'aawaa',
      category: 'Keekii fi Paastrii',
    },
  },
  'herbal-spiced-tea-18': {
    en: {
      name: 'Organic Spiced Herbal Tea',
      description: 'Soothing steep of cardamon, cinnamon bark, cloves, and ginger sweetened with fresh farm mint.',
      subType: 'Hot',
      category: 'Artisanal Teas',
    },
    am: {
      name: 'የቅመም ባህላዊ ሻይ',
      description: 'በኮረሪማ፣ ቀረፋ፣ ቅርንፉድ፣ ዝንጅብል እና ትኩስ ናና የተቀመመ የተፈጥሮ ሻይ።',
      subType: 'ትኩስ',
      category: 'ልዩ ሻይ',
    },
    om: {
      name: 'Shaahii Urgaawaa Uumamaa',
      description: 'Shaayii qurunfudha, qarafaa, jinjibila fi naanaatiin mi\'eeffame.',
      subType: 'Ho\'aa',
      category: 'Shaayii Addaa',
    },
  },
  'iced-passion-tea-19': {
    en: {
      name: 'Iced Passionfruit Green Tea',
      description: 'Refreshing cold-brewed Japanese green tea shaken with tropical passionfruit nectar and lemon juice.',
      subType: 'Cold',
      category: 'Artisanal Teas',
    },
    am: {
      name: 'አይስድ ፓሽንፍሩት ግሪን ቲ',
      description: 'ቀዝቃዛ የግሪን ቲ ሻይ ከፓሽንፍሩት ጁስ እና ሎሚ ጋር የተቀላቀለ አሪፍ መጠጥ።',
      subType: 'ቀዝቃዛ',
      category: 'ልዩ ሻይ',
    },
    om: {
      name: 'Shaahii Magariisa Paashinfruti',
      description: 'Shaayii magariisa qabbanaawaa paashinfruti fi lomiitiin dhugamu.',
      subType: 'Qabbanaawaa',
      category: 'Shaayii Addaa',
    },
  },
  'chicken-tenders-basket-20': {
    en: {
      name: 'Crispy Chicken Tender Basket',
      description: 'Golden buttermilk fried chicken breast strips served with house honey mustard dip and herb fries.',
      subType: 'Sides',
      category: 'Mains',
    },
    am: {
      name: 'የዶሮ ቴንደርና ቺፕስ',
      description: 'የተጠበሰ የዶሮ ስጋ ከማር ሞስታርድ ሶስ እና ከድንች ቺፕስ ጋር የቀረበ።',
      subType: 'ጎን ምግብ',
      category: 'ዋና ምግብ',
    },
    om: {
      name: 'Foon Lukkuu Waadame fi Chiippsii',
      description: 'Foon lukkuu qulqullinaan waadame soosii dammaa fi chiippsii wajjin.',
      subType: 'Nyaata Dabalataa',
      category: 'Nyaata Ijoo',
    },
  },
};

export function getTranslatedMenuItem(item: MenuItem, lang: LanguageCode): MenuItem {
  let name = item.name;
  let description = item.description;

  if (lang === 'am' && item.name_am) name = item.name_am;
  else if (lang === 'om' && item.name_om) name = item.name_om;
  else if (lang === 'en' && item.name_en) name = item.name_en;

  if (lang === 'am' && item.description_am) description = item.description_am;
  else if (lang === 'om' && item.description_om) description = item.description_om;
  else if (lang === 'en' && item.description_en) description = item.description_en;

  const translationMap = MENU_ITEM_TRANSLATIONS[item.id];
  if (translationMap && translationMap[lang]) {
    const translated = translationMap[lang];
    if (!item.name_am && !item.name_om && !item.name_en) {
      name = translated.name || name;
    }
    if (!item.description_am && !item.description_om && !item.description_en) {
      description = translated.description || description;
    }
    return {
      ...item,
      name,
      description,
      subType: translated.subType || item.subType,
      category: translated.category || item.category,
    };
  }

  return {
    ...item,
    name,
    description,
  };
}
