import { printGisHeatmapReport } from "./diagnostics";
import type {
  BenefitCoverageSummary,
  BuildDistrictCoverageInput,
  DistrictCoverage,
  DistrictCoverageResult,
  DistrictRiskLevel,
  MissingDataDistrictSummary,
} from "./districtCoverageTypes";

const LOW_COVERAGE_THRESHOLD = 0.15;
const MEDIUM_COVERAGE_THRESHOLD = 0.35;
const HIGH_MISSING_DATA_THRESHOLD = 3;
const MEDIUM_MISSING_DATA_THRESHOLD = 1;

const safeCoverage = (eligibleCount: number, population: number) =>
  population > 0 ? Number((eligibleCount / population).toFixed(4)) : 0;

const resolveRiskLevel = (
  coverageScore: number,
  missingDataCount: number,
): DistrictRiskLevel => {
  if (
    coverageScore < LOW_COVERAGE_THRESHOLD ||
    missingDataCount >= HIGH_MISSING_DATA_THRESHOLD
  ) {
    return "HIGH";
  }

  if (
    coverageScore < MEDIUM_COVERAGE_THRESHOLD ||
    missingDataCount >= MEDIUM_MISSING_DATA_THRESHOLD
  ) {
    return "MEDIUM";
  }

  return "LOW";
};

const unique = <T>(items: readonly T[]) => [...new Set(items)];

const sortByRiskThenCoverage = (districts: readonly DistrictCoverage[]) => {
  const riskRank: Record<DistrictRiskLevel, number> = {
    HIGH: 0,
    MEDIUM: 1,
    LOW: 2,
  };

  return [...districts].sort((a, b) => {
    const riskDifference = riskRank[a.riskLevel] - riskRank[b.riskLevel];

    if (riskDifference !== 0) {
      return riskDifference;
    }

    return a.coverageScore - b.coverageScore;
  });
};

const buildDistrictCoverageList = ({
  districts,
  citizens,
  matchingResults,
}: BuildDistrictCoverageInput): DistrictCoverage[] =>
  districts.map((district) => {
    const districtCitizens = citizens.filter(
      (citizen) => citizen.district === district.districtName,
    );
    const districtCitizenIds = new Set(
      districtCitizens.map((citizen) => citizen.citizenId),
    );
    const districtResults = matchingResults.filter((result) =>
      districtCitizenIds.has(result.citizenId),
    );
    const eligibleCitizenCountMock = unique(
      districtResults
        .filter((result) => result.status === "ELIGIBLE")
        .map((result) => result.citizenId),
    ).length;
    const matchedBenefitCount = districtResults.filter(
      (result) => result.status === "ELIGIBLE",
    ).length;
    const missingDataCount = districtResults.filter(
      (result) => result.status === "MISSING_PROFILE_DATA",
    ).length;
    const coverageScore = safeCoverage(
      eligibleCitizenCountMock,
      district.populationMock,
    );

    return {
      districtId: district.districtId,
      districtName: district.districtName,
      populationMock: district.populationMock,
      eligibleCitizenCountMock,
      matchedBenefitCount,
      coverageScore,
      riskLevel: resolveRiskLevel(coverageScore, missingDataCount),
      missingDataCount,
    };
  });

const buildBenefitCoverageSummaries = ({
  benefits,
  citizens,
  matchingResults,
}: BuildDistrictCoverageInput): BenefitCoverageSummary[] =>
  benefits.map((benefit) => {
    const benefitResults = matchingResults.filter(
      (result) => result.benefitId === benefit.benefitId,
    );
    const eligibleCitizenCountMock = unique(
      benefitResults
        .filter((result) => result.status === "ELIGIBLE")
        .map((result) => result.citizenId),
    ).length;
    const coverageScore = safeCoverage(eligibleCitizenCountMock, citizens.length);

    return {
      benefitId: benefit.benefitId,
      title: benefit.title,
      eligibleCitizenCountMock,
      checkedCitizenCount: benefitResults.length,
      coverageScore,
    };
  });

const buildMissingDataByDistrict = (
  districtCoverageList: readonly DistrictCoverage[],
): MissingDataDistrictSummary[] =>
  districtCoverageList
    .filter((district) => district.missingDataCount > 0)
    .map((district) => ({
      districtId: district.districtId,
      districtName: district.districtName,
      missingDataCount: district.missingDataCount,
    }))
    .sort((a, b) => b.missingDataCount - a.missingDataCount);

export function buildDistrictCoverage(
  input: BuildDistrictCoverageInput,
): DistrictCoverageResult {
  const districtCoverageList = buildDistrictCoverageList(input);
  const benefitCoverageSummaries = buildBenefitCoverageSummaries(input);
  const result = {
    districtCoverageList,
    topUnderservedDistricts: sortByRiskThenCoverage(districtCoverageList).slice(
      0,
      5,
    ),
    benefitsWithLowCoverage: benefitCoverageSummaries.filter(
      (benefit) => benefit.coverageScore < LOW_COVERAGE_THRESHOLD,
    ),
    missingDataByDistrict: buildMissingDataByDistrict(districtCoverageList),
  };

  printGisHeatmapReport(result);

  return result;
}
