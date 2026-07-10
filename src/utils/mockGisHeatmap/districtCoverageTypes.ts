import type { LawLinkedBenefit } from "../benefitDatabase/benefitTypes";
import type {
  CitizenBenefitMatchResult,
  MockCitizenProfile,
} from "../mockCitizenMatching/matchingTypes";

export type DistrictRiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface BangkokDistrictMock {
  districtId: string;
  districtName: string;
  populationMock: number;
}

export interface DistrictCoverage {
  districtId: string;
  districtName: string;
  populationMock: number;
  eligibleCitizenCountMock: number;
  matchedBenefitCount: number;
  coverageScore: number;
  riskLevel: DistrictRiskLevel;
  missingDataCount: number;
}

export interface BenefitCoverageSummary {
  benefitId: string;
  title: string;
  eligibleCitizenCountMock: number;
  checkedCitizenCount: number;
  coverageScore: number;
}

export interface MissingDataDistrictSummary {
  districtId: string;
  districtName: string;
  missingDataCount: number;
}

export interface BuildDistrictCoverageInput {
  districts: readonly BangkokDistrictMock[];
  citizens: readonly MockCitizenProfile[];
  benefits: readonly LawLinkedBenefit[];
  matchingResults: readonly CitizenBenefitMatchResult[];
}

export interface DistrictCoverageResult {
  districtCoverageList: DistrictCoverage[];
  topUnderservedDistricts: DistrictCoverage[];
  benefitsWithLowCoverage: BenefitCoverageSummary[];
  missingDataByDistrict: MissingDataDistrictSummary[];
}
