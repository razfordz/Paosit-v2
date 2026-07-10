const OPERATORS = {
  "==": (left, right) => left === right,
  "!=": (left, right) => left !== right,
  ">=": (left, right) => Number(left) >= Number(right),
  "<=": (left, right) => Number(left) <= Number(right),
  ">": (left, right) => Number(left) > Number(right),
  "<": (left, right) => Number(left) < Number(right),
  in: (left, right) => Array.isArray(right) && right.includes(left),
};

const resolveValue = (value, citizen) => {
  if (value && typeof value === "object" && !Array.isArray(value) && "var" in value) {
    return citizen[value.var];
  }

  return value;
};

export function evaluateJsonLogic(logic, citizen) {
  if (!logic || typeof logic !== "object") {
    return false;
  }

  if (Array.isArray(logic)) {
    return logic.map((item) => evaluateJsonLogic(item, citizen));
  }

  if ("and" in logic) {
    return logic.and.every((item) => evaluateJsonLogic(item, citizen));
  }

  if ("or" in logic) {
    return logic.or.some((item) => evaluateJsonLogic(item, citizen));
  }

  const [operator, operands] = Object.entries(logic)[0] || [];
  const compare = OPERATORS[operator];

  if (!compare || !Array.isArray(operands) || operands.length < 2) {
    return false;
  }

  const [left, right] = operands.map((operand) => resolveValue(operand, citizen));

  return compare(left, right);
}

export function matchCitizens(citizens, rule) {
  const jsonLogic = rule?.json_logic;
  const conditions = rule?.eligibility_conditions || [];

  return citizens
    .filter((citizen) => evaluateJsonLogic(jsonLogic, citizen))
    .map((citizen) => ({
      ...citizen,
      matchedReasons: conditions.map((condition) => condition.description).filter(Boolean),
    }));
}
