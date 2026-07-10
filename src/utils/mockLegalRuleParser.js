import { detectedRegulations } from "../data/sampleLegalRules";

export function getDetectedRegulations() {
  return detectedRegulations;
}

export function getRegulationAnalysis(regulationId) {
  return detectedRegulations.find((regulation) => regulation.id === regulationId);
}