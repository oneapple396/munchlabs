// PLACEHOLDER until scripts/fetch-usda.mjs has run. A test fails while this is empty.
import type { UsdaRecord } from './types';

const blank: UsdaRecord = { fdcId: 0, description: '', dataType: '', servingGrams: 0, servingLabel: '', perServing: { protein: null, carbs: null, fat: null, fiber: null, calcium: null, vitaminA: null, vitaminC: null, vitaminD: null, iron: null, potassium: null, totalSugars: null, saturatedFat: null, sodium: null } };

export const USDA: Record<string, UsdaRecord> = new Proxy({}, { get: () => blank });
