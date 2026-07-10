import { useMemo } from "react";
import PageLayout from "../components/layout/PageLayout";
import { mockBangkokDistricts } from "../utils/mockGisHeatmap/bangkokDistricts";
import { buildDistrictCoverage } from "../utils/mockGisHeatmap/districtCoverageEngine";

const pilotDistrictName = "ปทุมวัน";

const pilotCitizens = [
  {
    citizenId: "pathumwan-001",
    name: "ศิริพร",
    age: 68,
    nationality: "TH",
    disabilityStatus: false,
    houseRegistration: true,
    incomeLevel: "LOW",
    employmentStatus: "RETIRED",
    hasChildren: true,
    childCount: 2,
    district: pilotDistrictName,
  },
  {
    citizenId: "pathumwan-002",
    name: "มานะ",
    age: 72,
    nationality: "TH",
    disabilityStatus: true,
    houseRegistration: true,
    incomeLevel: "LOW",
    employmentStatus: "RETIRED",
    hasChildren: false,
    childCount: 0,
    district: pilotDistrictName,
  },
  {
    citizenId: "pathumwan-003",
    name: "อรทัย",
    age: null,
    nationality: "TH",
    disabilityStatus: false,
    houseRegistration: null,
    incomeLevel: "LOW",
    employmentStatus: "UNEMPLOYED",
    hasChildren: true,
    childCount: 1,
    district: pilotDistrictName,
  },
  {
    citizenId: "pathumwan-004",
    name: "วีระ",
    age: 44,
    nationality: "TH",
    disabilityStatus: false,
    houseRegistration: true,
    incomeLevel: "MEDIUM",
    employmentStatus: "EMPLOYED",
    hasChildren: true,
    childCount: 2,
    district: pilotDistrictName,
  },
];

const pilotBenefits = [
  {
    benefitId: "elderly-allowance",
    title: "เบี้ยยังชีพผู้สูงอายุ",
    category: "income-support",
    description: "สิทธิช่วยเหลือผู้สูงอายุในพื้นที่นำร่อง",
    sourceLaw: "พระราชบัญญัติผู้สูงอายุ",
    sourceArticles: ["มาตรา ๓", "มาตรา ๑๑"],
    linkedApprovedRuleIds: ["approved-elderly-allowance-rule"],
    agency: "สำนักงานเขตปทุมวัน",
    status: "READY_FOR_MATCHING",
    evidence: ["ผู้สูงอายุมีสิทธิได้รับการช่วยเหลือจากรัฐ"],
  },
  {
    benefitId: "disability-allowance",
    title: "เบี้ยความพิการ",
    category: "disability-support",
    description: "สิทธิช่วยเหลือคนพิการในพื้นที่นำร่อง",
    sourceLaw: "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ",
    sourceArticles: ["มาตรา ๒๐"],
    linkedApprovedRuleIds: ["approved-disability-allowance-rule"],
    agency: "สำนักงานเขตปทุมวัน",
    status: "READY_FOR_MATCHING",
    evidence: ["คนพิการมีสิทธิได้รับสวัสดิการตามหลักเกณฑ์"],
  },
  {
    benefitId: "child-support-grant",
    title: "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
    category: "child-and-family",
    description: "สิทธิครอบครัวที่มีเด็กในพื้นที่นำร่อง",
    sourceLaw: "ระเบียบเงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
    sourceArticles: ["ข้อ ๖"],
    linkedApprovedRuleIds: ["approved-child-support-rule"],
    agency: "สำนักงานเขตปทุมวัน",
    status: "READY_FOR_MATCHING",
    evidence: ["ครอบครัวที่มีเด็กและเข้าเกณฑ์รายได้มีสิทธิได้รับเงินอุดหนุน"],
  },
];

const pilotMatchingResults = [
  {
    benefitId: "elderly-allowance",
    citizenId: "pathumwan-001",
    status: "ELIGIBLE",
    matchedConditions: [],
    failedConditions: [],
    reviewReasons: [],
    evidence: ["มาตรา ๓: อายุเกินหกสิบปีและมีสัญชาติไทย"],
  },
  {
    benefitId: "elderly-allowance",
    citizenId: "pathumwan-002",
    status: "ELIGIBLE",
    matchedConditions: [],
    failedConditions: [],
    reviewReasons: [],
    evidence: ["มาตรา ๓: อายุเกินหกสิบปีและมีสัญชาติไทย"],
  },
  {
    benefitId: "disability-allowance",
    citizenId: "pathumwan-002",
    status: "ELIGIBLE",
    matchedConditions: [],
    failedConditions: [],
    reviewReasons: [],
    evidence: ["มาตรา ๒๐: คนพิการมีสิทธิได้รับสวัสดิการ"],
  },
  {
    benefitId: "child-support-grant",
    citizenId: "pathumwan-003",
    status: "MISSING_PROFILE_DATA",
    matchedConditions: [],
    failedConditions: [],
    reviewReasons: ["Missing profile data: age", "Missing profile data: houseRegistration"],
    evidence: ["ข้อ ๖: ต้องตรวจสอบข้อมูลครอบครัวและทะเบียนบ้าน"],
  },
  {
    benefitId: "elderly-allowance",
    citizenId: "pathumwan-004",
    status: "NOT_ELIGIBLE",
    matchedConditions: [],
    failedConditions: [],
    reviewReasons: [],
    evidence: ["มาตรา ๓: อายุเกินหกสิบปีและมีสัญชาติไทย"],
  },
];

const riskStyles = {
  LOW: "border-emerald-200 bg-emerald-50 text-emerald-800",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-800",
  HIGH: "border-rose-200 bg-rose-50 text-rose-800",
};

const formatPercent = (value) => `${Math.round(value * 100)}%`;

function PilotDistrictHeatmapDemo() {
  const {
    coverage,
    topBenefits,
    missingReasons,
    notifiedCitizens,
    unclaimedCitizens,
  } = useMemo(() => {
    const pilotDistricts = mockBangkokDistricts.filter(
      (district) => district.districtName === pilotDistrictName,
    );
    const result = buildDistrictCoverage({
      districts: pilotDistricts,
      citizens: pilotCitizens,
      benefits: pilotBenefits,
      matchingResults: pilotMatchingResults,
    });
    const pilotCoverage = result.districtCoverageList[0];
    const eligibleCitizenIds = [
      ...new Set(
        pilotMatchingResults
          .filter((match) => match.status === "ELIGIBLE")
          .map((match) => match.citizenId),
      ),
    ];
    const benefitCounts = pilotMatchingResults
      .filter((match) => match.status === "ELIGIBLE")
      .reduce((counts, match) => {
        counts[match.benefitId] = (counts[match.benefitId] || 0) + 1;
        return counts;
      }, {});
    const missing = [
      ...new Set(
        pilotMatchingResults
          .filter((match) => match.status === "MISSING_PROFILE_DATA")
          .flatMap((match) => match.reviewReasons),
      ),
    ];

    return {
      coverage: pilotCoverage,
      topBenefits: Object.entries(benefitCounts).map(([benefitId, count]) => ({
        benefitId,
        count,
        title:
          pilotBenefits.find((benefit) => benefit.benefitId === benefitId)
            ?.title || benefitId,
      })),
      missingReasons: missing,
      notifiedCitizens: Math.max(eligibleCitizenIds.length - 1, 0),
      unclaimedCitizens:
        eligibleCitizenIds.length - Math.max(eligibleCitizenIds.length - 1, 0),
    };
  }, []);

  return (
    <PageLayout>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eef9ff_48%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_18%,rgba(34,211,238,0.18),transparent_34%),radial-gradient(circle_at_14%_78%,rgba(59,130,246,0.12),transparent_32%)]" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-12">
        <header className="max-w-4xl">
          <p className="text-badge font-semibold uppercase text-cyan-700">
            Step 3
          </p>
          <h1 className="mt-4 font-thai text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            3. จับคู่ + แผนที่
          </h1>
          <p className="mt-5 max-w-3xl font-thai text-body-copy text-slate-600">
            พื้นที่นำร่อง: เขตปทุมวัน แสดงภาพรวมการจับคู่สิทธิ์กับประชาชนจำลอง
            และพื้นที่ที่ยังต้องติดตามข้อมูลเพิ่มเติม
          </p>
        </header>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-cyan-700">District</p>
                <h2 className="mt-2 font-thai text-3xl font-bold text-slate-950">
                  เขตปทุมวัน
                </h2>
              </div>
              <span
                className={`w-fit rounded-full border px-4 py-2 text-sm font-bold ${riskStyles[coverage.riskLevel]}`}
              >
                Risk Level: {coverage.riskLevel}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-cyan-50 bg-cyan-50/70 p-5">
                <p className="text-3xl font-bold text-slate-950">
                  {formatPercent(coverage.coverageScore)}
                </p>
                <p className="mt-2 font-thai text-sm text-slate-600">
                  Coverage Score
                </p>
              </div>
              <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-5">
                <p className="text-3xl font-bold text-emerald-800">
                  {coverage.eligibleCitizenCountMock}
                </p>
                <p className="mt-2 font-thai text-sm text-emerald-700">
                  Eligible Citizens
                </p>
              </div>
              <div className="rounded-3xl border border-blue-100 bg-blue-50 p-5">
                <p className="text-3xl font-bold text-blue-800">
                  {notifiedCitizens}
                </p>
                <p className="mt-2 font-thai text-sm text-blue-700">
                  Notified Citizens
                </p>
              </div>
              <div className="rounded-3xl border border-amber-100 bg-amber-50 p-5">
                <p className="text-3xl font-bold text-amber-800">
                  {unclaimedCitizens}
                </p>
                <p className="mt-2 font-thai text-sm text-amber-700">
                  Unclaimed Citizens
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[2rem] border border-cyan-100 bg-white/80 p-5">
              <p className="text-sm font-semibold text-cyan-700">
                Simple Heat Card
              </p>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {Array.from({ length: 25 }).map((_, index) => {
                  const isHot = [7, 8, 12, 13, 17].includes(index);
                  const isMedium = [3, 6, 11, 18, 22].includes(index);

                  return (
                    <div
                      className={`aspect-square rounded-xl border ${
                        isHot
                          ? "border-rose-200 bg-rose-300"
                          : isMedium
                            ? "border-amber-200 bg-amber-200"
                            : "border-cyan-100 bg-cyan-100"
                      }`}
                      key={index}
                    />
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                <span className="rounded-full bg-cyan-100 px-3 py-1">Good</span>
                <span className="rounded-full bg-amber-100 px-3 py-1">
                  Watch
                </span>
                <span className="rounded-full bg-rose-100 px-3 py-1">
                  Underserved
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <section className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
              <p className="text-sm font-semibold text-cyan-700">
                Top Matched Benefits
              </p>
              <div className="mt-4 grid gap-3">
                {topBenefits.map((benefit) => (
                  <div
                    className="rounded-2xl border border-cyan-50 bg-cyan-50/70 px-4 py-3"
                    key={benefit.benefitId}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-thai text-base font-bold text-slate-950">
                        {benefit.title}
                      </p>
                      <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-cyan-800">
                        {benefit.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
              <p className="text-sm font-semibold text-cyan-700">
                Missing Data Reasons
              </p>
              <div className="mt-4 grid gap-3">
                {missingReasons.length ? (
                  missingReasons.map((reason) => (
                    <p
                      className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"
                      key={reason}
                    >
                      {reason}
                    </p>
                  ))
                ) : (
                  <p className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                    No missing data in this pilot district
                  </p>
                )}
              </div>
            </section>

            <button
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-slate-950 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02]"
              type="button"
            >
              ไปขั้นตอนถัดไป: แจ้ง + กดรับ
            </button>
          </div>
        </section>
      </main>
    </PageLayout>
  );
}

export default PilotDistrictHeatmapDemo;
