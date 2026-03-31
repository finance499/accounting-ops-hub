// ============================================================
// app.js — router + state + screen controller
// เพิ่มหน้าใหม่: เพิ่ม render function แล้ว register ใน SCREENS
// ============================================================

// ── Global State ───────────────────────────────────────────
const STATE = {
  user:    null,   // { aka, role, bg, tc }
  screen:  "login",
  members: [],
  cache:   {},
};

// ── Screen Registry ────────────────────────────────────────
const SCREENS = {
  login:      renderLogin,
  cfo:        renderCFO,
  ceo:        renderCEO,
  staff:      renderStaff,
  tasks:      renderTasks,
  taskDetail: renderTaskDetail,
  alerts:     renderAlerts,
  kpi:        renderKPI,
  audit:      renderAudit,
  settings:   renderSettings,
};

// ── Router ─────────────────────────────────────────────────
function navigate(screen, params = {}) {
  STATE.screen = screen;
  STATE.params = params;
  const fn = SCREENS[screen];
  if (!fn) return;
  const app = document.getElementById("app");
  app.innerHTML = UI.loading();
  try { fn(params); }
  catch (e) { app.innerHTML = `<div style="color:red;padding:1rem">${e.message}</div>`; }
}

// ── Auth ───────────────────────────────────────────────────
async function login(aka) {
  if (!aka?.trim()) return UI.toast("กรุณาใส่ AKA", "error");
  try {
    const member = await API.getMember(aka.trim());
    STATE.user = member;
    await API._post("logAction", { aka: member.aka, action: "login", detail: "" });
    const dash = CONFIG.ROLES[member.role]?.dash || "personal";
    const screenMap = { executive: "ceo", full: "cfo", personal: "staff" };
    navigate(screenMap[dash] || "staff");
  } catch {
    UI.toast("ไม่พบ AKA นี้ในระบบ", "error");
  }
}

function logout() {
  STATE.user = null;
  STATE.cache = {};
  navigate("login");
}

function requireRole(...roles) {
  if (!STATE.user || !roles.includes(STATE.user.role)) {
    UI.toast("ไม่มีสิทธิ์เข้าถึง", "error");
    navigate("login");
    return false;
  }
  return true;
}

// ── Sidebar (CFO/Admin) ────────────────────────────────────
function renderSidebar(activeScreen) {
  const role = CONFIG.ROLES[STATE.user?.role] || {};
  const nav = [
    { id:"cfo",    label:"Dashboard",    show: true },
    { id:"alerts", label:"Alert Center", show: role.canAlerts, badge: STATE.alertCount || 0 },
    { id:"tasks",  label:"Task Board",   show: true },
    { id:"kpi",    label:"KPI Review",   show: true },
    { id:"audit",  label:"Audit Log",    show: role.canAudit },
    { id:"settings",label:"Settings",   show: role.canSettings },
  ];
  return `
  <div style="width:200px;background:var(--color-background-secondary);border-right:.5px solid var(--color-border-tertiary);display:flex;flex-direction:column;flex-shrink:0;min-height:560px">
    <div style="padding:.875rem 1rem;border-bottom:.5px solid var(--color-border-tertiary)">
      <div style="font-size:14px;font-weight:500;color:var(--color-text-primary)">${CONFIG.APP_NAME}</div>
      <div style="font-size:11px;color:var(--color-text-secondary)">${CONFIG.COMPANY}</div>
    </div>
    <nav style="flex:1;padding:.5rem 0">
      ${nav.filter(n=>n.show).map(n=>`
        <div onclick="navigate('${n.id}')" style="display:flex;align-items:center;gap:8px;padding:6px 1rem;font-size:13px;cursor:pointer;color:${n.id===activeScreen?"var(--color-text-primary)":"var(--color-text-secondary)"};border-left:2px solid ${n.id===activeScreen?"#378ADD":"transparent"};background:${n.id===activeScreen?"var(--color-background-primary)":"transparent"}">
          <div style="width:7px;height:7px;border-radius:50%;background:${n.id===activeScreen?"#378ADD":"var(--color-border-secondary)"}"></div>
          ${n.label}
          ${n.badge ? `<span style="margin-left:auto;background:#FCEBEB;color:#A32D2D;font-size:10px;padding:1px 6px;border-radius:10px">${n.badge}</span>` : ""}
        </div>`).join("")}
    </nav>
    <div style="padding:.75rem 1rem;border-top:.5px solid var(--color-border-tertiary);display:flex;align-items:center;gap:8px">
      ${UI.avatar(STATE.user?.aka, STATE.user?.bg, STATE.user?.tc, 28)}
      <div style="flex:1;min-width:0">
        <div style="font-size:12px;font-weight:500;color:var(--color-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${STATE.user?.aka}</div>
        <div style="font-size:10px;color:var(--color-text-secondary)">${STATE.user?.role}</div>
      </div>
      <button onclick="logout()" style="font-size:11px;color:var(--color-text-secondary);background:transparent;border:none;cursor:pointer">ออก</button>
    </div>
  </div>`;
}

// ── Shell wrapper (sidebar + main) ─────────────────────────
function shellLayout(activeScreen, mainContent) {
  document.getElementById("app").innerHTML = `
  <div style="display:flex;border:.5px solid var(--color-border-tertiary);border-radius:12px;overflow:hidden;min-height:560px">
    ${renderSidebar(activeScreen)}
    <div style="flex:1;min-width:0;display:flex;flex-direction:column">${mainContent}</div>
  </div>`;
}

function topbar(title, rightHtml = "") {
  return `<div style="display:flex;align-items:center;justify-content:space-between;padding:.75rem 1.25rem;border-bottom:.5px solid var(--color-border-tertiary)">
    <div style="font-size:15px;font-weight:500;color:var(--color-text-primary)">${title}</div>
    <div style="display:flex;gap:8px;align-items:center">${rightHtml}</div>
  </div>`;
}

// ── Login Screen ───────────────────────────────────────────
async function renderLogin() {
  const members = await API.getMembers().catch(() => []);
  STATE.members = members;
  document.getElementById("app").innerHTML = `
  <div style="max-width:440px;margin:0 auto;padding:1.5rem 0">
    <div style="text-align:center;margin-bottom:1.5rem">
      <div style="font-size:20px;font-weight:500;color:var(--color-text-primary);margin-bottom:3px">${CONFIG.APP_NAME}</div>
      <div style="font-size:12px;color:var(--color-text-secondary)">${CONFIG.COMPANY} · Finance Team</div>
    </div>
    ${UI.card(`
      ${UI.sectionTitle("เลือก AKA ของคุณ")}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:0">
        ${members.map(m=>`
          <div onclick="login('${m.aka}')" style="text-align:center;padding:12px 8px;border:.5px solid var(--color-border-tertiary);border-radius:8px;cursor:pointer;transition:border-color .1s" onmouseover="this.style.borderColor='var(--color-border-primary)'" onmouseout="this.style.borderColor='var(--color-border-tertiary)'">
            ${UI.avatar(m.aka, m.bg, m.tc, 36)}
            <div style="font-size:13px;font-weight:500;color:var(--color-text-primary);margin-top:6px">${m.aka}</div>
            <div style="font-size:10px;color:var(--color-text-secondary)">${m.role}</div>
          </div>`).join("")}
      </div>
    `)}
    ${UI.card(`
      ${UI.sectionTitle("หรือพิมพ์ AKA")}
      <div style="display:flex;gap:8px">
        <input id="aka-input" type="text" placeholder="nickname ของคุณ..." style="flex:1;font-size:13px" onkeydown="if(event.key==='Enter')login(this.value)"/>
        <button onclick="login(document.getElementById('aka-input').value)" style="padding:0 16px;font-size:13px;border:none;border-radius:8px;background:var(--color-text-primary);color:var(--color-background-primary);cursor:pointer">เข้า</button>
      </div>
    `)}
  </div>`;
}

// ── CFO Dashboard ──────────────────────────────────────────
async function renderCFO() {
  if (!requireRole("CFO","ADMIN")) return;
  const [tasks, alerts, kpi] = await Promise.all([
    API.getTasks({ limit: 50 }).catch(() => ({ items:[] })),
    API.getAlerts({ status: "open" }).catch(() => ({ items:[] })),
    API.getKPISummary("this_month").catch(() => ({})),
  ]);
  STATE.alertCount = alerts.items?.length || 0;
  const breach = tasks.items?.filter(t => t.status === "เกิน SLA") || [];
  shellLayout("cfo", `
    ${topbar("Dashboard", `<span style="font-size:12px;color:var(--color-text-secondary)">${new Date().toLocaleDateString("th-TH",{month:"long",year:"numeric"})}</span>
      <button onclick="navigate('tasks')" style="font-size:12px;padding:5px 12px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">+ สร้าง Task</button>`)}
    <div style="padding:1.25rem;overflow-y:auto">
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:1.25rem">
        ${UI.metricCard("Task ทั้งหมด", tasks.items?.length || 0)}
        ${UI.metricCard("SLA breach", breach.length, breach.length > 0 ? "#A32D2D" : "")}
        ${UI.metricCard("Alerts ใหม่", STATE.alertCount, STATE.alertCount > 0 ? "#BA7517" : "")}
        ${UI.metricCard("Avg grade", kpi.avgGrade || "-", "#3B6D11")}
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
        ${UI.card(`${UI.sectionTitle("SLA breach / escalated")}
          ${breach.length ? breach.slice(0,5).map(t=>UI.taskRow({
            title:t.title, assigned:t.assigned_to, status:t.status,
            priority:t.priority, due:t.due_date, pct:t.progress||0,
            onClick:`navigate('taskDetail',{taskId:'${t.task_id}'})`
          })).join("") : UI.empty("ไม่มี breach")}`, "0")}
        ${UI.card(`${UI.sectionTitle("team workload")}
          ${(kpi.members||[]).map(m=>`
            <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:.5px solid var(--color-border-tertiary)">
              ${UI.avatar(m.aka, m.bg, m.tc, 24)}
              <span style="font-size:13px;flex:1">${m.aka}</span>
              ${UI.progressBar(m.score||0)}
              <span style="font-size:12px;color:var(--color-text-secondary);min-width:36px;text-align:right">${Math.round(m.score||0)}%</span>
              ${UI.gradeBadge(m.grade)}
            </div>`).join("") || UI.empty()}`, "0")}
      </div>
    </div>`);
}

// ── CEO View ───────────────────────────────────────────────
async function renderCEO() {
  if (!requireRole("CEO")) return;
  const kpi = await API.getKPISummary("this_month").catch(() => ({}));
  document.getElementById("app").innerHTML = `
  <div style="max-width:680px;margin:0 auto;padding:.5rem 0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem">
      <div>
        <div style="font-size:18px;font-weight:500;color:var(--color-text-primary)">Executive View</div>
        <div style="font-size:12px;color:var(--color-text-secondary)">${CONFIG.COMPANY} · ${STATE.user?.aka}</div>
      </div>
      <button onclick="logout()" style="font-size:12px;color:var(--color-text-secondary);background:transparent;border:none;cursor:pointer">ออก</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:1.25rem">
      ${UI.metricCard("Task open", kpi.openTasks||"-")}
      ${UI.metricCard("SLA breach", kpi.slaBreach||0, kpi.slaBreach>0?"#A32D2D":"")}
      ${UI.metricCard("Team grade", kpi.avgGrade||"-", "#3B6D11")}
    </div>
    ${UI.card(`
      ${UI.sectionTitle("สั่งงานด้วยข้อความ — Claude จะแปลงเป็น Task ให้")}
      <textarea id="ceo-input" placeholder="เช่น ให้สมชายตรวจสอบต้นทุน SO เดือนนี้ด่วน หรือ นภาช่วย reconcile บัญชีธนาคารด้วยนะ" style="width:100%;min-height:80px;font-size:13px;padding:8px 10px;border:.5px solid var(--color-border-secondary);border-radius:8px;resize:vertical;font-family:var(--font-sans)"></textarea>
      <div style="display:flex;justify-content:flex-end;margin-top:8px">
        <button onclick="ceoExtractTask()" style="font-size:13px;padding:7px 18px;border:none;border-radius:8px;background:var(--color-text-primary);color:var(--color-background-primary);cursor:pointer">วิเคราะห์ด้วย Claude ↗</button>
      </div>
    `)}
    <div id="ceo-task-preview"></div>
  </div>`;
}

async function ceoExtractTask() {
  const msg = document.getElementById("ceo-input")?.value?.trim();
  if (!msg) return UI.toast("กรุณาพิมพ์ข้อความก่อน", "error");
  const preview = document.getElementById("ceo-task-preview");
  preview.innerHTML = UI.loading("Claude กำลังวิเคราะห์...");
  try {
    const result = await API.extractTask(msg);
    const members = STATE.members.length ? STATE.members : (await API.getMembers().catch(()=>[]));
    preview.innerHTML = UI.card(`
      ${UI.sectionTitle("Claude suggest — ตรวจสอบก่อน approve")}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px">
        <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:3px">ชื่อ task</div>
          <input id="p-title" value="${result.title||""}" style="font-size:13px;width:100%"/></div>
        <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:3px">Assign ให้</div>
          <select id="p-assign" style="font-size:13px;width:100%">
            ${members.map(m=>`<option value="${m.aka}" ${m.aka===result.assigned_to?"selected":""}>${m.aka}</option>`).join("")}
          </select></div>
        <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:3px">Priority</div>
          <select id="p-priority" style="font-size:13px;width:100%">
            ${["P1","P2","P3"].map(p=>`<option ${p===result.priority?"selected":""}>${p}</option>`).join("")}
          </select></div>
        <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:3px">กำหนดส่ง</div>
          <input id="p-due" type="date" style="font-size:13px;width:100%"/></div>
      </div>
      <div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:6px">SOT ที่เกี่ยวข้อง: <strong>${result.sot_hint||"ไม่ระบุ"}</strong> · Confidence: ${Math.round((result.confidence||0)*100)}%</div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.getElementById('ceo-task-preview').innerHTML=''" style="font-size:13px;padding:6px 16px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">ยกเลิก</button>
        <button onclick="ceoApproveTask()" style="font-size:13px;padding:6px 16px;border:none;border-radius:8px;background:#639922;color:#EAF3DE;cursor:pointer">Approve & Assign</button>
      </div>`);
  } catch(e) {
    preview.innerHTML = UI.card(`<div style="color:#A32D2D;font-size:13px">Claude error: ${e.message}</div>`);
  }
}

async function ceoApproveTask() {
  const payload = {
    title:       document.getElementById("p-title")?.value,
    assigned_to: document.getElementById("p-assign")?.value,
    priority:    document.getElementById("p-priority")?.value,
    due_date:    document.getElementById("p-due")?.value,
    created_by:  STATE.user?.aka,
    kpi_type:    "done",
    source:      "CEO",
  };
  try {
    await API.createTask(payload);
    await API._post("logAction", { aka: STATE.user.aka, action: "createTask", detail: payload.title });
    UI.toast("สร้าง Task เรียบร้อย", "success");
    document.getElementById("ceo-task-preview").innerHTML = "";
  } catch(e) { UI.toast("เกิดข้อผิดพลาด: " + e.message, "error"); }
}

// ── Staff View ─────────────────────────────────────────────
async function renderStaff() {
  const tasks = await API.getTasks({ assigned: STATE.user?.aka }).catch(()=>({ items:[] }));
  const myTasks = tasks.items || [];
  const done = myTasks.filter(t=>t.status==="เสร็จแล้ว"||t.status==="Verified").length;
  document.getElementById("app").innerHTML = `
  <div style="max-width:680px;margin:0 auto;padding:.5rem 0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem">
      <div style="display:flex;align-items:center;gap:10px">
        ${UI.avatar(STATE.user?.aka, STATE.user?.bg, STATE.user?.tc, 36)}
        <div><div style="font-size:16px;font-weight:500;color:var(--color-text-primary)">${STATE.user?.aka}</div>
        <div style="font-size:12px;color:var(--color-text-secondary)">ทีมบัญชี · ${CONFIG.COMPANY}</div></div>
      </div>
      <button onclick="logout()" style="font-size:12px;color:var(--color-text-secondary);background:transparent;border:none;cursor:pointer">ออก</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:1.25rem">
      ${UI.metricCard("Task ทั้งหมด", myTasks.length)}
      ${UI.metricCard("เสร็จแล้ว", done, "#3B6D11")}
      ${UI.metricCard("รอ verify", myTasks.filter(t=>t.status==="Pending Verification").length, "#534AB7")}
    </div>
    ${UI.card(`${UI.sectionTitle("งานของฉัน")}
      ${myTasks.length ? myTasks.map(t=>UI.taskRow({
        title:t.title, assigned:t.assigned_to, status:t.status,
        priority:t.priority, due:t.due_date, pct:t.progress||0,
        verifyStatus:t.verify_status,
        onClick:`navigate('taskDetail',{taskId:'${t.task_id}'})`
      })).join("") : UI.empty("ยังไม่มีงาน")}`)}
  </div>`;
}

// ── Task Board ─────────────────────────────────────────────
async function renderTasks() {
  if (!requireRole("CFO","ADMIN")) return;
  const tasks = await API.getTasks().catch(()=>({ items:[] }));
  const all = tasks.items || [];
  const cols = [
    { label:"กำลังทำ",    color:"#BA7517", items: all.filter(t=>t.status==="กำลังทำ") },
    { label:"รอ approve",  color:"#378ADD", items: all.filter(t=>t.status==="รอ approve") },
    { label:"รอ verify",   color:"#534AB7", items: all.filter(t=>t.status==="Pending Verification") },
    { label:"เสร็จแล้ว",   color:"#639922", items: all.filter(t=>["เสร็จแล้ว","Verified"].includes(t.status)) },
  ];
  shellLayout("tasks", `
    ${topbar("Task Board", `
      <button onclick="showCreateTaskModal()" style="font-size:12px;padding:5px 12px;border:none;border-radius:8px;background:var(--color-text-primary);color:var(--color-background-primary);cursor:pointer">+ สร้าง Task</button>`)}
    <div style="padding:1.25rem;overflow-x:auto">
      <div style="display:grid;grid-template-columns:repeat(4,minmax(180px,1fr));gap:10px;min-width:720px">
        ${cols.map(col=>`
          <div>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
              <div style="width:8px;height:8px;border-radius:50%;background:${col.color}"></div>
              <span style="font-size:12px;font-weight:500;color:var(--color-text-secondary)">${col.label} (${col.items.length})</span>
            </div>
            ${col.items.map(t=>UI.card(`
              <div style="display:flex;justify-content:space-between;margin-bottom:6px">${UI.priorityBadge(t.priority)}<span style="font-size:10px;color:var(--color-text-tertiary)">${t.due_date}</span></div>
              <div style="font-size:13px;font-weight:500;color:var(--color-text-primary);margin-bottom:6px">${t.title}</div>
              <div style="display:flex;align-items:center;gap:6px">${UI.progressBar(t.progress||0)}<span style="font-size:11px;color:var(--color-text-secondary)">${Math.round(t.progress||0)}%</span>${UI.avatar(t.assigned_to,"#E6F1FB","#185FA5",20)}</div>
            `, "8px")).join("")}
          </div>`).join("")}
      </div>
    </div>`);
}

// ── Task Detail ────────────────────────────────────────────
async function renderTaskDetail({ taskId } = {}) {
  if (!taskId) return navigate("tasks");
  const [task, comments, verify] = await Promise.all([
    API.getTask(taskId).catch(()=>null),
    API.getComments(taskId).catch(()=>({ items:[] })),
    API.getVerifyStatus(taskId).catch(()=>null),
  ]);
  if (!task) { UI.toast("ไม่พบ task", "error"); return navigate("tasks"); }
  const canApprove = ["CFO","ADMIN"].includes(STATE.user?.role);
  shellLayout("tasks", `
    ${topbar(`<span onclick="navigate('tasks')" style="cursor:pointer;color:var(--color-text-secondary);font-size:13px">← Task Board</span> <span style="color:var(--color-border-secondary);margin:0 6px">/</span> ${task.title}`,
      canApprove ? `
        <button onclick="handleReject('${taskId}')" style="font-size:12px;padding:5px 12px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;color:#A32D2D;cursor:pointer">Reject</button>
        <button onclick="handleApprove('${taskId}')" style="font-size:12px;padding:5px 12px;border:none;border-radius:8px;background:#639922;color:#EAF3DE;cursor:pointer">Approve</button>` : "")}
    <div style="padding:1.25rem;overflow-y:auto">
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px">
        <div>
          ${UI.card(`
            <div style="display:flex;gap:12px;flex-wrap:wrap">
              <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:2px">สถานะ</div>${UI.statusBadge(task.status)}</div>
              <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:2px">Priority</div>${UI.priorityBadge(task.priority)}</div>
              <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:2px">Assigned</div>
                <div style="display:flex;align-items:center;gap:4px;margin-top:2px">${UI.avatar(task.assigned_to,"#FAEEDA","#854F0B",18)}<span style="font-size:12px">${task.assigned_to}</span></div></div>
              <div><div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:2px">Source SOT</div><span style="font-size:12px;color:var(--color-text-primary)">${task.source_sot||"-"}</span></div>
            </div>
            ${verify ? `<div style="margin-top:10px;padding:8px;background:var(--color-background-secondary);border-radius:8px">
              <div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:4px">Verification (batch ${CONFIG.BATCH_SYNC_TIMES.join("/")})</div>
              <div style="display:flex;align-items:center;gap:8px">${UI.verifyBadge(verify.status)}
                <span style="font-size:11px;color:var(--color-text-secondary)">${verify.note||""}</span></div>
            </div>` : ""}
            ${task.status === "กำลังทำ" && STATE.user?.aka === task.assigned_to ? `
              <div style="margin-top:12px">
                <button onclick="handleClaimDone('${taskId}')" style="font-size:13px;padding:7px 18px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary);width:100%">กด Done (รอ verify หลัง batch sync)</button>
              </div>` : ""}
          `)}
        </div>
        <div>
          ${UI.card(`
            ${UI.sectionTitle("comments + evidence")}
            ${(comments.items||[]).map(c=>UI.commentBox(c)).join("") || UI.empty("ยังไม่มี comment")}
            <div style="display:flex;gap:8px;margin-top:8px">
              <input id="comment-input" type="text" placeholder="พิมพ์ comment หรือแนบลิงก์..." style="flex:1;font-size:12px"/>
              <button onclick="submitComment('${taskId}')" style="font-size:12px;padding:0 12px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">ส่ง</button>
            </div>
          `)}
        </div>
      </div>
    </div>`);
}

async function handleClaimDone(taskId) {
  await API.claimDone(taskId, STATE.user.aka);
  UI.toast("บันทึก Done แล้ว — รอ verify หลัง batch sync " + CONFIG.BATCH_SYNC_TIMES.join(" และ "), "success");
  navigate("taskDetail", { taskId });
}

async function handleApprove(taskId) {
  const note = prompt("Approve note (optional)") || "";
  await API.approveTask(taskId, STATE.user.aka, note);
  UI.toast("Approved", "success");
  navigate("tasks");
}

async function handleReject(taskId) {
  const note = prompt("เหตุผลที่ reject") || "";
  await API.rejectTask(taskId, STATE.user.aka, note);
  UI.toast("Rejected", "error");
  navigate("tasks");
}

async function submitComment(taskId) {
  const msg = document.getElementById("comment-input")?.value?.trim();
  if (!msg) return;
  await API.addComment(taskId, STATE.user.aka, msg);
  navigate("taskDetail", { taskId });
}

// ── Alert Center ───────────────────────────────────────────
async function renderAlerts() {
  if (!requireRole("CFO","ADMIN")) return;
  const alerts = await API.getAlerts().catch(()=>({ items:[] }));
  const sorted = (alerts.items||[]).sort((a,b)=>(b.value_score||0)-(a.value_score||0));
  shellLayout("alerts", `
    ${topbar("Alert Center — Smart Queue")}
    <div style="padding:1.25rem;overflow-y:auto">
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:1.25rem">
        ${UI.metricCard("Alerts ทั้งหมด", sorted.length)}
        ${UI.metricCard("ยังไม่ assign", sorted.filter(a=>!a.task_id).length, "#A32D2D")}
        ${UI.metricCard("Financial รวม", "฿"+sorted.reduce((s,a)=>s+(a.financial_impact||0),0).toLocaleString(), "#BA7517")}
      </div>
      ${UI.card(sorted.length ? sorted.map((a,i)=>UI.alertRow({
        alertId: a.alert_id,
        description: a.description,
        type: a.type,
        severity: a.severity,
        financial: a.financial_impact,
        timeEst: a.time_estimate || CONFIG.TIME_EST[a.type] || 15,
        onAssign: `openAssignModal('${a.alert_id}')`,
      })).join("") : UI.empty("ไม่มี alert ขณะนี้"))}
    </div>`);
}

// ── KPI Review ─────────────────────────────────────────────
async function renderKPI() {
  if (!requireRole("CFO","ADMIN")) return;
  const kpi = await API.getTeamTrend(6).catch(()=>({ members:[] }));
  shellLayout("kpi", `
    ${topbar("KPI Review", `<button style="font-size:12px;padding:5px 12px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">Export PDF</button>`)}
    <div style="padding:1.25rem;overflow-y:auto">
      ${UI.card(`
        ${UI.sectionTitle("สรุปรายคน")}
        ${(kpi.members||[]).map(m=>`
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:.5px solid var(--color-border-tertiary)">
            ${UI.avatar(m.aka, m.bg, m.tc, 28)}
            <span style="font-size:13px;font-weight:500;min-width:60px">${m.aka}</span>
            <div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
              <div><div style="font-size:10px;color:var(--color-text-secondary)">On-Time</div><div style="font-size:13px;font-weight:500">${m.onTime||0}%</div></div>
              <div><div style="font-size:10px;color:var(--color-text-secondary)">1st Pass</div><div style="font-size:13px;font-weight:500">${m.firstPass||0}%</div></div>
              <div><div style="font-size:10px;color:var(--color-text-secondary)">Data Q.</div><div style="font-size:13px;font-weight:500">${m.dataQuality||0}%</div></div>
            </div>
            ${UI.gradeBadge(m.grade)}
          </div>`).join("") || UI.empty()}
      `)}
    </div>`);
}

// ── Audit Log ──────────────────────────────────────────────
async function renderAudit() {
  if (!requireRole("CFO","ADMIN")) return;
  const logs = await API.getAuditLog().catch(()=>({ items:[] }));
  const actionColors = { login:"gray", createTask:"blue", updateTask:"amber", approveTask:"green", rejectTask:"red", escalate:"red", claimDone:"purple" };
  shellLayout("audit", `
    ${topbar("Audit Log")}
    <div style="padding:1.25rem;overflow-y:auto">
      ${UI.card((logs.items||[]).map(l=>`
        <div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:.5px solid var(--color-border-tertiary)">
          <span style="font-size:11px;color:var(--color-text-tertiary);min-width:50px">${l.time||""}</span>
          ${UI.avatar(l.aka,"#E6F1FB","#185FA5",20)}
          <span style="flex:1;font-size:13px;color:var(--color-text-primary)">${l.aka} <span style="color:var(--color-text-secondary)">${l.action}</span> ${l.detail||""}</span>
          ${UI.badge(l.action, actionColors[l.action]||"gray")}
        </div>`).join("") || UI.empty("ยังไม่มี log"))}
    </div>`);
}

// ── Settings ───────────────────────────────────────────────
async function renderSettings() {
  if (!requireRole("CFO")) return;
  const [sots, members] = await Promise.all([
    API.getSOTs().catch(()=>({ items:[] })),
    API.getMembers().catch(()=>[]),
  ]);
  shellLayout("settings", `
    ${topbar("Settings")}
    <div style="padding:1.25rem;overflow-y:auto">
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
        ${UI.card(`
          ${UI.sectionTitle("SOT ที่ลงทะเบียน")}
          ${(sots.items||[]).map(s=>`
            <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:.5px solid var(--color-border-tertiary)">
              <span style="flex:1;font-size:13px">${s.name}</span>
              ${UI.badge("active","green")}
            </div>`).join("") || UI.empty("ยังไม่มี SOT")}
          <button style="margin-top:10px;font-size:12px;padding:6px 14px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">+ เพิ่ม SOT</button>
        `)}
        ${UI.card(`
          ${UI.sectionTitle("SLA Rules")}
          ${Object.entries(CONFIG.SLA_HOURS).map(([p,h])=>`
            <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:.5px solid var(--color-border-tertiary)">
              ${UI.priorityBadge(p)}
              <span style="flex:1;font-size:13px">${h} ชั่วโมง</span>
            </div>`).join("")}
          ${UI.sectionTitle("Grade Boundaries")}
          ${Object.entries(CONFIG.GRADE_MIN).filter(([,v])=>v>0).map(([g,v])=>`
            <div style="display:flex;align-items:center;gap:8px;padding:5px 0">
              ${UI.gradeBadge(g)}
              <span style="font-size:12px;color:var(--color-text-secondary)">≥ ${v}%</span>
            </div>`).join("")}
        `)}
        ${UI.card(`
          ${UI.sectionTitle("สมาชิกทีม")}
          ${members.map(m=>`
            <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:.5px solid var(--color-border-tertiary)">
              ${UI.avatar(m.aka,m.bg,m.tc,24)}
              <span style="flex:1;font-size:13px">${m.aka}</span>
              ${UI.badge(m.role, m.role==="CFO"?"blue":m.role==="CEO"?"purple":"gray")}
            </div>`).join("")}
          <button style="margin-top:10px;font-size:12px;padding:6px 14px;border:.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;color:var(--color-text-primary)">+ เพิ่มสมาชิก</button>
        `)}
        ${UI.card(`
          ${UI.sectionTitle("Google Apps Script URL")}
          <input type="text" value="${CONFIG.APPS_SCRIPT_URL}" style="font-size:12px;width:100%;margin-bottom:10px"/>
          ${UI.sectionTitle("Batch Sync Times")}
          <div style="font-size:13px;color:var(--color-text-primary)">${CONFIG.BATCH_SYNC_TIMES.join(" และ ")}</div>
          <div style="font-size:11px;color:var(--color-text-secondary);margin-top:4px">แก้ไขใน config.js แล้ว clasp push</div>
        `)}
      </div>
    </div>`);
}

// ── Boot ───────────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => navigate("login"));
