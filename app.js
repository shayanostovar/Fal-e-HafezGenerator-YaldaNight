const $ = (s) => document.querySelector(s);

let HAFEZ = [];
let LAST_MOBILE = "";

// ✅ Google Apps Script Web App URL
const LEADS_ENDPOINT = "https://script.google.com/macros/s/AKfycbwaDK705gRinjFlv90Sgq1wOUVyMXxjfsTUBfHPeJMBq4SOBXfgAdkxkORxtgdXtehy/exec";

const formSection = $("#formSection");
const form = $("#falForm");
const mobileInput = $("#mobile");

const poemName = $("#poemName");
const poemText = $("#poemText");
const metaText = $("#metaText");

// وضعیت حذف شده
const statusBadge = $("#statusBadge");

const againBtn = $("#againBtn");
const copyBtn = $("#copyBtn");
const shareBtn = $("#shareBtn");

const summaryBox = $("#summaryBox");
const summaryText = $("#summaryText");

const loadingOverlay = $("#loadingOverlay");
const loadingTitle = $("#loadingTitle");
const loadingSub = $("#loadingSub");

const LOADING_LINES = [
  { t: "حافظ در حال گشودن فال شماست…", s: "یک لحظه صبر کن 🍉" },
  { t: "دانه‌های انار می‌چرخند…", s: "فال داره می‌رسه…" },
  { t: "نیتت ثبت شد…", s: "حافظ جواب می‌دهد…" },
  { t: "کتاب باز شد…", s: "غزل انتخاب شد ✅" }
];

function validateMobile(m){
  return /^09\d{9}$/.test(m);
}
function maskMobile(m){
  return m.slice(0,4) + "****" + m.slice(8);
}

/**
 * ✅ ارسال شماره به Google Sheet بدون CORS
 * با GET و Image beacon (روی لوکال file:// هم کار می‌کند)
 */
function saveLead(mobile){
  if(!LEADS_ENDPOINT) return;
  const url = `${LEADS_ENDPOINT}?mobile=${encodeURIComponent(mobile)}&t=${Date.now()}`;
  const img = new Image();
  img.src = url;
}

function showLoading(){
  const pick = LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)];
  loadingTitle.textContent = pick.t;
  loadingSub.textContent = pick.s;
  loadingOverlay.classList.remove("hidden");
  loadingOverlay.setAttribute("aria-hidden", "false");
}
function hideLoading(){
  loadingOverlay.classList.add("hidden");
  loadingOverlay.setAttribute("aria-hidden", "true");
}
function enterFortuneMode(){
  document.body.classList.add("show-fortune-only");
  if(formSection) formSection.classList.add("hidden");
}
function pickRandom(){
  return HAFEZ[Math.floor(Math.random() * HAFEZ.length)];
}

/**
 * ✅ نمایش امن و استاندارد: هر بیت = 2 خط (مصراع‌ها)، بین بیت‌ها یک خط خالی
 */
function renderCouplets(couplets){
  if(!Array.isArray(couplets) || !couplets.length) return "";
  return couplets
    .map(c => {
      const a = (c.a || "").trim();
      const b = (c.b || "").trim();
      if(!a && !b) return "";
      return `${a}\n${b}`.trim();
    })
    .filter(Boolean)
    .join("\n\n");
}

/**
 * ✅ نرمال‌سازی بدون خراب‌کاری:
 * - اگر poem_text newline دارد → فقط تمیزکاری خفیف
 * - اگر ندارد → از couplets استفاده کن
 */
function normalizePoemForUI(fal){
  const pt = (fal && fal.poem_text) ? String(fal.poem_text).replace(/\r/g, "").trim() : "";

  if(pt.includes("\n")){
    return pt
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  const fromCouplets = renderCouplets(fal?.couplets);
  if(fromCouplets) return fromCouplets;

  return pt; // بهتر از خراب کردن
}

function reveal(el){
  if(!el) return;
  el.classList.remove("reveal");
  void el.offsetWidth;
  el.classList.add("reveal");
}

function showFal(fal, mobile){
  poemName.textContent = fal.title || `غزل #${fal.id}`;

  const poem = normalizePoemForUI(fal);
  poemText.textContent = poem || "متن غزل موجود نیست.";
  reveal(poemText);

  const s = (fal.summary || "").trim();
  if(s){
    summaryText.textContent = s;
    summaryBox.classList.remove("hidden");
    reveal(summaryBox);
  }else{
    summaryBox.classList.add("hidden");
  }

  const stamp = new Date().toLocaleString("fa-IR");
  metaText.textContent = `برای ${maskMobile(mobile)} — ${stamp}`;

  if(statusBadge) statusBadge.classList.add("hidden");
}

function initDataset(){
  if(Array.isArray(window.__HAFEZ__) && window.__HAFEZ__.length){
    HAFEZ = window.__HAFEZ__;
    if(statusBadge) statusBadge.classList.add("hidden");
    // متن‌های قبلاً در HTML تنظیم شده‌اند
    return true;
  }
  if(statusBadge) statusBadge.classList.add("hidden");
  metaText.textContent = "دیتاست لود نشد. فایل hafez-data.js باید کنار index.html باشد.";
  return false;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const mobile = (mobileInput.value || "").trim();

  if(!validateMobile(mobile)){
    alert("شماره موبایل را درست وارد کن (مثلاً 09123456789).");
    mobileInput.focus();
    return;
  }
  if(!HAFEZ.length){
    alert("دیتاست هنوز لود نشده. hafez-data.js را چک کن.");
    return;
  }

  LAST_MOBILE = mobile;

  // ✅ همینجا شماره ذخیره میشه
  saveLead(mobile);

  showLoading();
  setTimeout(() => {
    showFal(pickRandom(), mobile);
    hideLoading();
    enterFortuneMode();
  }, 1100);
});

againBtn.addEventListener("click", () => {
  if(!HAFEZ.length){
    alert("دیتاست هنوز لود نشده.");
    return;
  }
  if(!LAST_MOBILE){
    alert("اول شماره موبایل را وارد کن و فال بگیر.");
    return;
  }

  showLoading();
  setTimeout(() => {
    showFal(pickRandom(), LAST_MOBILE);
    hideLoading();
  }, 700);
});

copyBtn.addEventListener("click", async () => {
  const text = `${poemName.textContent}\n\n${(summaryText?.textContent||"")}\n\n${poemText.textContent}`;
  try{
    await navigator.clipboard.writeText(text);
    alert("متن فال کپی شد ✅");
  }catch{
    alert("کپی نشد (دسترسی کلیپ‌بورد).");
  }
});

shareBtn.addEventListener("click", async () => {
  const text = `${poemName.textContent}\n\n${(summaryText?.textContent||"")}\n\n${poemText.textContent}`;
  if(navigator.share){
    try{ await navigator.share({ title: "فال حافظ", text }); }catch{}
  }else{
    alert("Share روی این مرورگر فعال نیست. از کپی استفاده کن.");
  }
});

initDataset();
