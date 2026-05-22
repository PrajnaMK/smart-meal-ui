// Local nutrition database — per 100g values
// Covers common fitness/meal-prep foods with natural aliases
const LOCAL_DB = [
  // Proteins
  { name: 'Chicken Breast (Cooked)', aliases: ['chicken breast', 'chicken', 'grilled chicken', 'boiled chicken'], per100g: { calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 } },
  { name: 'Chicken Breast (Raw)', aliases: ['raw chicken', 'chicken breast raw', 'uncooked chicken'], per100g: { calories: 120, proteinG: 22.5, carbsG: 0, fatG: 2.6 } },
  { name: 'Salmon (Raw)', aliases: ['salmon raw', 'raw salmon', 'atlantic salmon raw', 'salmon fillet raw'], per100g: { calories: 208, proteinG: 20, carbsG: 0, fatG: 13 } },
  { name: 'Salmon (Cooked/Baked)', aliases: ['salmon', 'salmon cooked', 'baked salmon', 'grilled salmon', 'atlantic salmon', 'salmon fillet', 'salmon steak'], per100g: { calories: 206, proteinG: 28, carbsG: 0, fatG: 10 } },
  { name: 'Salmon (Canned)', aliases: ['canned salmon', 'tinned salmon', 'salmon can'], per100g: { calories: 139, proteinG: 23, carbsG: 0, fatG: 5.4 } },
  { name: 'Smoked Salmon', aliases: ['smoked salmon', 'lox', 'salmon smoked'], per100g: { calories: 117, proteinG: 18.3, carbsG: 0, fatG: 4.3 } },
  { name: 'Tuna (Canned in Water)', aliases: ['tuna', 'canned tuna', 'tinned tuna'], per100g: { calories: 116, proteinG: 25.5, carbsG: 0, fatG: 0.8 } },
  { name: 'Eggs (Whole)', aliases: ['egg', 'eggs', 'whole egg', 'boiled egg'], per100g: { calories: 155, proteinG: 13, carbsG: 1.1, fatG: 11 } },
  { name: 'Egg Whites', aliases: ['egg white', 'egg whites'], per100g: { calories: 52, proteinG: 11, carbsG: 0.7, fatG: 0.2 } },
  { name: 'Greek Yogurt (Low Fat)', aliases: ['greek yogurt', 'greek yoghurt', 'low fat greek yogurt', 'plain greek yogurt', 'low-fat greek yogurt'], per100g: { calories: 59, proteinG: 10, carbsG: 3.6, fatG: 0.4 } },
  { name: 'Cottage Cheese (Low Fat)', aliases: ['cottage cheese', 'low fat cottage cheese', 'lowfat cottage cheese', 'low-fat cottage cheese'], per100g: { calories: 72, proteinG: 12.4, carbsG: 2.7, fatG: 1 } },
  { name: 'Whey Protein Powder', aliases: ['protein powder', 'whey protein', 'protein shake', 'whey', 'protein scoop', '1 scoop protein'], per100g: { calories: 400, proteinG: 80, carbsG: 8, fatG: 8 } },
  { name: 'Tofu (Firm)', aliases: ['tofu', 'firm tofu', 'silken tofu'], per100g: { calories: 76, proteinG: 8, carbsG: 1.9, fatG: 4.8 } },
  { name: 'Shrimp', aliases: ['shrimp', 'prawns', 'prawn'], per100g: { calories: 99, proteinG: 21, carbsG: 0.2, fatG: 1.4 } },
  { name: 'Mackerel', aliases: ['mackerel', 'korean mackerel', 'godeungeo'], per100g: { calories: 205, proteinG: 19, carbsG: 0, fatG: 13.9 } },
  { name: 'Turkey Breast', aliases: ['turkey', 'turkey breast', 'deli turkey'], per100g: { calories: 135, proteinG: 29.9, carbsG: 0, fatG: 0.7 } },
  { name: 'Beef (Lean Mince)', aliases: ['ground beef', 'beef mince', 'lean beef', 'minced beef'], per100g: { calories: 215, proteinG: 26, carbsG: 0, fatG: 12 } },

  // Carbs
  { name: 'Rolled Oats', aliases: ['oats', 'oatmeal', 'porridge', 'rolled oats', 'quick oats'], per100g: { calories: 389, proteinG: 16.9, carbsG: 66.3, fatG: 6.9 } },
  { name: 'White Rice (Cooked)', aliases: ['white rice', 'rice', 'cooked rice', 'steamed rice', 'jasmine rice'], per100g: { calories: 130, proteinG: 2.7, carbsG: 28.2, fatG: 0.3 } },
  { name: 'Brown Rice (Cooked)', aliases: ['brown rice', 'wholegrain rice'], per100g: { calories: 112, proteinG: 2.6, carbsG: 23.5, fatG: 0.9 } },
  { name: 'Sweet Potato (Cooked)', aliases: ['sweet potato', 'sweet potatoes', 'yam', 'baked sweet potato'], per100g: { calories: 86, proteinG: 1.6, carbsG: 20.1, fatG: 0.1 } },
  { name: 'Pumpkin (Cooked)', aliases: ['pumpkin', 'butternut squash', 'kabocha', 'squash'], per100g: { calories: 26, proteinG: 1, carbsG: 6.5, fatG: 0.1 } },
  { name: 'Whole Wheat Bread', aliases: ['bread', 'whole wheat bread', 'wholemeal bread', 'toast', 'whole grain bread'], per100g: { calories: 247, proteinG: 13, carbsG: 41, fatG: 3.4 } },
  { name: 'Pasta (Cooked)', aliases: ['pasta', 'spaghetti', 'penne', 'noodles', 'fettuccine'], per100g: { calories: 158, proteinG: 5.8, carbsG: 30.9, fatG: 0.9 } },
  { name: 'Quinoa (Cooked)', aliases: ['quinoa'], per100g: { calories: 120, proteinG: 4.4, carbsG: 21.3, fatG: 1.9 } },
  { name: 'French Fries', aliases: ['fries', 'french fries', 'chips', 'potato fries', 'fried potato'], per100g: { calories: 312, proteinG: 3.4, carbsG: 41, fatG: 15 } },
  { name: 'Potato (Boiled)', aliases: ['potato', 'boiled potato', 'white potato', 'potatoes'], per100g: { calories: 87, proteinG: 1.9, carbsG: 20, fatG: 0.1 } },
  { name: 'Banana', aliases: ['banana', 'bananas'], per100g: { calories: 89, proteinG: 1.1, carbsG: 22.8, fatG: 0.3 } },
  { name: 'Apple', aliases: ['apple', 'apples'], per100g: { calories: 52, proteinG: 0.3, carbsG: 13.8, fatG: 0.2 } },
  { name: 'Mango', aliases: ['mango', 'mangoes'], per100g: { calories: 60, proteinG: 0.8, carbsG: 15, fatG: 0.4 } },
  { name: 'Plums', aliases: ['plum', 'plums'], per100g: { calories: 46, proteinG: 0.7, carbsG: 11.4, fatG: 0.3 } },

  // Fats & Nuts
  { name: 'Almonds', aliases: ['almonds', 'almond', 'raw almonds'], per100g: { calories: 579, proteinG: 21, carbsG: 21.6, fatG: 49.9 } },
  { name: 'Peanut Butter', aliases: ['peanut butter', 'pb', 'peanut butter natural'], per100g: { calories: 588, proteinG: 25, carbsG: 20, fatG: 50 } },
  { name: 'Olive Oil', aliases: ['olive oil', 'oil', 'extra virgin olive oil', 'evoo'], per100g: { calories: 884, proteinG: 0, carbsG: 0, fatG: 100 } },
  { name: 'Avocado', aliases: ['avocado', 'avo', 'avocados'], per100g: { calories: 160, proteinG: 2, carbsG: 8.5, fatG: 14.7 } },
  { name: 'Walnuts', aliases: ['walnut', 'walnuts'], per100g: { calories: 654, proteinG: 15.2, carbsG: 13.7, fatG: 65.2 } },
  { name: 'Chia Seeds', aliases: ['chia seeds', 'chia', 'chia seed'], per100g: { calories: 486, proteinG: 16.5, carbsG: 42.1, fatG: 30.7 } },
  { name: 'Flaxseed', aliases: ['flaxseed', 'flax seed', 'linseed', 'flax'], per100g: { calories: 534, proteinG: 18.3, carbsG: 28.9, fatG: 42.2 } },

  // Dairy & Milk Alternatives
  { name: 'Whole Milk', aliases: ['milk', 'whole milk', 'full fat milk', 'dairy milk'], per100g: { calories: 61, proteinG: 3.2, carbsG: 4.8, fatG: 3.3 } },
  { name: 'Skim Milk', aliases: ['skim milk', 'skimmed milk', 'low fat milk', '0% milk', 'fat free milk'], per100g: { calories: 34, proteinG: 3.4, carbsG: 5, fatG: 0.1 } },
  { name: 'Almond Milk (Unsweetened)', aliases: ['almond milk', 'unsweetened almond milk', 'almond milk unsweetened'], per100g: { calories: 13, proteinG: 0.4, carbsG: 0.3, fatG: 1.1 } },
  { name: 'Oat Milk', aliases: ['oat milk', 'oatly'], per100g: { calories: 40, proteinG: 1, carbsG: 7, fatG: 0.5 } },
  { name: 'Cheddar Cheese', aliases: ['cheddar', 'cheese', 'cheddar cheese'], per100g: { calories: 402, proteinG: 25, carbsG: 1.3, fatG: 33 } },

  // Fruits
  { name: 'Mixed Berries', aliases: ['berries', 'mixed berries', 'berry', 'frozen berries', 'forest fruits'], per100g: { calories: 55, proteinG: 0.7, carbsG: 13, fatG: 0.3 } },
  { name: 'Blueberries', aliases: ['blueberry', 'blueberries'], per100g: { calories: 57, proteinG: 0.7, carbsG: 14.5, fatG: 0.3 } },
  { name: 'Strawberries', aliases: ['strawberry', 'strawberries'], per100g: { calories: 32, proteinG: 0.7, carbsG: 7.7, fatG: 0.3 } },
  { name: 'Guava', aliases: ['guava', 'guavas', 'pink guava', 'white guava'], per100g: { calories: 68, proteinG: 2.6, carbsG: 14.3, fatG: 1.0 } },
  { name: 'Watermelon', aliases: ['watermelon', 'water melon'], per100g: { calories: 30, proteinG: 0.6, carbsG: 7.6, fatG: 0.2 } },
  { name: 'Grapes', aliases: ['grapes', 'grape', 'red grapes', 'green grapes'], per100g: { calories: 69, proteinG: 0.7, carbsG: 18, fatG: 0.2 } },
  { name: 'Orange', aliases: ['orange', 'oranges', 'mandarin', 'clementine'], per100g: { calories: 47, proteinG: 0.9, carbsG: 12, fatG: 0.1 } },
  { name: 'Pineapple', aliases: ['pineapple', 'pineapples'], per100g: { calories: 50, proteinG: 0.5, carbsG: 13, fatG: 0.1 } },
  { name: 'Papaya', aliases: ['papaya', 'pawpaw'], per100g: { calories: 43, proteinG: 0.5, carbsG: 11, fatG: 0.3 } },
  { name: 'Kiwi', aliases: ['kiwi', 'kiwifruit', 'kiwi fruit'], per100g: { calories: 61, proteinG: 1.1, carbsG: 15, fatG: 0.5 } },
  { name: 'Lychee', aliases: ['lychee', 'litchi', 'lychees'], per100g: { calories: 66, proteinG: 0.8, carbsG: 17, fatG: 0.4 } },
  { name: 'Peach', aliases: ['peach', 'peaches', 'nectarine'], per100g: { calories: 39, proteinG: 0.9, carbsG: 10, fatG: 0.3 } },
  { name: 'Pear', aliases: ['pear', 'pears'], per100g: { calories: 57, proteinG: 0.4, carbsG: 15, fatG: 0.1 } },

  // Vegetables
  { name: 'Broccoli', aliases: ['broccoli', 'steamed broccoli'], per100g: { calories: 34, proteinG: 2.8, carbsG: 6.6, fatG: 0.4 } },
  { name: 'Spinach', aliases: ['spinach', 'baby spinach'], per100g: { calories: 23, proteinG: 2.9, carbsG: 3.6, fatG: 0.4 } },
  { name: 'Cucumber', aliases: ['cucumber'], per100g: { calories: 15, proteinG: 0.7, carbsG: 3.6, fatG: 0.1 } },
  { name: 'Tomato', aliases: ['tomato', 'tomatoes', 'cherry tomato'], per100g: { calories: 18, proteinG: 0.9, carbsG: 3.9, fatG: 0.2 } },
  { name: 'Onion', aliases: ['onion', 'onions', 'red onion', 'spring onion'], per100g: { calories: 40, proteinG: 1.1, carbsG: 9.3, fatG: 0.1 } },
  { name: 'Bell Pepper', aliases: ['bell pepper', 'capsicum', 'red pepper', 'green pepper', 'yellow pepper'], per100g: { calories: 31, proteinG: 1, carbsG: 6, fatG: 0.3 } },
  { name: 'Carrot', aliases: ['carrot', 'carrots'], per100g: { calories: 41, proteinG: 0.9, carbsG: 9.6, fatG: 0.2 } },
  { name: 'Zucchini', aliases: ['zucchini', 'courgette', 'zucchinis'], per100g: { calories: 17, proteinG: 1.2, carbsG: 3.1, fatG: 0.3 } },
  { name: 'Cauliflower', aliases: ['cauliflower', 'cauli'], per100g: { calories: 25, proteinG: 1.9, carbsG: 5, fatG: 0.3 } },
  { name: 'Cabbage', aliases: ['cabbage', 'green cabbage', 'white cabbage'], per100g: { calories: 25, proteinG: 1.3, carbsG: 5.8, fatG: 0.1 } },
  { name: 'Mushroom', aliases: ['mushroom', 'mushrooms', 'button mushroom'], per100g: { calories: 22, proteinG: 3.1, carbsG: 3.3, fatG: 0.3 } },
  { name: 'Kale', aliases: ['kale', 'curly kale'], per100g: { calories: 49, proteinG: 4.3, carbsG: 8.8, fatG: 0.9 } },
  { name: 'Green Beans', aliases: ['green beans', 'french beans', 'beans'], per100g: { calories: 31, proteinG: 1.8, carbsG: 7, fatG: 0.1 } },
  { name: 'Corn', aliases: ['corn', 'sweet corn', 'sweetcorn', 'maize'], per100g: { calories: 86, proteinG: 3.3, carbsG: 18.7, fatG: 1.4 } },

  // Legumes & Pulses
  { name: 'Red Lentils (Cooked)', aliases: ['red lentils', 'masoor dal', 'masoor', 'lentils', 'red dal'], per100g: { calories: 116, proteinG: 9, carbsG: 20, fatG: 0.4 } },
  { name: 'Yellow Lentils (Cooked)', aliases: ['yellow lentils', 'toor dal', 'toor', 'arhar dal', 'yellow dal', 'moong dal', 'moong'], per100g: { calories: 114, proteinG: 8, carbsG: 20, fatG: 0.4 } },
  { name: 'Chickpeas (Cooked)', aliases: ['chickpeas', 'chole', 'chana', 'garbanzo', 'chick peas'], per100g: { calories: 164, proteinG: 8.9, carbsG: 27.4, fatG: 2.6 } },
  { name: 'Kidney Beans (Cooked)', aliases: ['kidney beans', 'rajma', 'red kidney beans'], per100g: { calories: 127, proteinG: 8.7, carbsG: 22.8, fatG: 0.5 } },
  { name: 'Black Beans (Cooked)', aliases: ['black beans', 'black bean'], per100g: { calories: 132, proteinG: 8.9, carbsG: 23.7, fatG: 0.5 } },

  // Indian Foods
  { name: 'Paneer', aliases: ['paneer', 'cottage cheese indian', 'indian paneer'], per100g: { calories: 265, proteinG: 18.3, carbsG: 1.2, fatG: 20.8 } },
  { name: 'Chapati / Roti', aliases: ['chapati', 'roti', 'chapatti', 'phulka', 'wheat roti'], per100g: { calories: 297, proteinG: 9.3, carbsG: 55, fatG: 3.7 } },
  { name: 'Naan', aliases: ['naan', 'naan bread', 'nan'], per100g: { calories: 317, proteinG: 9, carbsG: 56, fatG: 7 } },
  { name: 'Idli', aliases: ['idli', 'idly', 'idlis'], per100g: { calories: 58, proteinG: 2, carbsG: 12, fatG: 0.4 } },
  { name: 'Dosa', aliases: ['dosa', 'plain dosa', 'masala dosa'], per100g: { calories: 168, proteinG: 3.9, carbsG: 26, fatG: 5.2 } },
  { name: 'Sambar', aliases: ['sambar', 'sambhar'], per100g: { calories: 50, proteinG: 2.5, carbsG: 7, fatG: 1.5 } },
  { name: 'Rice and Dal', aliases: ['dal rice', 'dal chawal', 'rice and dal', 'dal and rice'], per100g: { calories: 120, proteinG: 4, carbsG: 24, fatG: 0.6 } },

  // Meats
  { name: 'Beef Steak (Lean)', aliases: ['steak', 'beef steak', 'sirloin', 'lean steak', 'ribeye'], per100g: { calories: 217, proteinG: 26, carbsG: 0, fatG: 12 } },
  { name: 'Pork Chops (Lean)', aliases: ['pork', 'pork chops', 'pork loin', 'lean pork'], per100g: { calories: 242, proteinG: 27, carbsG: 0, fatG: 14 } },
  { name: 'Lamb (Lean)', aliases: ['lamb', 'mutton', 'lamb chops', 'lamb mince'], per100g: { calories: 258, proteinG: 25, carbsG: 0, fatG: 17 } },

  // Condiments & Other
  { name: 'Butter', aliases: ['butter', 'unsalted butter', 'salted butter'], per100g: { calories: 717, proteinG: 0.9, carbsG: 0.1, fatG: 81 } },
  { name: 'Coconut Oil', aliases: ['coconut oil'], per100g: { calories: 862, proteinG: 0, carbsG: 0, fatG: 100 } },
  { name: 'Ghee', aliases: ['ghee', 'clarified butter', 'desi ghee'], per100g: { calories: 900, proteinG: 0, carbsG: 0, fatG: 99.5 } },
  { name: 'Honey', aliases: ['honey'], per100g: { calories: 304, proteinG: 0.3, carbsG: 82.4, fatG: 0 } },
  { name: 'Soy Sauce', aliases: ['soy sauce', 'soy', 'tamari', 'liquid aminos'], per100g: { calories: 53, proteinG: 8.1, carbsG: 4.9, fatG: 0.1 } },
  { name: 'Kimchi', aliases: ['kimchi'], per100g: { calories: 15, proteinG: 1.1, carbsG: 2.4, fatG: 0.5 } },
  { name: 'Hummus', aliases: ['hummus', 'houmous'], per100g: { calories: 177, proteinG: 8, carbsG: 14, fatG: 11 } },
  { name: 'Coconut Milk', aliases: ['coconut milk', 'coconut cream'], per100g: { calories: 230, proteinG: 2.3, carbsG: 5.5, fatG: 23.8 } },
]

function scoreMatch(entry, query) {
  const q = query.toLowerCase().trim()
  const name = entry.name.toLowerCase()
  const aliases = entry.aliases

  if (name === q || aliases.includes(q)) return 100
  if (name.startsWith(q) || aliases.some(a => a.startsWith(q))) return 80
  if (aliases.some(a => a.includes(q) || q.includes(a))) return 60
  if (name.includes(q)) return 50
  const words = q.split(' ').filter(w => w.length > 2)
  if (words.length && words.every(w => name.includes(w) || aliases.some(a => a.includes(w)))) return 40
  if (words.some(w => name.includes(w) || aliases.some(a => a.includes(w)))) return 20
  return 0
}

export function searchLocalFood(query) {
  if (!query || query.length < 2) return []
  return LOCAL_DB
    .map(entry => ({ entry, score: scoreMatch(entry, query) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ entry }, idx) => ({
      fdcId: `local-${idx}-${entry.name}`,
      name: entry.name,
      per100g: entry.per100g,
      source: 'local',
    }))
}

// USDA FoodData Central fallback — used when local DB has < 3 results
const USDA_KEY = 'DEMO_KEY'

export async function searchFoodUSDA(query) {
  const res = await fetch(
    `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=10&api_key=${USDA_KEY}`
  )
  if (res.status === 429) throw new Error('rate_limit')
  if (!res.ok) return []
  const data = await res.json()
  const toTitle = (s) => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
  return (data.foods || []).slice(0, 5).map((f, idx) => {
    const get = (kw) => f.foodNutrients?.find(n => n.nutrientName?.toLowerCase().includes(kw))?.value ?? 0
    return {
      fdcId: `usda-${f.fdcId}-${idx}`,
      name: toTitle(f.description),
      per100g: {
        calories: Math.round(get('energy')),
        proteinG: parseFloat(get('protein').toFixed(1)),
        carbsG: parseFloat(get('carbohydrate').toFixed(1)),
        fatG: parseFloat(get('total lipid').toFixed(1)),
      },
      source: 'usda',
    }
  })
}
