// ============================================================
// config.js — Accounting Ops Hub · Giftwise
// แก้ไขที่นี่ที่เดียว ไม่ต้องแตะไฟล์อื่น
// ============================================================

const CONFIG = {APPS_SCRIPT_URL: "https://script.google.com/a/macros/th.giftwiseasia.com/s/AKfycbzBacrwdidfV742rQjHGVdIWpSiKe2KEXhiixwcSmEwkK5e3fvbxxKpeQ1kTvJcSV0Jdg/exec",
  CLAUDE_MODEL: "claude-sonnet-4-20250514",
  APP_NAME: "Accounting Ops Hub",
  COMPANY: "Giftwise",

  ROLES: {
    CEO:   { canAssign: true,  canAlerts: false, canAudit: false, canSettings: false, dash: "executive" },
    CFO:   { canAssign: true,  canAlerts: true,  canAudit: true,  canSettings: true,  dash: "full" },
    ADMIN: { canAssign: true,  canAlerts: true,  canAudit: true,  canSettings: false, dash: "full" },
    STAFF: { canAssign: false, canAlerts: false, canAudit: false, canSettings: false, dash: "personal" },
  },

  SLA_HOURS:   { P1: 4, P2: 8, P3: 24 },
  GRADE_MIN:   { A: 88, B: 72, C: 55, D: 0 },
  KPI_WEIGHTS: { onTime: 40, firstPass: 35, dataQuality: 25 },

  BATCH_SYNC_TIMES: ["08:00", "18:00"],

  VERIFY_RULES: {
    so_cost:   { sot: "Cost_Master",     cols: ["F","G"],     cond: "not_empty", key: "SO_Number" },
    po_link:   { sot: "PO_Tracker",      cols: ["D"],         cond: "not_empty", key: "SO_Number" },
    reconcile: { sot: "Bank_Recon",      cols: ["G"],         cond: "equals",    key: "ref_no", expected: "matched" },
    vat:       { sot: "VAT_Sheet",       cols: ["H"],         cond: "not_empty", key: "period" },
    journal:   { sot: "Journal_Entries", cols: ["C","D","E"], cond: "not_empty", key: "entry_id" },
  },

  TIME_EST: {
    missing_1: 5, missing_many: 15, duplicate: 20,
    overdue: 30, reconcile: 45, vat: 60,
  },

  VALUE_WEIGHTS: { financial: 0.5, urgency: 0.3, dependency: 0.2 },

  PROMPTS: {
    taskExtract: `คุณคือ assistant CFO/CEO บริษัท Giftwise ทีมบัญชี
รับข้อความแล้ว extract เป็น JSON เท่านั้น ไม่มีข้อความอื่น:
{"title":"...","assigned_to":"ชื่อ|null","priority":"P1|P2|P3","due_hint":"today|this_week|this_month|null","sot_hint":"ชื่อ SOT|null","note":"...","confidence":0.0}
ด่วน=P1, ไม่ระบุ=P2, ไม่ด่วน=P3`,

    anomalyScan: `คุณคือ data quality analyst Giftwise วิเคราะห์ข้อมูลจาก Sheets
ตอบ JSON array เท่านั้น:
[{"type":"missing|duplicate|outlier|overdue","severity":"P1|P2|P3","description":"...","financial_impact":0,"rows":[]}]`,

    verifyDone: `คุณคือ auditor Giftwise ตรวจว่างานเสร็จจริงไหม
ตอบ JSON: {"verified":true,"confidence":0.9,"issues":[],"note":"..."}
flag outlier >3SD แม้ rule ผ่าน`,
  },
};
