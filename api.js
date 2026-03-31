// ============================================================
// api.js — ทุก call ออกนอกผ่านที่นี่จุดเดียว
// เพิ่ม endpoint ใหม่: เพิ่ม function ตรงนี้ แล้ว register ใน Code.gs
// ============================================================

const API = {

  // ── helpers ────────────────────────────────────────────────
  async _post(action, payload = {}) {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  },

  async _get(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?${qs}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data;
  },

  // ── Members ────────────────────────────────────────────────
  getMembers:      ()               => API._get({ action: "getMembers" }),
  getMember:       (aka)            => API._get({ action: "getMember", aka }),
  createMember:    (d)              => API._post("createMember", d),
  updateMemberAKA: (oldAka, newAka) => API._post("updateMemberAKA", { oldAka, newAka }),

  // ── Tasks ──────────────────────────────────────────────────
  getTasks:    (filters = {})            => API._get({ action: "getTasks", ...filters }),
  getTask:     (taskId)                  => API._get({ action: "getTask", taskId }),
  createTask:  (d)                       => API._post("createTask", d),
  updateTask:  (taskId, d)               => API._post("updateTask", { taskId, ...d }),
  claimDone:   (taskId, aka)             => API._post("claimDone", { taskId, aka }),
  approveTask: (taskId, aka, note = "")  => API._post("approveTask", { taskId, aka, note }),
  rejectTask:  (taskId, aka, note = "")  => API._post("rejectTask",  { taskId, aka, note }),

  // ── Comments ───────────────────────────────────────────────
  getComments: (taskId)           => API._get({ action: "getComments", taskId }),
  addComment:  (taskId, aka, msg, evidenceUrl = "") =>
    API._post("addComment", { taskId, aka, message: msg, evidenceUrl }),

  // ── Alerts ─────────────────────────────────────────────────
  getAlerts:       (filters = {}) => API._get({ action: "getAlerts", ...filters }),
  dismissAlert:    (alertId, aka) => API._post("dismissAlert", { alertId, aka }),
  alertToTask:     (alertId, aka, overrides = {}) =>
    API._post("alertToTask", { alertId, aka, ...overrides }),

  // ── KPI / Performance ──────────────────────────────────────
  getKPISummary:   (period)       => API._get({ action: "getKPISummary", period }),
  getMemberKPI:    (aka, period)  => API._get({ action: "getMemberKPI", aka, period }),
  getTeamTrend:    (months = 6)   => API._get({ action: "getTeamTrend", months }),

  // ── Audit Log ──────────────────────────────────────────────
  getAuditLog: (filters = {})     => API._get({ action: "getAuditLog", ...filters }),

  // ── Verification ───────────────────────────────────────────
  getVerifyStatus: (taskId)       => API._get({ action: "getVerifyStatus", taskId }),
  triggerVerify:   (taskId)       => API._post("triggerVerify", { taskId }),

  // ── SOT Registry ───────────────────────────────────────────
  getSOTs:    ()    => API._get({ action: "getSOTs" }),
  createSOT:  (d)   => API._post("createSOT", d),
  updateSOT:  (d)   => API._post("updateSOT", d),
  deleteSOT:  (id)  => API._post("deleteSOT", { sotId: id }),

  // ── Claude API (เรียกตรงจาก frontend) ─────────────────────
  async callClaude(systemPrompt, userMessage) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: CONFIG.CLAUDE_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      }),
    });
    const data = await res.json();
    const text = data.content?.find(b => b.type === "text")?.text || "";
    try {
      return JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch {
      return { raw: text };
    }
  },

  // ── Claude shortcuts ───────────────────────────────────────
  extractTask:    (msg)  => API.callClaude(CONFIG.PROMPTS.taskExtract,  msg),
  analyzeAnomaly: (data) => API.callClaude(CONFIG.PROMPTS.anomalyScan,  JSON.stringify(data)),
  verifyEvidence: (data) => API.callClaude(CONFIG.PROMPTS.verifyDone,   JSON.stringify(data)),
};
