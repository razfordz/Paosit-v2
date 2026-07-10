import { mockBdiCitizens } from "../data/mockBdiCitizens.js";

export function normalizeCitizenRecord(rawCitizen) {
  return {
    id: rawCitizen.id,
    name: rawCitizen.name,
    age: Number(rawCitizen.age),
    province: rawCitizen.province,
    district: rawCitizen.district,
    income: Number(rawCitizen.income),
    employment_status: rawCitizen.employment_status,
    child_count: Number(rawCitizen.child_count || 0),
    disability_status: Boolean(rawCitizen.disability_status),
  };
}

export function getPopulationDataset() {
  return mockBdiCitizens.map(normalizeCitizenRecord);
}
