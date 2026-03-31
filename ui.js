// ============================================================
// ui.js — reusable UI components
// เพิ่ม component ใหม่ตรงนี้ ไม่ต้องแตะ app.js
// ============================================================

const UI = {

  // ── Badges ─────────────────────────────────────────────────
  badge(text, type = "gray") {
    const map = {
      red:    "background:#FCEBEB;color:#A32D2D",
      amber:  "background:#FAEEDA;color:#854F0B",
      green:  "background:#EAF3DE;color:#3B6D11",
      blue:   "background:#E6F1FB;color:#185FA5",
      gray:   "background:#F1EFE8;color:#5F5E5A",
      purple: "background:#EEEDFE;color:#534AB7",
    };
    return `<span style="display:inline-block;font-size:11px;padding:2px 8px;border-radius:20px;font-weight:500;${map[type]||map.gray}">${text}</span>`;
  },

  statusBadge(status) {
    const map = {
      "กำลังทำ":           "amber",
      "รอ approve":         "blue",
      "เสร็จแล้ว":          "green",
      "เกิน SLA":           "red",
      "Pending Verification": "purple",
      "Verified":           "green",
      "Failed":             "red",
      "Partial":            "amber",
    };
    return UI.badge(status, map[status] || "gray");
  },

  priorityBadge(p) {
    return UI.badge(p, p === "P1" ? "red" : p === "P2" ? "amber" : "gray");
  },

  gradeBadge(g) {
    const map = { A: "green", B: "blue", C: "amber", D: "red" };
    const letter = g?.charAt(0) || "?";
    return UI.badge(g, map[letter] || "gray");
  },

  verifyBadge(status) {
    const map = { verified: ["✓ Verified","green"], partial: ["⚠ Partial","amber"], failed: ["✗ Failed","red"], pending: ["⏳ Pending","purple"] };
    const [label, type] = map[status] || ["Unknown","gray"];
    return UI.badge(label, type);
  },

  // ── Avatar ─────────────────────────────────────────────────
  avatar(aka, bg = "#E6F1FB", tc = "#185FA5", size = 28) {
    const initials = aka?.slice(0, 2) || "??";
    return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:${tc};display:flex;align-items:center;justify-content:center;font-size:${Math.round(size*0.43)}px;font-weight:500;flex-shrink:0">${initials}</div>`;
  },

  // ── Progress Bar ───────────────────────────────────────────
  progressBar(pct, height = 5) {
    const color = pct >= 80 ? "#639922" : pct >= 55 ? "#BA7517" : "#E24B4A";
    const safe = Math.min(100, Math.max(0, Math.round(pct)));
    return `<div style="height:${height}px;background:var(--color-bg-secondary,#f5f5f3);border-radius:3px;overflow:hidden;flex:1">
      <div style="height:100%;width:${safe}%;background:${color};border-radius:3px;transition:width .3s"></div>
    </div>`;
  },

  // ── Metric Card ────────────────────────────────────────────
  metricCard(label, value, color = "") {
    return `<div style="background:var(--color-background-secondary);border-radius:8px;padding:.875rem">
      <div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:3px">${label}</div>
      <div style="font-size:22px;font-weight:500;color:${color||"var(--color-text-primary)"};">${value}</div>
    </div>`;
  },

  // ── Card wrapper ───────────────────────────────────────────
  card(content, mb = "10px") {
    return `<div style="background:var(--color-background-primary);border:0.5px solid var(--color-border-tertiary);border-radius:12px;padding:1rem 1.25rem;margin-bottom:${mb}">${content}</div>`;
  },

  // ── Section title ──────────────────────────────────────────
  sectionTitle(text) {
    return `<div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px">${text}</div>`;
  },

  // ── Task Row ───────────────────────────────────────────────
  taskRow({ taskId, title, assigned, status, priority, due, pct, verifyStatus, onClick = "" }) {
    return `<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:.5px solid var(--color-border-tertiary);cursor:pointer" onclick="${onClick}">
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:500;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px">${title}</div>
        <div style="display:flex;align-items:center;gap:6px">
          ${UI.progressBar(pct||0)}
          <span style="font-size:11px;color:var(--color-text-secondary);min-width:28px">${Math.round(pct||0)}%</span>
        </div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="margin-bottom:3px">${UI.statusBadge(status)} ${UI.priorityBadge(priority)}</div>
        <div style="font-size:11px;color:var(--color-text-secondary)">${assigned} · ${due}</div>
        ${verifyStatus ? UI.verifyBadge(verifyStatus) : ""}
      </div>
    </div>`;
  },

  // ── Alert Row ──────────────────────────────────────────────
  alertRow({ alertId, description, type, severity, financial, timeEst, onAssign }) {
    const typeColor = { missing:"red", duplicate:"amber", outlier:"amber", overdue:"red" };
    return `<div style="display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-bottom:.5px solid var(--color-border-tertiary)">
      <div style="flex:1">
        <div style="display:flex;gap:6px;align-items:center;margin-bottom:4px">
          ${UI.badge(type, typeColor[type]||"gray")} ${UI.priorityBadge(severity)}
          <span style="font-size:13px;font-weight:500;color:var(--color-text-primary)">${description}</span>
        </div>
        ${financial ? `<span style="font-size:12px;color:#BA7517">฿${financial.toLocaleString()} at risk</span>` : ""}
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:4px">${timeEst} นาที</div>
        <button onclick="${onAssign}" style="font-size:12px;padding:5px 12px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:var(--color-text-primary);color:var(--color-background-primary);cursor:pointer">Assign</button>
      </div>
    </div>`;
  },

  // ── Comment Box ────────────────────────────────────────────
  commentBox({ aka, bg, tc, message, evidenceUrl, timestamp }) {
    return `<div style="background:var(--color-background-secondary);border-radius:8px;padding:10px 12px;margin-bottom:8px">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px">
        ${UI.avatar(aka, bg, tc, 20)}
        <span style="font-size:12px;font-weight:500;color:var(--color-text-primary)">${aka}</span>
        <span style="font-size:10px;color:var(--color-text-tertiary);margin-left:auto">${timestamp}</span>
      </div>
      <div style="font-size:12px;color:var(--color-text-primary);line-height:1.6">${message}</div>
      ${evidenceUrl ? `<a href="${evidenceUrl}" style="font-size:11px;color:#185FA5;text-decoration:none;display:block;margin-top:4px">${evidenceUrl} ↗</a>` : ""}
    </div>`;
  },

  // ── Toast notification ─────────────────────────────────────
  toast(message, type = "info") {
    const colors = { info:"#E6F1FB", success:"#EAF3DE", error:"#FCEBEB" };
    const tc     = { info:"#185FA5", success:"#3B6D11",  error:"#A32D2D" };
    const el = document.createElement("div");
    el.style.cssText = `position:fixed;bottom:20px;right:20px;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:500;background:${colors[type]};color:${tc[type]};z-index:9999;transition:opacity .3s`;
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 2500);
  },

  // ── Loading spinner ────────────────────────────────────────
  loading(msg = "กำลังโหลด...") {
    return `<div style="text-align:center;padding:2rem;color:var(--color-text-secondary);font-size:13px">${msg}</div>`;
  },

  // ── Empty state ────────────────────────────────────────────
  empty(msg = "ไม่มีข้อมูล") {
    return `<div style="text-align:center;padding:2rem;color:var(--color-text-tertiary);font-size:13px">${msg}</div>`;
  },
};
