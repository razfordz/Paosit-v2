const STORAGE_KEY = "paosit.savedRules";

const createRuleId = () => `rule-${Date.now()}`;

const toStoredRule = (rule) => ({
  id: rule.id || createRuleId(),
  title: rule.title || rule.name || "",
  summary: rule.summary || "",
  eligibility_conditions: rule.eligibilityConditions || rule.eligibility_conditions || [],
  json_logic: rule.jsonLogic || rule.json_logic || null,
  confidence: rule.confidence ?? null,
  status: "active",
  createdAt: rule.createdAt || new Date().toISOString(),
});

export function getSavedRules() {
  const rawRules = window.localStorage.getItem(STORAGE_KEY);

  if (!rawRules) {
    return [];
  }

  try {
    return JSON.parse(rawRules);
  } catch {
    return [];
  }
}

export function saveRule(rule) {
  const savedRules = getSavedRules();
  const savedRule = toStoredRule(rule);

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      [savedRule, ...savedRules.filter((item) => item.id !== savedRule.id)],
      null,
      2,
    ),
  );

  return savedRule;
}

export function getRuleById(id) {
  return getSavedRules().find((rule) => rule.id === id) || null;
}
