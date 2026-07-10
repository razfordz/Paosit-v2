const SUPPORTED_OPERATORS = new Set(["==", "!=", ">=", "<=", ">", "<", "in"]);

const createExpression = ({ field, operator, value }) => {
  if (!field || !SUPPORTED_OPERATORS.has(operator) || value === undefined) {
    return null;
  }

  return {
    [operator]: [{ var: field }, value],
  };
};

export function generateJsonLogic(conditions) {
  const expressions = (Array.isArray(conditions) ? conditions : [])
    .filter((condition) => condition && typeof condition === "object")
    .map(createExpression)
    .filter(Boolean);

  return {
    and: expressions,
  };
}
