// Khata-Sahayak Frontend Controller (Vanilla ES6 JS connected to Spring Boot REST & Thymeleaf)

function getCsrfHeaders() {
  const tokenMeta = document.querySelector('meta[name="_csrf"]');
  const headerMeta = document.querySelector('meta[name="_csrf_header"]');
  if (!tokenMeta || !headerMeta) return {};
  return { [headerMeta.getAttribute("content")]: tokenMeta.getAttribute("content") };
}

let extractedOcrEntries = [];
let activeOcrExtractionId = null;

function showBanner(msg, isError) {
  const el = document.getElementById("globalToastBanner");
  if (!el) return;
  el.textContent = msg;
  el.className = isError ? "ks-alert ks-alert-error" : "ks-alert ks-alert-success";
  el.style.display = "block";
}

async function updateLanguage(lang) {
  await fetch("/api/language", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({ language: lang }),
  });
  window.location.reload();
}

async function toggleJourneyStage(step) {
  const res = await fetch("/api/journey/toggle/" + step, {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

// Module 2: Smart Khata OCR (Image preview, clear, real error handling, editable fields)
function previewKhataImage(input) {
  const wrap = document.getElementById("khataPreviewWrap");
  const img = document.getElementById("khataPreviewImg");
  const nameEl = document.getElementById("khataPreviewName");
  const errEl = document.getElementById("ocrErrorBanner");
  if (errEl) errEl.style.display = "none";

  if (!input.files || !input.files[0]) {
    if (wrap) wrap.style.display = "none";
    return;
  }
  const file = input.files[0];
  nameEl.textContent = file.name + " (" + Math.round(file.size / 1024) + " KB)";
  const reader = new FileReader();
  reader.onload = function (ev) {
    img.src = ev.target.result;
    wrap.style.display = "block";
  };
  reader.readAsDataURL(file);
}

function clearKhataImage() {
  const input = document.getElementById("khataImageInput");
  const wrap = document.getElementById("khataPreviewWrap");
  if (input) input.value = "";
  if (wrap) wrap.style.display = "none";
}

async function extractKhata(e) {
  e.preventDefault();
  const btn = document.getElementById("khataExtractBtn");
  const fileInput = document.getElementById("khataImageInput");
  const rawText = document.getElementById("khataRawText").value;
  const errBanner = document.getElementById("ocrErrorBanner");
  errBanner.style.display = "none";

  const formData = new FormData();
  if (fileInput.files && fileInput.files[0]) {
    formData.append("image", fileInput.files[0]);
  }
  if (rawText.trim()) {
    formData.append("rawText", rawText.trim());
  }

  btn.disabled = true;
  btn.textContent = "Extracting via Gemini Vision AI...";
  try {
    const res = await fetch("/api/khata/extract", {
      method: "POST",
      headers: { ...getCsrfHeaders() },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Gemini OCR extraction failed.");
    }
    extractedOcrEntries = data.entries || [];
    activeOcrExtractionId = data.ocrExtractionId || null;
    document.getElementById("ocrSummaryText").textContent = data.summary || "";
    renderEditableOcrTable();
    document.getElementById("ocrReviewBox").style.display = "block";
  } catch (err) {
    errBanner.textContent = "OCR Error: " + err.message;
    errBanner.style.display = "block";
    document.getElementById("ocrReviewBox").style.display = "none";
  } finally {
    btn.disabled = false;
    btn.textContent = "Extract Structured Transactions with Gemini AI";
  }
  return false;
}

function renderEditableOcrTable() {
  const tbody = document.getElementById("ocrReviewBody");
  tbody.innerHTML = "";
  extractedOcrEntries.forEach((row, idx) => {
    const tr = document.createElement("tr");
    const totalAmt = row.totalAmount != null ? row.totalAmount : (row.amount || 0);
    const disc = row.discount != null ? row.discount : 0;
    const netAmt = row.netAmount != null ? row.netAmount : Math.max(0, Number(totalAmt) - Number(disc));
    const cat = row.category || "INCOME";
    const payStatus = row.paymentStatus || (cat === "PENDING" ? "UNPAID" : "PAID");

    tr.innerHTML =
      "<td><input class='ks-input' style='padding:6px;min-width:80px;' data-idx='" + idx + "' data-field='billNumber' value='" + escapeHtml(row.billNumber || "") + "'></td>" +
      "<td><input type='date' class='ks-input' style='padding:6px;' data-idx='" + idx + "' data-field='entryDate' value='" + escapeHtml(row.entryDate || "2026-12-11") + "'></td>" +
      "<td><input class='ks-input' style='padding:6px;min-width:120px;' data-idx='" + idx + "' data-field='customerName' value='" + escapeHtml(row.customerName || "") + "'></td>" +
      "<td><input class='ks-input' style='padding:6px;min-width:160px;' data-idx='" + idx + "' data-field='description' value='" + escapeHtml(row.description || "") + "'></td>" +
      "<td><input type='number' step='0.01' class='ks-input' style='padding:6px;width:65px;' data-idx='" + idx + "' data-field='quantity' value='" + Number(row.quantity || 1) + "'></td>" +
      "<td><input type='number' step='0.01' class='ks-input' style='padding:6px;width:85px;' data-idx='" + idx + "' data-field='rate' value='" + Number(row.rate || totalAmt) + "'></td>" +
      "<td><input type='number' step='0.01' class='ks-input' style='padding:6px;width:90px;' data-idx='" + idx + "' data-field='amount' value='" + Number(totalAmt) + "'></td>" +
      "<td><input type='number' step='0.01' class='ks-input' style='padding:6px;width:75px;' data-idx='" + idx + "' data-field='discount' value='" + Number(disc) + "'></td>" +
      "<td><input type='number' step='0.01' class='ks-input' style='padding:6px;width:90px;' data-idx='" + idx + "' data-field='netAmount' value='" + Number(netAmt) + "'></td>" +
      "<td><select class='ks-select' style='padding:6px;' data-idx='" + idx + "' data-field='category'>" +
        "<option value='INCOME'" + (cat === "INCOME" ? " selected" : "") + ">INCOME</option>" +
        "<option value='EXPENSE'" + (cat === "EXPENSE" ? " selected" : "") + ">EXPENSE</option>" +
        "<option value='PENDING'" + (cat === "PENDING" ? " selected" : "") + ">PENDING</option>" +
      "</select></td>" +
      "<td><select class='ks-select' style='padding:6px;' data-idx='" + idx + "' data-field='paymentStatus'>" +
        "<option value='PAID'" + (payStatus === "PAID" ? " selected" : "") + ">PAID</option>" +
        "<option value='UNPAID'" + (payStatus === "UNPAID" ? " selected" : "") + ">UNPAID</option>" +
        "<option value='PARTIAL'" + (payStatus === "PARTIAL" ? " selected" : "") + ">PARTIAL</option>" +
      "</select></td>" +
      "<td class='font-mono'>" + Number(row.confidence || 90) + "%</td>";
    tbody.appendChild(tr);
  });
}

async function confirmOcrEntries() {
  if (!extractedOcrEntries.length) return;
  const inputs = document.querySelectorAll("#ocrReviewBody [data-idx]");
  inputs.forEach((el) => {
    const idx = Number(el.getAttribute("data-idx"));
    const field = el.getAttribute("data-field");
    if (!extractedOcrEntries[idx]) return;
    if (el.type === "number") {
      extractedOcrEntries[idx][field] = Number(el.value || 0);
    } else {
      extractedOcrEntries[idx][field] = el.value;
    }
  });

  const payload = extractedOcrEntries.map((row) => ({
    ocrExtractionId: activeOcrExtractionId,
    billNumber: row.billNumber || "",
    entryDate: row.entryDate || "2026-12-11",
    description: row.description || "OCR Bill Item",
    customerName: row.customerName || "Walk-in Customer",
    quantity: Number(row.quantity || 1),
    rate: Number(row.rate || row.amount || 0),
    amount: Number(row.amount || 0),
    discount: Number(row.discount || 0),
    netAmount: Number(row.netAmount || row.amount || 0),
    category: row.category || "INCOME",
    paymentStatus: row.paymentStatus || "PAID",
    sourceType: "OCR",
    confidence: Number(row.confidence || 90),
    sourceDoc: "Smart Khata OCR",
  }));

  const res = await fetch("/api/khata/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify(payload),
  });
  if (res.ok) {
    window.location.href = "/dashboard?tab=ledger";
  } else {
    const err = await res.json();
    const errBanner = document.getElementById("ocrErrorBanner");
    errBanner.textContent = err.error || "Unable to save confirmed entries.";
    errBanner.style.display = "block";
  }
}

// Digital Financial Ledger: Add, View Modal, Edit Modal, Delete
async function addManualLedgerEntry(e) {
  e.preventDefault();
  const amt = Number(document.getElementById("addEntryAmt").value);
  const cat = document.getElementById("addEntryCat").value;
  const payload = {
    billNumber: document.getElementById("addEntryBillNo").value,
    entryDate: document.getElementById("addEntryDate").value,
    description: document.getElementById("addEntryDesc").value,
    customerName: document.getElementById("addEntryCust").value,
    category: cat,
    amount: amt,
    netAmount: amt,
    paymentStatus: cat === "PENDING" ? "UNPAID" : "PAID",
    sourceType: "MANUAL",
    sourceDoc: "Digital Financial Ledger",
  };
  const res = await fetch("/api/khata/entries", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify(payload),
  });
  if (res.ok) window.location.reload();
  return false;
}

async function openLedgerDetailModal(id) {
  const res = await fetch("/api/khata/entries/" + id);
  if (!res.ok) return;
  const d = await res.json();
  document.getElementById("ledgerModalTitle").textContent = "Transaction #" + d.id + (d.billNumber ? " · " + d.billNumber : "");
  document.getElementById("ledgerModalBody").innerHTML =
    "<div style='display:grid;gap:8px;font-size:13.5px;'>" +
    "<div><strong>Date:</strong> <span class='font-mono'>" + escapeHtml(d.entryDate) + "</span></div>" +
    "<div><strong>Customer / Party:</strong> " + escapeHtml(d.customerName) + "</div>" +
    "<div><strong>Description:</strong> " + escapeHtml(d.description) + "</div>" +
    "<div><strong>Quantity × Rate:</strong> <span class='font-mono'>" + d.quantity + " × ₹" + d.rate + "</span></div>" +
    "<div><strong>Gross / Discount / Net:</strong> <span class='font-mono'>₹" + d.amount + " - ₹" + d.discount + " = ₹" + d.netAmount + "</span></div>" +
    "<div><strong>Category / Status:</strong> " + escapeHtml(d.category) + " · " + escapeHtml(d.paymentStatus) + "</div>" +
    "<div><strong>Source / Provenance:</strong> " + escapeHtml(d.sourceType) + " · " + escapeHtml(d.provenance) + " (" + d.confidence + "%)</div>" +
    "<div><strong>Source Document:</strong> " + escapeHtml(d.sourceDoc || "—") + "</div>" +
    "</div>";
  document.getElementById("ledgerModalBackdrop").style.display = "flex";
}

async function openEditLedgerModal(id) {
  const res = await fetch("/api/khata/entries/" + id);
  if (!res.ok) return;
  const d = await res.json();
  document.getElementById("ledgerModalTitle").textContent = "Edit Transaction #" + d.id;
  document.getElementById("ledgerModalBody").innerHTML =
    "<form onsubmit='return submitEditLedgerModal(event, " + d.id + ")' style='display:grid;gap:10px;'>" +
    "<div><label style='font-size:12px;font-weight:600;'>Date</label><input id='editEntryDate' type='date' class='ks-input' value='" + escapeHtml(d.entryDate) + "' required></div>" +
    "<div><label style='font-size:12px;font-weight:600;'>Bill #</label><input id='editBillNumber' type='text' class='ks-input' value='" + escapeHtml(d.billNumber || "") + "'></div>" +
    "<div><label style='font-size:12px;font-weight:600;'>Description</label><input id='editDesc' type='text' class='ks-input' value='" + escapeHtml(d.description) + "' required></div>" +
    "<div><label style='font-size:12px;font-weight:600;'>Customer</label><input id='editCust' type='text' class='ks-input' value='" + escapeHtml(d.customerName) + "' required></div>" +
    "<div class='ks-grid-2'>" +
      "<div><label style='font-size:12px;font-weight:600;'>Category</label><select id='editCat' class='ks-select'>" +
        "<option value='INCOME'" + (d.category === "INCOME" ? " selected" : "") + ">INCOME</option>" +
        "<option value='EXPENSE'" + (d.category === "EXPENSE" ? " selected" : "") + ">EXPENSE</option>" +
        "<option value='PENDING'" + (d.category === "PENDING" ? " selected" : "") + ">PENDING</option>" +
      "</select></div>" +
      "<div><label style='font-size:12px;font-weight:600;'>Amount (₹)</label><input id='editAmt' type='number' step='0.01' class='ks-input' value='" + Number(d.netAmount) + "' required></div>" +
    "</div>" +
    "<button type='submit' class='ks-btn ks-btn-primary'>Save Changes to MySQL</button>" +
    "</form>";
  document.getElementById("ledgerModalBackdrop").style.display = "flex";
}

async function submitEditLedgerModal(e, id) {
  e.preventDefault();
  const amt = Number(document.getElementById("editAmt").value);
  const res = await fetch("/api/khata/entries/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({
      entryDate: document.getElementById("editEntryDate").value,
      billNumber: document.getElementById("editBillNumber").value,
      description: document.getElementById("editDesc").value,
      customerName: document.getElementById("editCust").value,
      category: document.getElementById("editCat").value,
      amount: amt,
      netAmount: amt,
    }),
  });
  if (res.ok) window.location.reload();
  return false;
}

function closeLedgerModal() {
  document.getElementById("ledgerModalBackdrop").style.display = "none";
}

async function deleteLedgerEntry(id) {
  const res = await fetch("/api/khata/entries/" + id, {
    method: "DELETE",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

// Module 3: Voice Assistant
function startSpeechRecognition() {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    showBanner("Speech recognition is unavailable in this browser. Type your message below.", true);
    return;
  }
  const lang = document.getElementById("voiceLang").value;
  const rec = new Rec();
  rec.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  rec.onresult = (ev) => {
    const text = ev.results[0][0].transcript;
    document.getElementById("voiceInput").value = text;
    sendVoiceMessage(text);
  };
  rec.start();
}

function sendVoiceForm(e) {
  e.preventDefault();
  const input = document.getElementById("voiceInput");
  if (!input.value.trim()) return false;
  sendVoiceMessage(input.value.trim());
  input.value = "";
  return false;
}

async function sendVoiceMessage(transcript) {
  const stream = document.getElementById("voiceChatStream");
  const lang = document.getElementById("voiceLang").value;

  const userDiv = document.createElement("div");
  userDiv.style.cssText = "padding:10px 14px;background:#0B4628;color:#fff;border-radius:12px;justify-self:end;max-width:80%;font-size:14px;";
  userDiv.textContent = transcript;
  stream.appendChild(userDiv);

  const res = await fetch("/api/voice/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({ transcript, language: lang }),
  });
  const data = await res.json();

  const botDiv = document.createElement("div");
  botDiv.style.cssText = "padding:12px 14px;background:#EDF6EB;border:1px solid #C6DFC3;border-radius:12px;max-width:85%;font-size:14px;";
  botDiv.textContent = data.reply || data.error || "Unable to respond.";
  stream.appendChild(botDiv);

  if (data.reply && "speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(data.reply);
    utter.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  }

  if (data.actionType && data.actionType !== "none" && data.proposedEntry) {
    const confirmBtn = document.createElement("button");
    confirmBtn.type = "button";
    confirmBtn.className = "ks-btn ks-btn-primary ks-btn-sm";
    confirmBtn.style.marginTop = "8px";
    confirmBtn.textContent = "Confirm & Save: " + data.proposedEntry.customerName + " (₹" + data.proposedEntry.amount + ")";
    confirmBtn.onclick = async () => {
      await fetch("/api/voice/confirm-action", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
        body: JSON.stringify({ actionType: data.actionType, historyId: data.historyId, ...data.proposedEntry }),
      });
      confirmBtn.textContent = "Saved to Ledger ✓";
      confirmBtn.disabled = true;
    };
    botDiv.appendChild(document.createElement("br"));
    botDiv.appendChild(confirmBtn);
  }
  stream.scrollTop = stream.scrollHeight;
}

// Module 4: Financial Analysis Charts & Snapshot Reports
function renderFinancialCharts() {
  const series = window.__MONTHLY_SERIES__ || [];
  renderMonthlyIncomeExpenseChart(series);
  renderMonthlyProfitTrendChart(series);
}

function renderMonthlyIncomeExpenseChart(series) {
  const canvas = document.getElementById("monthlyFinanceChart");
  if (!canvas || !series.length) return;
  const ctx = canvas.getContext("2d");
  const w = (canvas.width = canvas.parentElement.clientWidth - 44);
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const maxVal = Math.max(1000, ...series.flatMap((s) => [Number(s.income), Number(s.expense)]));
  const colW = w / series.length;

  series.forEach((pt, idx) => {
    const xBase = idx * colW + colW * 0.22;
    const barW = Math.min(34, colW * 0.25);
    const incH = (Number(pt.income) / maxVal) * (h - 55);
    const expH = (Number(pt.expense) / maxVal) * (h - 55);

    ctx.fillStyle = "#0B4628";
    ctx.fillRect(xBase, h - 30 - incH, barW, incH);

    ctx.fillStyle = "#A7C9AA";
    ctx.fillRect(xBase + barW + 6, h - 30 - expH, barW, expH);

    ctx.fillStyle = "#2A3931";
    ctx.font = "12px DM Sans, sans-serif";
    ctx.fillText(pt.month, xBase, h - 10);
  });
}

function renderMonthlyProfitTrendChart(series) {
  const canvas = document.getElementById("monthlyProfitChart");
  if (!canvas || !series.length) return;
  const ctx = canvas.getContext("2d");
  const w = (canvas.width = canvas.parentElement.clientWidth - 44);
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const profits = series.map((s) => Number(s.profit != null ? s.profit : Number(s.income) - Number(s.expense)));
  const maxVal = Math.max(1000, ...profits.map((v) => Math.abs(v)));
  const stepX = series.length > 1 ? (w - 60) / (series.length - 1) : 0;

  ctx.strokeStyle = "#166534";
  ctx.lineWidth = 3;
  ctx.beginPath();

  series.forEach((pt, idx) => {
    const x = series.length === 1 ? w / 2 : 30 + idx * stepX;
    const val = profits[idx];
    const y = h - 35 - (Math.max(0, val) / maxVal) * (h - 65);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  series.forEach((pt, idx) => {
    const x = series.length === 1 ? w / 2 : 30 + idx * stepX;
    const val = profits[idx];
    const y = h - 35 - (Math.max(0, val) / maxVal) * (h - 65);

    ctx.fillStyle = "#0B4628";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2A3931";
    ctx.font = "11px DM Sans, sans-serif";
    ctx.fillText(pt.month, x - 16, h - 10);
    ctx.fillText("₹" + Math.round(val).toLocaleString("en-IN"), x - 20, Math.max(14, y - 10));
  });
}

async function saveFinancialSnapshot() {
  const res = await fetch("/api/finance/report/save", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

async function draftPaymentReminder(customerName, amount, daysOverdue) {
  const lang = document.getElementById("globalLangSelect").value;
  const res = await fetch("/api/finance/reminder", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({ customerName, amount, daysOverdue, language: lang }),
  });
  const data = await res.json();
  document.getElementById("reminderMessageText").value = data.message || "";
  document.getElementById("whatsappLink").href =
    "https://wa.me/?text=" + encodeURIComponent(data.message || "");
  document.getElementById("reminderBox").style.display = "block";
}

async function markOverduePaid(id) {
  const res = await fetch("/api/finance/mark-paid/" + id, {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

// Module 5: Fairness Check & Readiness Snapshot
async function saveReadinessSnapshot() {
  const res = await fetch("/api/readiness/assess", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

async function runFairnessCheck() {
  const res = await fetch("/api/readiness/fairness-check", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({
      genderCategory: document.getElementById("simGender").value,
      location: document.getElementById("simLocation").value,
    }),
  });
  const data = await res.json();
  document.getElementById("fairnessResult").textContent =
    "Simulated Score: " + data.simulatedScore + "% · Demographic Bias Delta: " + data.biasDelta + "%";
}

// Module 6: Schemes
async function evaluateSchemes() {
  const res = await fetch("/api/schemes/evaluate", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

async function runSchemeWatcher() {
  const res = await fetch("/api/schemes/watch", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  const data = await res.json();
  showBanner(data.message || "Verified", false);
  setTimeout(() => window.location.reload(), 700);
}

// Module 7: Gap Closer & Rejection Recovery
async function runAndSaveGapAudit() {
  const res = await fetch("/api/gap-closer/audit", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
  });
  if (res.ok) window.location.reload();
}

async function uploadChecklistDoc(docId) {
  const input = document.getElementById("docFile-" + docId);
  if (!input || !input.files || !input.files[0]) {
    showBanner("Please select a file first before clicking Upload.", true);
    return;
  }
  const fd = new FormData();
  fd.append("file", input.files[0]);
  const res = await fetch("/api/documents/" + docId + "/upload", {
    method: "POST",
    headers: { ...getCsrfHeaders() },
    body: fd,
  });
  if (res.ok) window.location.reload();
}

async function analyzeRejectionNotice() {
  const btn = document.getElementById("rejectionAnalyzeBtn");
  const errBanner = document.getElementById("recoveryErrorBanner");
  const out = document.getElementById("recoveryOutput");
  errBanner.style.display = "none";

  const fd = new FormData();
  const txt = document.getElementById("rejectionText").value;
  const img = document.getElementById("rejectionImageInput");
  if (txt.trim()) fd.append("letterText", txt.trim());
  if (img.files && img.files[0]) fd.append("image", img.files[0]);

  btn.disabled = true;
  btn.textContent = "Analyzing with Gemini AI...";
  try {
    const res = await fetch("/api/recovery/analyze", {
      method: "POST",
      headers: { ...getCsrfHeaders() },
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to analyze rejection notice.");
    }
    out.style.display = "block";
    out.innerHTML =
      "<h4 style='margin:0 0 6px;color:#0B4628;'>" + escapeHtml(data.primaryReason || "") + "</h4>" +
      "<p style='font-size:13.5px;'>" + escapeHtml(data.plainExplanation || "") + "</p>" +
      "<strong style='font-size:13px;'>Corrective Steps (Saved to Gap-Closer Reports):</strong><ul style='font-size:13px;'>" +
      (data.correctiveSteps || []).map((s) => "<li>" + escapeHtml(s) + "</li>").join("") +
      "</ul>";
  } catch (err) {
    errBanner.textContent = "Diagnosis Error: " + err.message;
    errBanner.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "Diagnose & Build Recovery Plan";
  }
}

// Loan Pack Approval
async function toggleFileApproval(approved) {
  await fetch("/api/loan-pack/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getCsrfHeaders() },
    body: JSON.stringify({ approved }),
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

document.addEventListener("DOMContentLoaded", renderFinancialCharts);
