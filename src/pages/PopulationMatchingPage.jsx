import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import { getPopulationDataset } from "../services/bdiDataService";
import { matchCitizens } from "../utils/eligibilityMatcher";
import { createReviewCases, saveReviewCases } from "../utils/reviewStorage";
import { getSavedRules } from "../utils/ruleStorage";

const formatValue = (value) => {
  if (typeof value === "boolean") {
    return value ? "ใช่" : "ไม่ใช่";
  }

  return value;
};

function PopulationMatchingPage() {
  const navigate = useNavigate();
  const activeRules = useMemo(
    () => getSavedRules().filter((rule) => rule.status === "active"),
    [],
  );
  const [selectedRuleId, setSelectedRuleId] = useState(activeRules[0]?.id || "");
  const [matches, setMatches] = useState(null);
  const [isForwarded, setIsForwarded] = useState(false);
  const populationDataset = useMemo(() => getPopulationDataset(), []);

  const selectedRule = activeRules.find((rule) => rule.id === selectedRuleId);

  const handleRunMatching = () => {
    if (!selectedRule) {
      return;
    }

    setMatches(matchCitizens(populationDataset, selectedRule));
    setIsForwarded(false);
  };

  const handleForwardToReview = () => {
    if (!selectedRule || !matches?.length) {
      return;
    }

    saveReviewCases(createReviewCases(matches, selectedRule));
    setIsForwarded(true);
    navigate("/officer-review");
  };

  return (
    <PageLayout>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eef9ff_48%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.20),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(59,130,246,0.13),transparent_30%)]" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-12">
        <header className="max-w-4xl">
          <p className="text-badge font-semibold uppercase text-cyan-700">
            Population Matching
          </p>
          <h1 className="mt-4 font-thai text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            จับคู่เงื่อนไขสวัสดิการกับข้อมูลประชาชนอัตโนมัติ
          </h1>
          <p className="mt-5 font-thai text-body-copy text-slate-600">
            ระบบนำ Rule ที่เจ้าหน้าที่อนุมัติแล้วมาจับคู่กับข้อมูลประชากรจำลองรูปแบบ BDI
            เพื่อค้นหาประชาชนที่เข้าเกณฑ์โดยไม่ต้องรอให้ประชาชนยื่นคำขอ
          </p>
        </header>

        {!activeRules.length ? (
          <section className="mt-10 rounded-[2rem] border border-white/80 bg-white/65 p-8 text-center shadow-glass backdrop-blur-2xl">
            <p className="font-thai text-xl font-bold text-slate-950">
              ยังไม่มีเงื่อนไขที่บันทึกไว้ กรุณาสร้าง Rule จากหน้า Legal Parser ก่อน
            </p>
          </section>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-[2rem] border border-white/80 bg-white/65 p-6 shadow-glass backdrop-blur-2xl">
              <p className="text-sm font-semibold text-cyan-700">Saved Rules</p>
              <h2 className="mt-2 font-thai text-2xl font-bold text-slate-950">
                เลือก Rule ที่ต้องการจับคู่
              </h2>

              <div className="mt-5 grid gap-3">
                {activeRules.map((rule) => (
                  <button
                    className={`rounded-2xl border px-4 py-4 text-left transition duration-300 hover:scale-[1.01] ${
                      rule.id === selectedRuleId
                        ? "border-cyan-200 bg-cyan-50/80 shadow-soft"
                        : "border-white/80 bg-white/70"
                    }`}
                    key={rule.id}
                    onClick={() => {
                      setSelectedRuleId(rule.id);
                      setMatches(null);
                      setIsForwarded(false);
                    }}
                    type="button"
                  >
                    <p className="font-thai text-base font-bold text-slate-950">
                      {rule.title}
                    </p>
                    <p className="mt-2 line-clamp-2 font-thai text-sm leading-6 text-slate-600">
                      {rule.summary}
                    </p>
                  </button>
                ))}
              </div>

              {selectedRule ? (
                <div className="mt-6 rounded-3xl border border-cyan-100 bg-white/75 p-5">
                  <p className="text-sm font-semibold text-cyan-700">
                    JSON Logic Preview
                  </p>
                  <pre className="mt-4 max-h-64 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-cyan-50">
                    {JSON.stringify(selectedRule.json_logic, null, 2)}
                  </pre>
                </div>
              ) : null}
            </section>

            <div className="flex flex-col gap-6">
              <section className="rounded-[2rem] border border-white/80 bg-white/65 p-6 shadow-glass backdrop-blur-2xl">
                <p className="text-sm font-semibold text-cyan-700">
                  จำลองข้อมูลประชากรรูปแบบ BDI
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-cyan-50 bg-white/70 p-4">
                    <p className="text-3xl font-bold text-slate-950">
                      {populationDataset.length}
                    </p>
                    <p className="mt-1 font-thai text-sm text-slate-600">
                      ประชาชนในชุดข้อมูล
                    </p>
                  </div>
                  <div className="rounded-2xl border border-cyan-50 bg-white/70 p-4">
                    <p className="text-3xl font-bold text-slate-950">
                      {new Set(populationDataset.map((citizen) => citizen.district)).size}
                    </p>
                    <p className="mt-1 font-thai text-sm text-slate-600">
                      เขตที่ครอบคลุม
                    </p>
                  </div>
                  <div className="rounded-2xl border border-cyan-50 bg-white/70 p-4">
                    <p className="text-3xl font-bold text-slate-950">
                      {activeRules.length}
                    </p>
                    <p className="mt-1 font-thai text-sm text-slate-600">
                      Rule ที่ใช้งานได้
                    </p>
                  </div>
                </div>

                <button
                  className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-cyan-600 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02] hover:bg-cyan-700"
                  onClick={handleRunMatching}
                  type="button"
                >
                  เริ่มจับคู่ข้อมูลประชาชน
                </button>
              </section>

              {matches ? (
                <section className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
                  <p className="text-sm font-semibold text-cyan-700">
                    Matching Results
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
                      <p className="text-4xl font-bold text-slate-950">
                        {populationDataset.length}
                      </p>
                      <p className="mt-1 font-thai text-sm text-slate-600">
                        ตรวจสอบแล้ว
                      </p>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                      <p className="text-4xl font-bold text-emerald-800">
                        {matches.length}
                      </p>
                      <p className="mt-1 font-thai text-sm text-emerald-700">
                        พบผู้เข้าเกณฑ์
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3">
                    {matches.map((citizen) => (
                      <article
                        className="rounded-2xl border border-white/80 bg-white/80 p-4"
                        key={citizen.id}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-thai text-base font-bold text-slate-950">
                              {citizen.name}
                            </p>
                            <p className="mt-1 font-thai text-sm text-slate-600">
                              {citizen.id} · อายุ {citizen.age} ปี · {citizen.district}
                            </p>
                          </div>
                          <p className="rounded-full bg-emerald-100 px-3 py-1 font-thai text-xs font-semibold text-emerald-700">
                            เข้าเกณฑ์
                          </p>
                        </div>
                        <div className="mt-4 grid gap-2 font-thai text-sm text-slate-600 sm:grid-cols-2">
                          <p>จังหวัด: {citizen.province}</p>
                          <p>รายได้: {formatValue(citizen.income)} บาท</p>
                          <p>สถานะงาน: {citizen.employment_status}</p>
                          <p>ความพิการ: {formatValue(citizen.disability_status)}</p>
                        </div>
                        <div className="mt-4 grid gap-2">
                          {citizen.matchedReasons.map((reason) => (
                            <p
                              className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-2 font-thai text-sm font-semibold text-emerald-800"
                              key={reason}
                            >
                              ✓ {reason}
                            </p>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>

                  <button
                    className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-slate-950 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!matches.length}
                    onClick={handleForwardToReview}
                    type="button"
                  >
                    ส่งต่อให้เจ้าหน้าที่ตรวจสอบ
                  </button>

                  {isForwarded ? (
                    <p className="mt-4 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3 font-thai text-sm font-semibold text-cyan-800">
                      เตรียมส่งต่อรายการให้เจ้าหน้าที่ตรวจสอบในขั้นตอนถัดไป
                    </p>
                  ) : null}
                </section>
              ) : null}
            </div>
          </div>
        )}
      </main>
    </PageLayout>
  );
}

export default PopulationMatchingPage;
