import { useMemo, useState } from "react";
import PageLayout from "../components/layout/PageLayout";
import {
  getReviewCases,
  updateReviewCaseStatus,
} from "../utils/reviewStorage";

const CHECKLIST = [
  "ข้อมูลประชาชนตรงกับเงื่อนไข",
  "เหตุผลการจับคู่ครบถ้วน",
  "พร้อมอนุมัติโดยเจ้าหน้าที่",
];

const statusLabel = {
  pending_review: "รอตรวจสอบ",
  approved: "อนุมัติแล้ว",
  needs_more_review: "ส่งกลับตรวจสอบเพิ่ม",
};

function OfficerReviewPage() {
  const [reviewCases, setReviewCases] = useState(() => getReviewCases());
  const pendingCases = useMemo(
    () => reviewCases.filter((reviewCase) => reviewCase.status === "pending_review"),
    [reviewCases],
  );
  const [selectedCaseId, setSelectedCaseId] = useState(pendingCases[0]?.id || "");
  const [checklist, setChecklist] = useState(
    Object.fromEntries(CHECKLIST.map((item) => [item, true])),
  );
  const [successMessage, setSuccessMessage] = useState("");

  const selectedCase =
    reviewCases.find((reviewCase) => reviewCase.id === selectedCaseId) ||
    pendingCases[0];
  const canApprove = selectedCase && Object.values(checklist).every(Boolean);

  const handleStatusChange = (status) => {
    if (!selectedCase) {
      return;
    }

    updateReviewCaseStatus(selectedCase.id, status);
    const nextCases = getReviewCases();
    setReviewCases(nextCases);
    setSelectedCaseId(selectedCase.id);
    setSuccessMessage(
      status === "approved"
        ? "อนุมัติสำเร็จ พร้อมส่งต่อขั้นตอนการส่งมอบสิทธิ์"
        : "ส่งกลับเพื่อตรวจสอบเพิ่มแล้ว",
    );
  };

  return (
    <PageLayout>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eef9ff_48%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.20),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(59,130,246,0.13),transparent_30%)]" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-12">
        <header className="max-w-4xl">
          <p className="text-badge font-semibold uppercase text-cyan-700">
            Officer Review
          </p>
          <h1 className="mt-4 font-thai text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            เจ้าหน้าที่ตรวจสอบรายชื่อก่อนอนุมัติสิทธิ์
          </h1>
          <p className="mt-5 font-thai text-body-copy text-slate-600">
            AI ช่วยค้นหาและจัดลำดับผู้เข้าเกณฑ์ แต่การอนุมัติยังต้องเป็นการตัดสินใจของเจ้าหน้าที่ทุกครั้ง
          </p>
        </header>

        {!reviewCases.length ? (
          <section className="mt-10 rounded-[2rem] border border-white/80 bg-white/65 p-8 text-center shadow-glass backdrop-blur-2xl">
            <p className="font-thai text-xl font-bold text-slate-950">
              ยังไม่มีรายชื่อผู้เข้าเกณฑ์ กรุณารัน Population Matching ก่อน
            </p>
          </section>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-[2rem] border border-white/80 bg-white/65 p-6 shadow-glass backdrop-blur-2xl">
              <p className="text-sm font-semibold text-cyan-700">
                Pending Review Cases
              </p>
              <h2 className="mt-2 font-thai text-2xl font-bold text-slate-950">
                รายชื่อที่รอเจ้าหน้าที่ตรวจสอบ
              </h2>

              <div className="mt-5 grid gap-3">
                {reviewCases.map((reviewCase) => (
                  <button
                    className={`rounded-2xl border px-4 py-4 text-left transition duration-300 hover:scale-[1.01] ${
                      reviewCase.id === selectedCase?.id
                        ? "border-cyan-200 bg-cyan-50/80 shadow-soft"
                        : "border-white/80 bg-white/70"
                    }`}
                    key={reviewCase.id}
                    onClick={() => {
                      setSelectedCaseId(reviewCase.id);
                      setSuccessMessage("");
                    }}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-thai text-base font-bold text-slate-950">
                          {reviewCase.citizen.name}
                        </p>
                        <p className="mt-1 font-thai text-sm text-slate-600">
                          {reviewCase.citizen.district} · {reviewCase.rule.title}
                        </p>
                      </div>
                      <span className="rounded-full bg-cyan-100 px-3 py-1 font-thai text-xs font-semibold text-cyan-700">
                        {statusLabel[reviewCase.status]}
                      </span>
                    </div>
                    <p className="mt-3 font-thai text-sm font-semibold text-emerald-700">
                      Eligibility Score {reviewCase.eligibilityScore}%
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {selectedCase ? (
              <section className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-cyan-700">
                      Human-in-the-loop Review
                    </p>
                    <h2 className="mt-2 font-thai text-2xl font-bold text-slate-950">
                      {selectedCase.citizen.name}
                    </h2>
                    <p className="mt-2 font-thai text-sm text-slate-600">
                      สถานะ: {statusLabel[selectedCase.status]}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-4 py-2 font-thai text-sm font-semibold text-emerald-700">
                    {selectedCase.eligibilityScore}% match
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-cyan-50 bg-white/70 p-4">
                    <p className="font-thai text-base font-bold text-slate-950">
                      ข้อมูลประชาชน
                    </p>
                    <div className="mt-3 grid gap-2 font-thai text-sm text-slate-600">
                      <p>เขต: {selectedCase.citizen.district}</p>
                      <p>จังหวัด: {selectedCase.citizen.province}</p>
                      <p>อายุ: {selectedCase.citizen.age} ปี</p>
                      <p>รายได้: {selectedCase.citizen.income} บาท</p>
                      <p>สถานะงาน: {selectedCase.citizen.employment_status}</p>
                      <p>จำนวนบุตร: {selectedCase.citizen.child_count}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-cyan-50 bg-white/70 p-4">
                    <p className="font-thai text-base font-bold text-slate-950">
                      Rule ที่จับคู่
                    </p>
                    <p className="mt-3 font-thai text-sm font-semibold text-slate-800">
                      {selectedCase.rule.title}
                    </p>
                    <p className="mt-2 font-thai text-sm leading-6 text-slate-600">
                      {selectedCase.rule.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                  <p className="font-thai text-base font-bold text-emerald-800">
                    เหตุผลที่เข้าเกณฑ์
                  </p>
                  <div className="mt-3 grid gap-2">
                    {selectedCase.matchedReasons.map((reason) => (
                      <p
                        className="rounded-2xl bg-white/75 px-4 py-2 font-thai text-sm font-semibold text-emerald-800"
                        key={reason}
                      >
                        ✓ {reason}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-950 p-4">
                  <p className="text-sm font-semibold text-cyan-100">JSON Logic</p>
                  <pre className="mt-3 max-h-56 overflow-auto text-xs leading-6 text-cyan-50">
                    {JSON.stringify(selectedCase.rule.json_logic, null, 2)}
                  </pre>
                </div>

                <div className="mt-5 rounded-2xl border border-cyan-50 bg-white/70 p-4">
                  <p className="font-thai text-base font-bold text-slate-950">
                    Officer Checklist
                  </p>
                  <div className="mt-3 grid gap-3">
                    {CHECKLIST.map((item) => (
                      <label
                        className="flex items-center gap-3 font-thai text-sm font-semibold text-slate-700"
                        key={item}
                      >
                        <input
                          checked={checklist[item]}
                          className="h-4 w-4 accent-cyan-600"
                          onChange={(event) =>
                            setChecklist((current) => ({
                              ...current,
                              [item]: event.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        {item}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <button
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-cyan-600 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02] hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!canApprove || selectedCase.status === "approved"}
                    onClick={() => handleStatusChange("approved")}
                    type="button"
                  >
                    อนุมัติ
                  </button>
                  <button
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-cyan-100 bg-white/80 px-6 font-thai text-button text-slate-700 shadow-soft transition duration-300 hover:scale-[1.02]"
                    onClick={() => handleStatusChange("needs_more_review")}
                    type="button"
                  >
                    ส่งกลับเพื่อตรวจสอบเพิ่ม
                  </button>
                </div>

                {successMessage ? (
                  <p className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 font-thai text-sm font-semibold text-emerald-800">
                    {successMessage}
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>
        )}
      </main>
    </PageLayout>
  );
}

export default OfficerReviewPage;
