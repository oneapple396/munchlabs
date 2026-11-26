/** Every source the app relies on. Pages were opened and read on the access date shown. */
export interface Source {
  name: string;
  url: string;
  supports: string;
  accessed: string;
}

export const SOURCES = {
  groups: { name: 'Nemours KidsHealth: A Guide to Healthy Food & Eating Well', url: 'https://kidshealth.org/en/kids/pyramid.html', supports: 'The five food groups, which foods belong to them, beans counting as vegetables and as protein foods, fortified soy drink counting with dairy, and choosing variety.', accessed: '2026-11-25' },
  metabolism: { name: 'Nemours KidsHealth: Metabolism', url: 'https://kidshealth.org/en/parents/metabolism.html', supports: 'Bodies use energy from food for moving, thinking and growing, and keep using energy (less of it) at rest and during sleep.', accessed: '2026-11-25' },
  heart: { name: 'Nemours KidsHealth: Your Heart', url: 'https://kidshealth.org/en/kids/heart.html', supports: 'The heart keeps pumping during sleep.', accessed: '2026-11-25' },
  digestion: { name: 'NIDDK (NIH): Your Digestive System & How it Works', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works', supports: 'Digestion starts with chewing; the stomach mixes food with digestive juices; the small intestine absorbs most nutrients; nutrients are used for energy, growth and cell repair.', accessed: '2026-11-25' },
  digestionTime: { name: 'Nemours KidsHealth: Your Digestive System', url: 'https://kidshealth.org/en/kids/digestive-system.html', supports: 'Fully digesting food takes hours; blood brings nutrients to the rest of the body.', accessed: '2026-11-25' },
  carbs: { name: 'MedlinePlus: Carbohydrates', url: 'https://medlineplus.gov/carbohydrates.html', supports: 'The body breaks carbohydrates down into glucose, the main source of energy for its cells.', accessed: '2026-11-25' },
  fats: { name: 'MedlinePlus: Dietary Fats', url: 'https://medlineplus.gov/dietaryfats.html', supports: 'Fats give energy.', accessed: '2026-11-25' },
  childNutrition: { name: 'MedlinePlus: Child Nutrition', url: 'https://medlineplus.gov/childnutrition.html', supports: 'A nutritious diet helps children grow and learn.', accessed: '2026-11-25' },
  protein: { name: 'MedlinePlus: Protein in diet', url: 'https://medlineplus.gov/ency/article/002467.htm', supports: 'Proteins are chains of amino acids; protein helps repair cells and make new ones and matters for growth in children; it comes from animal and plant foods such as beans, nut butters and tofu.', accessed: '2026-11-25' },
  fiber: { name: 'Nemours KidsHealth: Carbohydrates and Sugar', url: 'https://kidshealth.org/en/parents/sugar.html', supports: 'High-fiber foods help move food through the digestive system.', accessed: '2026-11-25' },
  calcium: { name: 'MedlinePlus: Calcium in diet', url: 'https://medlineplus.gov/ency/article/002412.htm', supports: 'Calcium helps form and maintain teeth and bones.', accessed: '2026-11-25' },
  vitaminD: { name: 'MedlinePlus: Vitamin D', url: 'https://medlineplus.gov/ency/article/002405.htm', supports: 'Vitamin D helps the body absorb calcium.', accessed: '2026-11-25' },
  vitaminA: { name: 'MedlinePlus: Vitamin A', url: 'https://medlineplus.gov/ency/article/002400.htm', supports: 'Vitamin A helps form and maintain skin.', accessed: '2026-11-25' },
  vitaminC: { name: 'MedlinePlus: Vitamin C', url: 'https://medlineplus.gov/ency/article/002404.htm', supports: 'Vitamin C is needed for the growth and repair of tissues.', accessed: '2026-11-25' },
  carbTypes: { name: 'MedlinePlus: Carbohydrates (encyclopedia)', url: 'https://medlineplus.gov/ency/article/002469.htm', supports: 'The three main kinds of carbohydrates are sugars, starches and fiber; starchy foods include bread, rice, pasta, potatoes and beans; fiber is the part not broken down.', accessed: '2026-11-25' },
  proteinRoles: { name: 'MedlinePlus: Dietary Proteins', url: 'https://medlineplus.gov/dietaryproteins.html', supports: 'Protein helps build and maintain bones, muscles and skin.', accessed: '2026-11-25' },
  fatVitamins: { name: 'Nemours KidsHealth: Fat', url: 'https://kidshealth.org/en/kids/fat.html', supports: 'Fat helps the body absorb vitamins A, D, E and K.', accessed: '2026-11-25' },
  fiberDigestion: { name: 'MedlinePlus: Fiber', url: 'https://medlineplus.gov/ency/article/002470.htm', supports: 'Fiber is found in plants, aids digestion and helps move food through the intestines.', accessed: '2026-11-25' },
  iron: { name: 'MedlinePlus: Iron in diet', url: 'https://medlineplus.gov/ency/article/002422.htm', supports: 'The body needs iron to make the proteins that carry oxygen in the blood.', accessed: '2026-11-25' },
  water: { name: 'MedlinePlus: Water in diet', url: 'https://medlineplus.gov/ency/article/002471.htm', supports: 'Water makes up more than two-thirds of the body’s weight, and all cells need it.', accessed: '2026-11-25' },
  vitamins: { name: 'MedlinePlus: Vitamins', url: 'https://medlineplus.gov/vitamins.html', supports: 'The body needs vitamins to grow and develop; vitamin A prevents night blindness; a variety of foods is the best way to get them.', accessed: '2026-11-25' },
  minerals: { name: 'MedlinePlus: Minerals', url: 'https://medlineplus.gov/minerals.html', supports: 'Most people get the minerals they need by eating a wide variety of foods.', accessed: '2026-11-25' },
  dailyValues: { name: 'FDA: Daily Value on the Nutrition and Supplement Facts Labels', url: 'https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels', supports: 'The Daily Values used to decide which helper jobs light up.', accessed: '2026-11-25' },
  goodSource: { name: 'eCFR: 21 CFR 101.54, "good source" claims', url: 'https://www.ecfr.gov/current/title-21/section-101.54', supports: 'Foods providing 10 to 19 percent of a Daily Value per reference amount may be called a good source. This site uses 10 percent per listed serving as its cutoff.', accessed: '2026-11-25' },
  newFoods: { name: 'Nemours KidsHealth: Eating Tips', url: 'https://kidshealth.org/en/parents/eating-tips.html', supports: 'New foods may need to be offered a few different times, without forcing a child to eat.', accessed: '2026-11-25' },
  choking: { name: 'Nemours KidsHealth: Preventing Choking', url: 'https://kidshealth.org/en/parents/safety-choking.html', supports: 'Foods such as nuts, popcorn and raw carrots should not be given to children younger than 4.', accessed: '2026-11-25' },
  healthyPlate: { name: 'Harvard T.H. Chan School of Public Health, The Nutrition Source: Kid’s Healthy Eating Plate', url: 'https://nutritionsource.hsph.harvard.edu/kids-healthy-eating-plate/', supports: 'Vegetables and fruits fill half the plate; whole grains and protein split the other half; dairy in smaller amounts; water as the drink of choice. No percentages beyond the halves are given.', accessed: '2026-11-26' },
  usda: { name: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov/', supports: 'All nutrient amounts and serving weights (SR Legacy and FNDDS records, listed per food in the food library).', accessed: '2026-11-25' },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
