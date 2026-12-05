/**
 * Ingredient asset registry: what each ingredient looks like and which states make sense for it.
 * Data only (no drawing code). Art is shared between look-alikes (oils share a bottle, spices share a shaker)
 * with their own colours, so adding an ingredient is usually one line.
 */
import type { StateId } from '../scene/schema';

export type Form =
  | 'produce' // solid fruit, vegetables and blocks that sit on a board
  | 'leaf'
  | 'liquid'
  | 'powder'
  | 'paste' // spoonable: yogurt, peanut butter, hummus
  | 'bits' // already small: beans, oats, berries, nuts, cooked rice
  | 'sheet' // bread, tortillas, pitas, buns
  | 'protein'
  | 'egg';

export type ArtId =
  | 'avocado' | 'egg' | 'tomato' | 'cherry-tomato' | 'onion' | 'garlic' | 'banana' | 'strawberry' | 'apple' | 'carrot' | 'potato' | 'sweet-potato' | 'cucumber'
  | 'zucchini' | 'lemon' | 'lime' | 'pepper' | 'mushroom' | 'broccoli' | 'cauliflower' | 'celery' | 'green-onion' | 'ginger' | 'pear' | 'mango' | 'pineapple' | 'grapes'
  | 'berry' | 'leafy' | 'herb' | 'green-beans' | 'chicken' | 'salmon' | 'cod' | 'mince' | 'butter' | 'cheese' | 'mozzarella' | 'block' | 'chocolate' | 'bread' | 'tortilla'
  | 'pita' | 'bun' | 'bits' | 'pasta' | 'carton' | 'bottle' | 'jar' | 'can' | 'tub' | 'bag' | 'shaker';

export type PieceId = 'disc' | 'cube' | 'bit' | 'strand' | 'stick' | 'wedge' | 'leaf' | 'bean' | 'grain' | 'berry' | 'flake' | 'nut' | 'floret' | 'tube' | 'chunk' | 'kernel' | 'noodle';

export interface AssetDef {
  id: string;
  art: ArtId;
  form: Form;
  /** Main colour, darker shade, highlight, and the inside (flesh) when it differs. */
  base: string;
  dark: string;
  light: string;
  flesh?: string;
  /** Colour once cooked, when it clearly changes. */
  cooked?: string;
  /** Shape of small pieces when scattered. */
  piece: PieceId;
  cut?: boolean;
  grate?: boolean;
  mash?: boolean;
  melt?: boolean;
  /** Long foods are sliced along their length. */
  long?: boolean;
}

const A = (art: ArtId, form: Form, base: string, dark: string, light: string, piece: PieceId, more: Partial<AssetDef> = {}): Omit<AssetDef, 'id'> => ({ art, form, base, dark, light, piece, ...more });

const CUT = { cut: true } as const;
const GRATE = { cut: true, grate: true } as const;

const DEFS: Record<string, Omit<AssetDef, 'id'>> = {
  // Fruit and vegetables
  avocado: A('avocado', 'produce', '#2F6B3C', '#1F4D2B', '#4E8E56', 'cube', { cut: true, mash: true, flesh: '#C9DC6A' }),
  tomato: A('tomato', 'produce', '#E5483F', '#B92F2C', '#FF7A6B', 'cube', { cut: true, flesh: '#F26A5B' }),
  'cherry-tomatoes': A('cherry-tomato', 'produce', '#E8473C', '#BC2F2B', '#FF8372', 'berry', { cut: true, flesh: '#F4705F', cooked: '#D9412F' }),
  onion: A('onion', 'produce', '#B65AA0', '#86387A', '#D98BC6', 'cube', { cut: true, flesh: '#F3E3F2', cooked: '#E5C79A' }),
  garlic: A('garlic', 'produce', '#F3ECE0', '#CFC2AD', '#FFFFFF', 'bit', { cut: true, grate: true, flesh: '#F7EFDC', cooked: '#E2C58A' }),
  banana: A('banana', 'produce', '#FFD64A', '#D9A420', '#FFE98A', 'disc', { cut: true, mash: true, long: true, flesh: '#FFF1C2' }),
  strawberries: A('strawberry', 'produce', '#E63E52', '#B4263B', '#FF7F8C', 'wedge', { cut: true, flesh: '#F98A93' }),
  apple: A('apple', 'produce', '#E2463F', '#A92B2B', '#FF8577', 'cube', { cut: true, flesh: '#FBF0CF' }),
  carrot: A('carrot', 'produce', '#F28A2E', '#C7661A', '#FFB066', 'disc', { ...GRATE, long: true, flesh: '#F79A45' }),
  'red-potato': A('potato', 'produce', '#B5564F', '#8A3B39', '#D98078', 'wedge', { cut: true, flesh: '#F7E7B4', cooked: '#E3B55A' }),
  'sweet-potato': A('sweet-potato', 'produce', '#B7633B', '#8A4526', '#D98A5F', 'wedge', { cut: true, mash: true, flesh: '#F49A4A', cooked: '#E07F2C' }),
  cucumber: A('cucumber', 'produce', '#3F8F4B', '#2A6B37', '#6FB874', 'disc', { ...GRATE, long: true, flesh: '#DDF0C0' }),
  zucchini: A('zucchini', 'produce', '#4B8B3F', '#2F6429', '#7DB86D', 'disc', { ...GRATE, long: true, flesh: '#EDF3CF' }),
  'red-bell-pepper': A('pepper', 'produce', '#E0392F', '#A82522', '#FF7B68', 'cube', { cut: true, flesh: '#EE5A4B', cooked: '#CF3A2C' }),
  mushrooms: A('mushroom', 'produce', '#E9DCC8', '#B89F82', '#FBF4E8', 'wedge', { cut: true, flesh: '#F5EBDB', cooked: '#B99873' }),
  broccoli: A('broccoli', 'produce', '#3E9A4C', '#287436', '#6DC074', 'floret', { cut: true, flesh: '#A9D488', cooked: '#2F8A3E' }),
  cauliflower: A('cauliflower', 'produce', '#F5EEDC', '#CFC3A4', '#FFFFFF', 'floret', { cut: true, flesh: '#F4EEDC', cooked: '#DDB45F' }),
  celery: A('celery', 'produce', '#8DC56A', '#5E9646', '#B9E09A', 'bit', { cut: true, long: true, flesh: '#CFEBAE' }),
  'green-onion': A('green-onion', 'produce', '#4FA552', '#2F7C39', '#86CC82', 'bit', { cut: true, long: true, flesh: '#A8DB93' }),
  'green-beans': A('green-beans', 'produce', '#4E9E46', '#2F7730', '#83C877', 'stick', { cut: true, cooked: '#3C8437' }),
  ginger: A('ginger', 'produce', '#D6A868', '#A97B41', '#EBC994', 'bit', { cut: true, grate: true, flesh: '#F3DD94' }),
  pear: A('pear', 'produce', '#C6D154', '#93A036', '#E4EB93', 'wedge', { cut: true, flesh: '#FBF6D5', cooked: '#E9C873' }),
  mango: A('mango', 'produce', '#F4A52E', '#D2702A', '#FFD06A', 'cube', { cut: true, flesh: '#FFB938' }),
  pineapple: A('pineapple', 'produce', '#E9B93C', '#B88320', '#FFE07F', 'chunk', { cut: true, flesh: '#FFDE6B' }),
  grapes: A('grapes', 'bits', '#8A63C9', '#5F3FA0', '#B594E6', 'berry'),
  raspberries: A('berry', 'bits', '#DB3A63', '#A82349', '#F77B98', 'berry'),
  blueberries: A('berry', 'bits', '#4C63B6', '#33468C', '#8094DD', 'berry', { cooked: '#5A3F97' }),
  spinach: A('leafy', 'leaf', '#3F9A50', '#28733A', '#74C47B', 'leaf', { cut: true, cooked: '#2C6E3A' }),
  kale: A('leafy', 'leaf', '#3B7F4B', '#265B35', '#6CAB74', 'leaf', { cut: true, cooked: '#2B6339' }),
  romaine: A('leafy', 'leaf', '#7DBF57', '#4F9139', '#B3E08F', 'leaf', { cut: true }),
  basil: A('herb', 'leaf', '#3E9B45', '#28742F', '#74C377', 'leaf', { cut: true }),
  cilantro: A('herb', 'leaf', '#58A94B', '#377D31', '#8FD080', 'leaf', { cut: true }),
  peas: A('bits', 'bits', '#6CBB4A', '#478F30', '#9FDE82', 'berry'),
  corn: A('bits', 'bits', '#F6CB3F', '#CE9A1E', '#FFE58A', 'kernel'),
  edamame: A('bits', 'bits', '#8CC152', '#5F9134', '#BCE08C', 'bean'),
  olives: A('bits', 'bits', '#4A3F52', '#2F2836', '#7A6C86', 'berry', { cut: true }),
  'bok-choy': A('leafy', 'leaf', '#5DAE4E', '#3B8236', '#9BD98A', 'leaf', { cut: true, cooked: '#3F8A3A' }),
  eggplant: A('zucchini', 'produce', '#5B3A78', '#3C2452', '#8662A6', 'cube', { cut: true, long: true, flesh: '#F1E9C9', cooked: '#B08A5A' }),
  beets: A('potato', 'produce', '#8E1F48', '#62112F', '#B84A72', 'cube', { ...GRATE, flesh: '#B0225A', cooked: '#9A1F4E' }),
  cabbage: A('leafy', 'leaf', '#A9D483', '#7AAA58', '#D3EDB8', 'leaf', { cut: true, cooked: '#C9D98E' }),
  dill: A('herb', 'leaf', '#6DAA4C', '#4B8132', '#9FD07F', 'leaf', { cut: true }),
  nori: A('leafy', 'leaf', '#24402E', '#142A1C', '#3E6248', 'leaf', { cut: true }),
  'bean-sprouts': A('bits', 'bits', '#F6F1DC', '#D5CBA6', '#FFFFFF', 'stick'),
  'canned-tomatoes': A('can', 'liquid', '#D8452F', '#A93022', '#F27A62', 'cube'),

  // Proteins
  egg: A('egg', 'egg', '#F6E3CF', '#D9BC9C', '#FFF6EA', 'bit', { flesh: '#FFC83D', cooked: '#FFDD6E' }),
  'chicken-breast': A('chicken', 'protein', '#EBC691', '#C79A5E', '#F9E2BC', 'cube', { cut: true, flesh: '#F6E4C4' }),
  'raw-chicken-breast': A('chicken', 'protein', '#F3B7A8', '#D58E80', '#FBD8CD', 'cube', { cut: true, flesh: '#F6C4B7', cooked: '#DDA55A' }),
  salmon: A('salmon', 'protein', '#F58D68', '#CF6644', '#FFB899', 'chunk', { cooked: '#EBA07C' }),
  cod: A('cod', 'protein', '#F4F0EA', '#CFC8BE', '#FFFFFF', 'chunk', { cooked: '#F0E2C6' }),
  'ground-beef': A('mince', 'protein', '#C4524E', '#963633', '#E3807A', 'bit', { cooked: '#7E5037' }),
  'ground-turkey': A('mince', 'protein', '#E7AA9C', '#C17F72', '#F5CDC3', 'bit', { cooked: '#B98A5E' }),
  tuna: A('can', 'bits', '#E2BFA6', '#B88F74', '#F3DDCC', 'flake'),
  tofu: A('block', 'protein', '#FAF3E0', '#D8CDB0', '#FFFFFF', 'cube', { cut: true, mash: true, flesh: '#FBF6E7', cooked: '#E9C677' }),

  // Beans, grains, nuts and seeds
  chickpeas: A('can', 'bits', '#E6C27E', '#BC9450', '#F6DEAD', 'bean', { mash: true, cooked: '#CB9A4B' }),
  'black-beans': A('can', 'bits', '#4B3A44', '#2E2229', '#7A6470', 'bean', { mash: true }),
  'white-beans': A('can', 'bits', '#F4E8CF', '#CDBB97', '#FFF8E8', 'bean', { mash: true }),
  'kidney-beans': A('can', 'bits', '#9C3B39', '#6E2527', '#C56A63', 'bean', { mash: true }),
  lentils: A('bag', 'bits', '#B98A52', '#8A6234', '#D9B27F', 'grain'),
  'rolled-oats': A('bag', 'bits', '#EBD3A4', '#C4A36C', '#F9EACB', 'flake'),
  popcorn: A('bits', 'bits', '#FFF3CF', '#E3C98B', '#FFFFFF', 'floret'),
  'brown-rice': A('bits', 'bits', '#DDBE8B', '#B5925C', '#F0DBB5', 'grain'),
  'white-rice': A('bits', 'bits', '#FBF8F0', '#D6D0C0', '#FFFFFF', 'grain'),
  quinoa: A('bits', 'bits', '#E9D9AE', '#BFA873', '#F8EDCD', 'grain'),
  pasta: A('pasta', 'bits', '#F4CF7B', '#CC9F45', '#FFE7AE', 'noodle'),
  'whole-wheat-pasta': A('pasta', 'bits', '#C99A5B', '#9B6F37', '#E2BD88', 'tube'),
  macaroni: A('pasta', 'bits', '#F6C95A', '#CE9A2E', '#FFE296', 'tube'),
  'whole-wheat-macaroni': A('pasta', 'bits', '#C99A5B', '#9B6F37', '#E2BD88', 'tube'),
  walnuts: A('bits', 'bits', '#B98553', '#8A5C33', '#D9AC7F', 'nut', CUT),
  almonds: A('bits', 'bits', '#C08A55', '#8E5F34', '#DDB183', 'nut', CUT),
  'pumpkin-seeds': A('bits', 'bits', '#7F9B4E', '#587033', '#A9C17C', 'bean'),
  'chia-seeds': A('bits', 'bits', '#5E5A66', '#3D3A45', '#8C8795', 'grain'),
  'chocolate-chips': A('bag', 'bits', '#5B3626', '#3C2116', '#85594A', 'berry', { melt: true }),
  millet: A('bits', 'bits', '#F2D27A', '#C9A54A', '#FBE7B0', 'grain'),
  buckwheat: A('bits', 'bits', '#A87A4F', '#7C5634', '#C99E74', 'grain'),
  soba: A('pasta', 'bits', '#9A7B5C', '#6F563D', '#BFA284', 'noodle'),
  breadcrumbs: A('bag', 'powder', '#E0B673', '#B68845', '#F2D6A5', 'flake'),

  // Dairy and fats
  butter: A('butter', 'produce', '#FFD968', '#DDAE35', '#FFEFB0', 'cube', { cut: true, melt: true, flesh: '#FFE68F', cooked: '#F3B93F' }),
  cheddar: A('cheese', 'produce', '#F7A93B', '#CE7F1E', '#FFCB7A', 'strand', { ...GRATE, melt: true, flesh: '#FBB650' }),
  mozzarella: A('mozzarella', 'produce', '#FFFBF1', '#DAD2C0', '#FFFFFF', 'strand', { ...GRATE, melt: true, flesh: '#FFFDF6' }),
  parmesan: A('cheese', 'produce', '#F4DB95', '#CBAB58', '#FFEFC4', 'strand', { ...GRATE, flesh: '#F8E4AB' }),
  feta: A('block', 'produce', '#FCFAF4', '#D5D0C4', '#FFFFFF', 'cube', { cut: true, flesh: '#FFFFFF' }),
  'greek-yogurt': A('tub', 'paste', '#FDFBF6', '#DCD8CE', '#FFFFFF', 'chunk'),
  'cottage-cheese': A('tub', 'paste', '#FBF8EE', '#D9D3C2', '#FFFFFF', 'chunk'),
  water: A('bottle', 'liquid', '#BFE6FF', '#7FC3EE', '#E8F6FF', 'bit'),
  milk: A('carton', 'liquid', '#FFFFFF', '#DCE6F2', '#FFFFFF', 'bit'),
  'soy-milk': A('carton', 'liquid', '#F6ECD6', '#D8C9A6', '#FFF8E8', 'bit'),
  'heavy-cream': A('carton', 'liquid', '#FFF9EC', '#E2D6BC', '#FFFFFF', 'bit'),
  'olive-oil': A('bottle', 'liquid', '#D3C13F', '#A29026', '#EBDD7C', 'bit'),
  'canola-oil': A('bottle', 'liquid', '#F3D35B', '#C9A42E', '#FFE895', 'bit'),
  'coconut-oil': A('jar', 'paste', '#FDFCF7', '#DAD7CC', '#FFFFFF', 'chunk', { melt: true }),
  'sesame-oil': A('bottle', 'liquid', '#B9772F', '#8A5319', '#DBA062', 'bit'),

  // Spreads, sauces and sweeteners
  miso: A('tub', 'paste', '#D9A35A', '#AD7A35', '#ECC58C', 'chunk'),
  'peanut-butter': A('jar', 'paste', '#C98A45', '#99622A', '#E2B075', 'chunk'),
  tahini: A('jar', 'paste', '#D9B98A', '#AB8A58', '#EDD6B2', 'chunk'),
  hummus: A('tub', 'paste', '#E5CB97', '#BD9F65', '#F4E3BF', 'chunk'),
  applesauce: A('jar', 'paste', '#E9D08A', '#BFA356', '#F7E6B5', 'chunk'),
  salsa: A('jar', 'paste', '#D6452F', '#A53021', '#EE7A5F', 'cube'),
  marinara: A('jar', 'paste', '#C93A28', '#97271C', '#E56C56', 'cube'),
  honey: A('jar', 'liquid', '#F0A722', '#C17E10', '#FFCB62', 'bit'),
  'maple-syrup': A('bottle', 'liquid', '#A65A22', '#7A3D12', '#CE8347', 'bit'),
  'soy-sauce': A('bottle', 'liquid', '#4A2C20', '#2E1911', '#75503F', 'bit'),
  'balsamic-vinegar': A('bottle', 'liquid', '#55262C', '#36151A', '#83464E', 'bit'),
  'vegetable-broth': A('carton', 'liquid', '#E0A94A', '#B27F28', '#F2CA83', 'bit'),
  vanilla: A('bottle', 'liquid', '#6E4126', '#482813', '#97664A', 'bit'),
  'lemon-juice': A('lemon', 'liquid', '#FFD83D', '#D9AC17', '#FFEC93', 'bit', { flesh: '#FFF0A8' }),
  'lime-juice': A('lime', 'liquid', '#7CBF3F', '#548E25', '#AFDF7F', 'bit', { flesh: '#DDF3B0' }),
  'dark-chocolate': A('chocolate', 'produce', '#5A3425', '#3A2016', '#80533F', 'chunk', { cut: true, melt: true, flesh: '#6A4030' }),

  // Dry goods
  flour: A('bag', 'powder', '#FBF7EE', '#DCD4C2', '#FFFFFF', 'grain'),
  'whole-wheat-flour': A('bag', 'powder', '#E6CFA8', '#BFA374', '#F3E3C6', 'grain'),
  sugar: A('bag', 'powder', '#FFFFFF', '#DCE4EE', '#FFFFFF', 'grain'),
  'brown-sugar': A('bag', 'powder', '#B9783F', '#8B5526', '#D59F6C', 'grain'),
  'cocoa-powder': A('bag', 'powder', '#6B4030', '#48281C', '#8F604D', 'grain'),
  'baking-soda': A('shaker', 'powder', '#FFFFFF', '#DCE4EE', '#FFFFFF', 'grain'),
  'baking-powder': A('shaker', 'powder', '#FDFCF8', '#DAD7CE', '#FFFFFF', 'grain'),
  'buckwheat-flour': A('bag', 'powder', '#C9B49A', '#9F8A70', '#E2D2BE', 'grain'),
  'ground-flaxseed': A('bag', 'powder', '#B58A58', '#886337', '#D3AF83', 'grain'),
  salt: A('shaker', 'powder', '#FFFFFF', '#D5DFEB', '#FFFFFF', 'grain'),
  'black-pepper': A('shaker', 'powder', '#4B474C', '#2E2B30', '#77727A', 'grain'),
  cinnamon: A('shaker', 'powder', '#A9602F', '#7C421B', '#CB8A5B', 'grain'),
  'chili-powder': A('shaker', 'powder', '#B8391F', '#872613', '#D96C51', 'grain'),
  cumin: A('shaker', 'powder', '#A98047', '#7B5A2A', '#C9A672', 'grain'),
  paprika: A('shaker', 'powder', '#CC4420', '#983015', '#E6764F', 'grain'),
  cayenne: A('shaker', 'powder', '#CE3A22', '#9A2815', '#E86D56', 'grain'),
  oregano: A('shaker', 'powder', '#6C8746', '#4B612D', '#94AD6E', 'flake'),
  'curry-powder': A('shaker', 'powder', '#D99A22', '#A87312', '#EFBF5E', 'grain'),
  turmeric: A('shaker', 'powder', '#E5A41C', '#B27A0E', '#F6C65B', 'grain'),
  'garlic-powder': A('shaker', 'powder', '#F0E3C0', '#C9B98E', '#FBF4DF', 'grain'),

  // Bread and wraps
  'whole-wheat-bread': A('bread', 'sheet', '#D59B5B', '#A66F34', '#EBC08D', 'cube', { flesh: '#EED2A4', cooked: '#C98A44' }),
  'whole-wheat-tortilla': A('tortilla', 'sheet', '#E9CB98', '#C09E66', '#F6E2BF', 'wedge', { flesh: '#EFD6AA', cooked: '#DDB377' }),
  'corn-tortilla': A('tortilla', 'sheet', '#F3D27B', '#CBA549', '#FFE7AC', 'wedge', { flesh: '#F7DC94', cooked: '#E6BC5C' }),
  'whole-wheat-pita': A('pita', 'sheet', '#E2BC80', '#B68F52', '#F2D8AC', 'wedge', { flesh: '#EACB98', cooked: '#D6A661' }),
  'whole-wheat-bun': A('bun', 'sheet', '#CE8E48', '#9E672B', '#E8B57B', 'cube', { flesh: '#F1D9AE', cooked: '#BD7B36' }),
  'whole-wheat-crackers': A('bits', 'bits', '#D9A860', '#AC7F3C', '#EDCB95', 'cube'),
};

export const ASSETS: Record<string, AssetDef> = Object.fromEntries(Object.entries(DEFS).map(([id, d]) => [id, { id, ...d }]));

export function assetFor(ingredientId: string): AssetDef | null {
  return Object.prototype.hasOwnProperty.call(ASSETS, ingredientId) ? ASSETS[ingredientId]! : null;
}

/** Whether a state makes sense for this ingredient (you can't dice milk). */
export function canBe(a: AssetDef, s: StateId): boolean {
  switch (s) {
    case 'whole':
    case 'mixed':
    case 'cooked':
      return true;
    case 'halved':
    case 'sliced':
    case 'diced':
    case 'chopped':
    case 'peeled':
      return !!a.cut;
    case 'grated':
      return !!a.grate;
    case 'mashed':
      return !!a.mash;
    case 'cracked':
      return a.form === 'egg';
    case 'melted':
      return !!a.melt;
  }
}
