import { useState } from "react";

const PRODUCTS = [
  { name: "טריפל", rate: 3.7, color: "#4F7FFA" },
  { name: "סינגל", rate: 4.6, color: "#34C38F" },
  { name: "טרייספוס", rate: 4.3, color: "#F4A942" },
];

const RECIPIENT = "moshe.heinic@icl-group.com";

const HEB_MONTHS = [
  "ינואר","פברואר","מרץ","אפריל","מאי","יוני",
  "יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"
];

function getNextMonth() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return `${HEB_MONTHS[next.getMonth()]} ${next.getFullYear()}`;
}

export default function OilCalculator() {
  const [quantities, setQuantities] = useState(
    Object.fromEntries(PRODUCTS.map((p) => [p.name, ""]))
  );
  const [status, setStatus] = useState(null);
  const [focused, setFocused] = useState(null);
  const nextMonth = getNextMonth();

  const exactTotal = PRODUCTS.reduce(
    (s, p) => s + (parseFloat(quantities[p.name]) || 0) * p.rate, 0
  );
  const roundedTotal = Math.round(exactTotal / 10) * 10;
  const anyFilled = PRODUCTS.some(
    (p) => quantities[p.name] !== "" && parseFloat(quantities[p.name]) > 0
  );

  async function sendEmail() {
    setStatus("loading");
    const subject = `צפי צריכת שמן במפעל הדשנים - ${nextMonth}`;
    const body = `שלום שגית\nצפי צריכת שמן בחודש ${nextMonth} -\n${roundedTotal} טון\nבברכה`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          mcp_servers: [{ type: "url", url: "https://mcp.zapier.com/api/v1/connect", name: "zapier-mcp" }],
          messages: [{ role: "user", content: `Send Gmail email:\nTo: ${RECIPIENT}\nSubject: ${subject}\nBody:\n${body}` }]
        })
      });
      const data = await res.json();
      setStatus(data.content?.length > 0 ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #f0f4ff 0%, #fafbff 60%, #f5f0ff 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', 'Arial Hebrew', Arial, sans-serif",
      padding: "24px", direction: "rtl"
    }}>
      <div style={{ width: "100%", maxWidth: 460 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 56, height: 56, borderRadius: 16,
            background: "linear-gradient(135deg, #4F7FFA, #7B5FFC)",
            marginBottom: 16, boxShadow: "0 8px 24px rgba(79,127,250,0.3)"
          }}>
            <span style={{ fontSize: 24 }}>🛢</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1a1d2e", margin: "0 0 6px" }}>
            צפי צריכת שמן
          </h1>
          <p style={{ fontSize: 14, color: "#8b92a5", margin: 0 }}>
            מפעל הדשנים · {nextMonth}
          </p>
        </div>

        {/* Products card */}
        <div style={{
          background: "#fff", borderRadius: 20,
          boxShadow: "0 2px 24px rgba(0,0,0,0.06)",
          padding: "24px", marginBottom: 16
        }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "#b0b7c3", letterSpacing: 1, textTransform: "uppercase", margin: "0 0 20px" }}>
            כמויות ייצור חודשיות
          </p>

          {PRODUCTS.map((p, i) => {
            const val = quantities[p.name];
            const hasVal = val !== "" && parseFloat(val) > 0;
            const subTotal = hasVal ? (parseFloat(val) * p.rate).toFixed(1) : null;
            const isFocused = focused === p.name;

            return (
              <div key={p.name} style={{
                marginBottom: i < PRODUCTS.length - 1 ? 16 : 0
              }}>
                <div style={{
                  display: "flex", alignItems: "center",
                  gap: 12, marginBottom: 8
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: p.color, flexShrink: 0
                  }} />
                  <span style={{ fontSize: 15, fontWeight: 600, color: "#1a1d2e", flex: 1 }}>
                    {p.name}
                  </span>
                  <span style={{ fontSize: 12, color: "#b0b7c3" }}>
                    {p.rate} ט׳/ט׳
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{
                    flex: 1, position: "relative",
                    border: `1.5px solid ${isFocused ? p.color : hasVal ? p.color + "55" : "#e8ecf4"}`,
                    borderRadius: 12, background: isFocused ? p.color + "08" : "#fafbff",
                    transition: "all 0.2s"
                  }}>
                    <input
                      type="number" min="0" step="0.01"
                      placeholder="כמות ייצור (טון)"
                      value={val}
                      onChange={e => setQuantities(prev => ({ ...prev, [p.name]: e.target.value }))}
                      onFocus={() => setFocused(p.name)}
                      onBlur={() => setFocused(null)}
                      style={{
                        width: "100%", border: "none", background: "transparent",
                        padding: "10px 14px", fontSize: 15, color: "#1a1d2e",
                        outline: "none", fontFamily: "inherit", direction: "ltr",
                        textAlign: "right", boxSizing: "border-box"
                      }}
                    />
                  </div>
                  <div style={{
                    minWidth: 90, padding: "10px 14px", borderRadius: 12,
                    background: hasVal ? p.color + "12" : "#f5f6fa",
                    fontSize: 14, fontWeight: 600,
                    color: hasVal ? p.color : "#c8cdd8",
                    textAlign: "center", transition: "all 0.2s"
                  }}>
                    {hasVal ? `${subTotal} ט׳` : "—"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total card */}
        <div style={{
          background: anyFilled
            ? "linear-gradient(135deg, #4F7FFA 0%, #7B5FFC 100%)"
            : "#fff",
          borderRadius: 20,
          boxShadow: anyFilled
            ? "0 8px 32px rgba(79,127,250,0.3)"
            : "0 2px 24px rgba(0,0,0,0.06)",
          padding: "20px 24px", marginBottom: 16,
          display: "flex", justifyContent: "space-between", alignItems: "center",
          transition: "all 0.3s"
        }}>
          <div>
            <p style={{
              fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase",
              color: anyFilled ? "rgba(255,255,255,0.7)" : "#b0b7c3",
              margin: "0 0 4px"
            }}>
              סה״כ להזמנה
            </p>
            <p style={{
              fontSize: 11, color: anyFilled ? "rgba(255,255,255,0.5)" : "#c8cdd8",
              margin: 0
            }}>
              מעוגל לעשרת הטונות הקרובה
            </p>
          </div>
          <div style={{ textAlign: "left" }}>
            <span style={{
              fontSize: 40, fontWeight: 700,
              color: anyFilled ? "#fff" : "#d0d5e8",
              lineHeight: 1
            }}>
              {anyFilled ? roundedTotal : "—"}
            </span>
            {anyFilled && (
              <span style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginRight: 4 }}>
                טון
              </span>
            )}
          </div>
        </div>

        {/* Email preview */}
        {anyFilled && (
          <div style={{
            background: "#fff", borderRadius: 16,
            border: "1.5px solid #e8ecf4",
            padding: "16px 20px", marginBottom: 16,
            fontSize: 13, lineHeight: 1.9
          }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: "#b0b7c3", letterSpacing: 1, textTransform: "uppercase", margin: "0 0 10px" }}>
              תצוגת מייל
            </p>
            <div style={{ fontSize: 12, color: "#8b92a5", marginBottom: 8 }}>
              <span style={{ color: "#b0b7c3" }}>אל: </span>
              {RECIPIENT}
            </div>
            <div style={{
              borderTop: "1px solid #f0f2f8", paddingTop: 10,
              color: "#4a5068", fontSize: 14, lineHeight: 2
            }}>
              <div>שלום שגית</div>
              <div>צפי צריכת שמן בחודש {nextMonth} —</div>
              <div style={{ fontWeight: 700, color: "#4F7FFA", fontSize: 18 }}>
                {roundedTotal} טון
              </div>
              <div>בברכה</div>
            </div>
          </div>
        )}

        {/* Send button */}
        <button
          onClick={sendEmail}
          disabled={!anyFilled || status === "loading" || status === "success"}
          style={{
            width: "100%", border: "none", borderRadius: 14,
            padding: "14px 0", fontSize: 15, fontWeight: 700,
            fontFamily: "inherit", cursor: !anyFilled || status === "loading" || status === "success" ? "not-allowed" : "pointer",
            background: status === "success"
              ? "linear-gradient(135deg, #34C38F, #20a67a)"
              : !anyFilled
              ? "#f0f2f8"
              : "linear-gradient(135deg, #4F7FFA, #7B5FFC)",
            color: !anyFilled ? "#c8cdd8" : "#fff",
            boxShadow: anyFilled && status !== "success" ? "0 6px 20px rgba(79,127,250,0.35)" : "none",
            transition: "all 0.25s", letterSpacing: 0.5
          }}
        >
          {status === "loading" ? "שולח..." : status === "success" ? "✓ נשלח בהצלחה" : "שלח לרכש"}
        </button>

        {status === "error" && (
          <p style={{ textAlign: "center", color: "#f4605a", fontSize: 13, marginTop: 12 }}>
            שגיאה בשליחה — נסה שנית
          </p>
        )}

        <p style={{ textAlign: "center", color: "#c8cdd8", fontSize: 11, marginTop: 16 }}>
          מוצרים ריקים יחושבו כ-0
        </p>
      </div>
    </div>
  );
}
