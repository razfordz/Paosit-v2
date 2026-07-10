import type {
  CitizenBenefitMatchResult,
  MockCitizenProfile,
} from "./matchingTypes";
import type { LawLinkedBenefit } from "../benefitDatabase/benefitTypes";

const countByStatus = (
  results: readonly CitizenBenefitMatchResult[],
  status: CitizenBenefitMatchResult["status"],
) => results.filter((result) => result.status === status).length;

export function printMatchingEngineReport(
  citizens: readonly MockCitizenProfile[],
  benefitsChecked: readonly LawLinkedBenefit[],
  results: readonly CitizenBenefitMatchResult[],
) {
  console.log("========================");
  console.log("MATCHING ENGINE REPORT");
  console.log("========================");
  console.log(`Total Citizens: ${citizens.length}`);
  console.log(`Total Benefits Checked: ${benefitsChecked.length}`);
  console.log(`Eligible Matches: ${countByStatus(results, "ELIGIBLE")}`);
  console.log(`Not Eligible: ${countByStatus(results, "NOT_ELIGIBLE")}`);
  console.log(
    `Needs Review: ${countByStatus(results, "NEEDS_MANUAL_REVIEW")}`,
  );
  console.log(
    `Missing Data: ${countByStatus(results, "MISSING_PROFILE_DATA")}`,
  );
  console.log("========================");
}
