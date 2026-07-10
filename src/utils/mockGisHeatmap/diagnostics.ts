import type { DistrictCoverageResult } from "./districtCoverageTypes";

const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;

export function printGisHeatmapReport(result: DistrictCoverageResult) {
  const totalDistricts = result.districtCoverageList.length;
  const averageCoverage =
    totalDistricts > 0
      ? result.districtCoverageList.reduce(
          (sum, district) => sum + district.coverageScore,
          0,
        ) / totalDistricts
      : 0;
  const highRiskDistricts = result.districtCoverageList.filter(
    (district) => district.riskLevel === "HIGH",
  );

  console.log("========================");
  console.log("GIS HEATMAP REPORT");
  console.log("========================");
  console.log(`Total Districts: ${totalDistricts}`);
  console.log(`Average Coverage: ${formatPercent(averageCoverage)}`);
  console.log("");
  console.log("High Risk Districts:");
  if (highRiskDistricts.length) {
    highRiskDistricts.forEach((district) =>
      console.log(
        `- ${district.districtName}: ${formatPercent(
          district.coverageScore,
        )}, missing data ${district.missingDataCount}`,
      ),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Low Coverage Benefits:");
  if (result.benefitsWithLowCoverage.length) {
    result.benefitsWithLowCoverage.forEach((benefit) =>
      console.log(
        `- ${benefit.title}: ${formatPercent(benefit.coverageScore)}`,
      ),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Missing Data Hotspots:");
  if (result.missingDataByDistrict.length) {
    result.missingDataByDistrict.forEach((district) =>
      console.log(`- ${district.districtName}: ${district.missingDataCount}`),
    );
  } else {
    console.log("- none");
  }
  console.log("========================");
}
