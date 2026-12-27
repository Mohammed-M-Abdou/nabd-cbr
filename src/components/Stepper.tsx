export function Stepper({ activeStep }: { activeStep: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: "اختيار الدورة" },
    { num: 2, label: "إنشاء الحساب" },
    { num: 3, label: "الدفع والتأكيد" },
  ];

  return (
    <div className="stepper" aria-label="خطوات التسجيل في الدورة">
      {steps.map((s, idx) => {
        const done = s.num < activeStep;
        const active = s.num === activeStep;
        return (
          <div
            key={s.num}
            style={{
              display: "contents",
            }}
          >
            <div className={`step-item ${done ? "done" : ""} ${active ? "active" : ""}`}>
              <span className="step-circle tabular-nums">
                {done ? "✓" : s.num}
              </span>
              <span className="step-label">{s.label}</span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`step-line ${done ? "done" : ""}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
