import { NavArrowDown, Search, Xmark, WarningCircle } from "iconoir-react";
import { Stage } from "../../stageshow/kit/stage";

/* §04 as a scripted stageshow scene: the shipped "Add Family Member" modal
   (Figma: Member Detail (Individual) → Add Family Member, 1952:2387 / 2484 /
   2528 and the Link Existing frames). The relation field decides what the
   modal can do: Child opens a create-only form with the bylaws note, Spouse
   opens contact fields and makes "Link Existing Member" usable. Inline styles
   throughout: the kit's unlayered guards reset Tailwind utilities in a stage. */

const INK = "#1C1B19";
const MUTED = "#827D78";
const FAINT = "#B6B1AB";
const LINE = "#E6E4DF";
const CRIMSON = "#B3282D";
const EASE = "cubic-bezier(0.45,0,0.1,1)";
const QUERY = "Fatima";

const RESULTS = [
  ["FH", "Fatima Hassan", "ICOI-10032", "#9B6BB3"],
  ["FA", "Fatima Al-Rashid", "ICOI-10040", "#7F8794"],
  ["FR", "Fatima Rahman", "ICOI-10057", "#7F8794"],
];

const initial = { menu: false, rel: null, tab: "new", query: "", results: false, picked: false, gone: false };
const POSTER = { ...initial, rel: "spouse", tab: "link", query: QUERY, results: true, picked: true };

const REST = { wide: { x: 586, y: 330 }, compact: { x: 318, y: 380 } };

async function pick(a, option, rel) {
  await a.move({ at: "rel", x: 0.8, y: 0.55 });
  await a.wait(150);
  await a.click();
  await a.set({ menu: true });
  await a.wait(450);
  await a.move({ at: option, x: 0.7, y: 0.55 });
  await a.wait(200);
  await a.click();
  await a.set({ rel });
  await a.set({ menu: false });
}

async function script(a) {
  await a.wait(900);

  // a child: nothing to link, so the form can only create
  await pick(a, "opt-child", "child");
  a.move(REST[a.layout]);
  await a.wait(2400);

  // a spouse holds their own membership: contact fields, and linking unlocks
  await pick(a, "opt-spouse", "spouse");
  await a.wait(1100);
  await a.move({ at: "tab-link", x: 0.9, y: 0.75 });
  await a.wait(150);
  await a.click();
  await a.set({ tab: "link" });
  await a.wait(500);
  await a.click({ at: "search", x: 0.8, y: 0.55 });
  await a.type("query", QUERY, { interval: 90 });
  await a.set({ results: true });
  await a.wait(700);
  await a.move({ at: "r0", x: 0.82, y: 0.55 });
  await a.wait(150);
  await a.click();
  await a.set({ picked: true });
  await a.wait(2400);

  // cancel closes the modal; the next loop opens a fresh one
  await a.move({ at: "cancel", x: 0.8, y: 0.75 });
  await a.wait(150);
  await a.click();
  await a.set({ gone: true });
  await a.wait(320);
  a.snap({ ...initial, gone: true });
  await a.wait(60);
  await a.set({ gone: false });
  await a.move(REST[a.layout]);
}

/* a height that opens and closes, so what follows moves with it */
const Fold = ({ open, children }) => (
  <div style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0, // content fades after the edge has opened, and before it closes
      transition: open ? `grid-template-rows 380ms ${EASE}, opacity 200ms 240ms` : `grid-template-rows 340ms ${EASE} 100ms, opacity 140ms` }}>
    <div style={{ overflow: "hidden", minHeight: 0 }}>{children}</div>
  </div>
);

const Label = ({ children, req }) => (
  <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", lineHeight: "14px", color: "#4A4640", marginBottom: 6 }}>
    {children}
    {req && <span style={{ color: CRIMSON }}> *</span>}
  </div>
);

const BOX = { boxSizing: "border-box", height: 38, display: "flex", alignItems: "center", padding: "0 12px", border: `1px solid ${LINE}`, borderRadius: 6, background: "#fff", fontSize: 13, lineHeight: "18px" };

const Input = ({ label, req, placeholder, small }) => (
  <div style={{ flex: "1 1 0", minWidth: 0 }}>
    <Label req={req}>{label}</Label>
    <div style={{ ...BOX, color: FAINT, whiteSpace: "nowrap", ...(small && { fontSize: 12, padding: "0 10px" }) }}>{placeholder}</div>
  </div>
);

const Disc = ({ children, bg, size = 30 }) => (
  <span style={{ flex: "none", width: size, height: size, borderRadius: "50%", background: bg, color: "#fff", fontSize: 11, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {children}
  </span>
);

const Person = ({ initials, name, id, bg }) => (
  <>
    <Disc bg={bg}>{initials}</Disc>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 13, fontWeight: 500, lineHeight: "17px", color: INK }}>{name}</div>
      <div style={{ fontSize: 10, lineHeight: "14px", color: MUTED, marginTop: 2 }}>{id} · Individual · Active</div>
    </div>
  </>
);

function Modal({ s, layout }) {
  const compact = layout === "compact";
  const pad = compact ? 14 : 24;
  const gut = compact ? 16 : 28;
  const relText = s.rel === "child" ? "Child (Under 18)" : s.rel === "spouse" ? "Spouse" : "Select Relation";
  const tab = (on) => ({ position: "relative", padding: "0 12px 9px", fontSize: 13, fontWeight: 500, lineHeight: "18px", color: on ? CRIMSON : FAINT, transition: "color 150ms, opacity 200ms" });
  const underline = (on) => ({ position: "absolute", left: 0, right: 0, bottom: -1, height: 2, background: CRIMSON, opacity: on ? 1 : 0, transition: "opacity 150ms" });

  return (
    // centered like the real dialog, so it grows from its middle over the dimmed app
    <div style={{ position: "absolute", inset: gut, display: "flex", alignItems: "center" }}>
    <div
      style={{
        position: "relative",
        width: "100%",
        background: "#fff",
        borderRadius: 12,
        boxShadow: "0 24px 48px -12px rgba(17,17,16,0.35), 0 0 0 1px rgba(17,17,16,0.06)",
        fontFamily: "Poppins, sans-serif",
        color: INK,
        opacity: s.gone ? 0 : 1,
        transform: s.gone ? "translateY(8px) scale(0.985)" : "none",
        transition: `opacity 260ms ease, transform 320ms ${EASE}`,
      }}
    >
      <div style={{ padding: `${pad}px ${pad}px 20px` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, lineHeight: "23px" }}>Add Family Member</div>
            <div style={{ fontSize: 12.5, lineHeight: "17px", color: MUTED, marginTop: 4 }}>Link a family member to this membership</div>
          </div>
          <span style={{ flex: "none", width: 24, height: 24, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
            <Xmark width={14} height={14} strokeWidth={2} color={MUTED} />
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, padding: "10px 12px", border: `1px solid ${LINE}`, borderRadius: 8, background: "#F9F9F8" }}>
          <Person initials="AH" name="Ahmad Hassan" id="ICOI-10032" bg="#8E1B1F" />
        </div>

        <div style={{ display: "flex", marginTop: 14, borderBottom: `1px solid ${LINE}` }}>
          <div style={tab(s.tab === "new")}>
            Create New
            <span style={underline(s.tab === "new")} />
          </div>
          {/* a child holds no membership, so there is nothing to link */}
          <div data-target="tab-link" style={{ ...tab(s.tab === "link"), opacity: s.rel === "child" ? 0.4 : 1 }}>
            Link Existing{compact ? "" : " Member"}
            <span style={underline(s.tab === "link")} />
          </div>
        </div>

        {/* ---- Create New ---- */}
        <Fold open={s.tab === "new"}>
          <div style={{ paddingTop: 16, position: "relative" }}>
            <Label req>RELATION</Label>
            <div data-target="rel" data-open={s.menu || undefined} style={{ ...BOX, justifyContent: "space-between", borderColor: s.menu ? "#C9C5BE" : LINE, transition: "border-color 150ms" }}>
              <span key={relText} className="fmd-in" style={{ color: s.rel ? INK : INK }}>{relText}</span>
              <NavArrowDown width={16} height={16} strokeWidth={2} color={INK} />
            </div>
            {/* the menu sits where the product puts it: under its field, over the form */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 16 + 20 + 38 + 4,
                zIndex: 2,
                padding: 4,
                background: "#fff",
                border: `1px solid ${LINE}`,
                borderRadius: 8,
                boxShadow: "0 12px 28px -8px rgba(17,17,16,0.22)",
                opacity: s.menu ? 1 : 0,
                transform: s.menu ? "none" : "scale(0.98) translateY(-4px)",
                transformOrigin: "top center",
                transition: "opacity 150ms ease, transform 180ms ease",
                pointerEvents: "none",
              }}
            >
              {[
                ["opt-spouse", "Spouse", "spouse"],
                ["opt-child", "Child (Under 18)", "child"],
              ].map(([t, label, v]) => (
                <div key={t} data-target={t} className="fmd-opt" style={{ padding: "0 10px", height: 32, display: "flex", alignItems: "center", borderRadius: 5, fontSize: 13, lineHeight: "18px", color: INK, fontWeight: s.rel === v ? 500 : 400 }}>
                  {label}
                </div>
              ))}
            </div>
          </div>

          <Fold open={!!s.rel}>
            <div style={{ display: "flex", gap: 12, paddingTop: 14 }}>
              <Input label="FIRST NAME" req placeholder="First name" />
              <Input label="LAST NAME" req placeholder="Last name" />
            </div>
          </Fold>
          <Fold open={s.rel === "spouse"}>
            <div style={{ display: "flex", gap: 12, paddingTop: 14 }}>
              <Input label="EMAIL ADDRESS" req placeholder="name@email.com" small={compact} />
              <Input label="PHONE NUMBER" req placeholder="(123) 456-7890" small={compact} />
            </div>
          </Fold>
          <Fold open={s.rel === "child"}>
            <div style={{ display: "flex", gap: 12, paddingTop: 14 }}>
              <Input label="DATE OF BIRTH" placeholder="mm/dd/yyyy" />
              <div style={{ flex: "1 1 0" }} />
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14, padding: "10px 12px", border: "1px solid #EFDCA6", borderRadius: 8, background: "#FDF7E4" }}>
              <WarningCircle width={14} height={14} strokeWidth={2} color="#B7791F" style={{ flex: "none", marginTop: 1 }} />
              <div style={{ fontSize: 11.5, lineHeight: "16px", color: "#4A4640" }}>
                Children under 18 are covered under the family membership but do not receive their own member ID, QR code, or voting rights.
              </div>
            </div>
          </Fold>
        </Fold>

        {/* ---- Link Existing Member ---- */}
        <Fold open={s.tab === "link"}>
          <div style={{ paddingTop: 16 }}>
            <div style={{ fontSize: 11.5, lineHeight: "16px", color: MUTED, marginBottom: 8 }}>Search for an existing member to link as a spouse</div>
            <div data-target="search" data-cursor="ibeam" style={{ ...BOX, gap: 8 }}>
              <Search width={14} height={14} strokeWidth={2} color={MUTED} style={{ flex: "none" }} />
              <span data-typing style={{ color: s.query ? INK : FAINT, whiteSpace: "pre" }}>{s.query || "Search by name or member ID"}</span>
            </div>
          </div>
          <Fold open={s.results}>
            <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", lineHeight: "14px", color: MUTED, padding: "14px 0 6px" }}>3 RESULTS FOUND</div>
            <div style={{ border: `1px solid ${LINE}`, borderRadius: 8, overflow: "hidden" }}>
              {RESULTS.map(([i, name, id, bg], n) => (
                <div
                  key={id}
                  data-target={`r${n}`}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderTop: n ? `1px solid ${LINE}` : "none", background: n === 0 && s.picked ? "#EAF4EC" : "#fff", transition: "background 150ms" }}
                >
                  <Person initials={i} name={name} id={id} bg={bg} />
                </div>
              ))}
            </div>
          </Fold>
        </Fold>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: `16px ${pad}px`, borderTop: `1px solid ${LINE}` }}>
        <div data-target="cancel" style={{ ...BOX, height: 34, fontWeight: 500 }}>Cancel</div>
        <div style={{ ...BOX, height: 34, border: "none", background: CRIMSON, color: "#fff", fontWeight: 500 }}>Add Family Member</div>
      </div>
    </div>
    </div>
  );
}

export default function FamilyModalDemo() {
  return (
    <div className="fmd mx-auto my-8 w-full max-w-[600px] overflow-hidden rounded-2xl border border-stroke">
      <style>{`
        @keyframes fmd-in { from { opacity: 0; transform: translateY(3px); } }
        .fmd .fmd-in { display: inline-block; animation: fmd-in 220ms ease; }
        .fmd .fmd-opt { transition: background 120ms; }
        .fmd .fmd-opt[data-hover] { background: #F3F1EE; }
        /* the modal sits over the dimmed app, as the product draws it */
        .fmd .ss-stage { background: #B4B2AE; }
      `}</style>
      <Stage
        width={600}
        height={620}
        compact={{ below: 500, width: 326, height: 660 }}
        fill
        initial={initial}
        poster={POSTER}
        script={script}
        cursor={{ at: REST }}
      >
        {(s, _rect, layout) => <Modal s={s} layout={layout} />}
      </Stage>
    </div>
  );
}
