const usernameInput = document.getElementById("usernameInput");
const checkBtn = document.getElementById("checkBtn");
const clearBtn = document.getElementById("clearBtn");
const openBtn = document.getElementById("openBtn");

const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const resultContent = document.getElementById("resultContent");
const resultSubtitle = document.getElementById("resultSubtitle");
const photoSubtitle = document.getElementById("photoSubtitle");

const userStatusEl = document.getElementById("userStatus");
const accountStatusEl = document.getElementById("accountStatus");
const nameInput = document.getElementById("nameInput");
const ageInput = document.getElementById("ageInput");
const birthInput = document.getElementById("birthInput");
const regInput = document.getElementById("regInput");
const photoGallery = document.getElementById("photoGallery");
const historyBody = document.getElementById("historyBody");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");
const toast = document.getElementById("toast");

const historyResults = [];
const MAX_HISTORY = 5;
let toastTimer = null;

/* ── Helpers ── */

function showToast(message, type = "") {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast${type ? ` ${type}` : ""}`;
  toast.classList.remove("hidden");
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function setBadge(el, text, type) {
  el.textContent = text;
  el.className = `badge ${type}`;
}

function showView(view) {
  emptyState.classList.toggle("hidden", view !== "empty");
  loadingState.classList.toggle("hidden", view !== "loading");
  resultContent.classList.toggle("hidden", view !== "result");
}

function formatRegDate(regDate) {
  if (!regDate) return { text: "", cls: "" };

  const today = new Date();
  const registered = new Date(regDate.replace(" ", "T"));
  const days = Math.floor((today - registered) / 86400000);

  let suffix = "";
  let cls = "reg-recent";

  if (days > 365) {
    suffix = ` (${days} days — over 1 year)`;
    cls = "reg-old";
  } else if (days > 210) {
    suffix = ` (${days} days — over 7 months)`;
    cls = "reg-very-old";
  } else if (days > 90) {
    suffix = ` (${days} days — over 3 months)`;
    cls = "reg-very-old";
  } else if (days > 30) {
    suffix = ` (${days} days — over 1 month)`;
    cls = "reg-medium";
  } else if (days > 7) {
    suffix = ` (${days} days — over 1 week)`;
    cls = "reg-recent";
  } else {
    suffix = ` (${days} days)`;
    cls = "reg-recent";
  }

  return { text: `${regDate}${suffix}`, cls };
}

function openLightbox(src) {
  lightboxImg.src = src;
  lightbox.classList.remove("hidden");
}

function closeLightbox() {
  lightbox.classList.add("hidden");
  lightboxImg.src = "";
}

/* ── Reset ── */

function resetForm() {
  usernameInput.value = "";
  showView("empty");
  resultSubtitle.textContent = "Waiting for input…";
  photoSubtitle.textContent = "No photos loaded yet";
  setBadge(userStatusEl, "—", "neutral");
  setBadge(accountStatusEl, "—", "neutral");
  nameInput.value = "";
  ageInput.value = "";
  birthInput.value = "";
  regInput.value = "";
  regInput.className = "";
  photoGallery.className = "photo-gallery empty";
  photoGallery.innerHTML = `
    <div class="photo-empty">
      <i class="fa-regular fa-image"></i>
      <span>Photos will appear here after a successful check</span>
    </div>`;
}

/* ── Photos ── */

function renderPhotos(photos) {
  if (!photos || photos.length === 0) {
    photoGallery.className = "photo-gallery empty";
    photoGallery.innerHTML = `
      <div class="photo-empty">
        <i class="fa-regular fa-image"></i>
        <span>No photos available for this account</span>
      </div>`;
    photoSubtitle.textContent = "0 photos found";
    return;
  }

  photoSubtitle.textContent = `${photos.length} photo${photos.length > 1 ? "s" : ""} found`;
  photoGallery.className = "photo-gallery";
  photoGallery.innerHTML = "";

  const banner = document.createElement("div");
  banner.className = "photo-banner";

  const mainImg = document.createElement("img");
  mainImg.src = photos[0];
  mainImg.className = "main-photo";
  mainImg.alt = "Main profile photo";
  mainImg.onclick = () => openLightbox(mainImg.src);
  banner.appendChild(mainImg);

  if (photos.length > 1) {
    const strip = document.createElement("div");
    strip.className = "thumb-strip";
    photos.forEach((url, i) => {
      const thumb = document.createElement("img");
      thumb.src = url;
      thumb.alt = `Photo ${i + 1}`;
      if (i === 0) thumb.classList.add("active");
      thumb.onclick = () => {
        mainImg.src = url;
        strip.querySelectorAll("img").forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
      };
      strip.appendChild(thumb);
    });
    banner.appendChild(strip);
  }

  photoGallery.appendChild(banner);
}

/* ── History ── */

function accountBadge(status) {
  const map = {
    normal: '<span class="td-badge normal">Normal</span>',
    banned: '<span class="td-badge banned">Banned</span>',
    limited: '<span class="td-badge banned">Limited</span>',
    not_found: '<span class="td-badge missing">—</span>'
  };
  return map[status] || `<span class="td-badge">${status}</span>`;
}

function renderHistory() {
  if (historyResults.length === 0) {
    historyBody.innerHTML = `
      <tr class="history-empty-row">
        <td colspan="7">No checks yet — run your first lookup above.</td>
      </tr>`;
    return;
  }

  historyBody.innerHTML = "";
  historyResults.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>@${item.username}</strong></td>
      <td>${item.exists
        ? '<span class="td-badge exists">Exists</span>'
        : '<span class="td-badge missing">Not Found</span>'}</td>
      <td>${accountBadge(item.accountStatus)}</td>
      <td>${item.name || "—"}</td>
      <td>${item.age ?? "—"}</td>
      <td>${item.regDate || "—"}</td>
      <td>${item.photos?.length || 0}</td>`;
    historyBody.appendChild(tr);
  });
}

/* ── Apply result ── */

function applyResult(result) {
  showView("result");
  resultSubtitle.textContent = `Results for @${result.username}`;

  if (!result.exists) {
    setBadge(userStatusEl, "Username Not Found", "bad");
    setBadge(accountStatusEl, "—", "neutral");
    nameInput.value = "";
    ageInput.value = "";
    birthInput.value = "";
    regInput.value = "";
    regInput.className = "";
    renderPhotos([]);
    return;
  }

  setBadge(userStatusEl, "Username Exists", "good");

  const label = result.statusText || result.accountStatus;
  if (result.accountStatus === "normal") {
    setBadge(accountStatusEl, label || "Normal — matching OK", "good");
  } else if (result.accountStatus === "limited") {
    setBadge(accountStatusEl, label || "Limited", "warn");
  } else if (result.accountStatus === "banned") {
    setBadge(accountStatusEl, label || "Banned / Limited", "bad");
  } else {
    setBadge(accountStatusEl, label || result.accountStatus, "neutral");
  }

  nameInput.value = result.name || "";
  ageInput.value = result.age != null ? `${result.age}` : "";

  birthInput.value = result.birthDate || "";

  const reg = formatRegDate(result.regDate);
  regInput.value = reg.text;
  regInput.className = reg.cls;

  renderPhotos(result.photos || []);
}

/* ── Check ── */

async function checkUser() {
  const username = usernameInput.value.trim();
  if (!username) {
    showToast("Please enter a username.", "error");
    usernameInput.focus();
    return;
  }

  checkBtn.disabled = true;
  checkBtn.querySelector("span").textContent = "Checking…";
  showView("loading");
  resultSubtitle.textContent = `Scanning @${username}…`;

  try {
    const response = await fetch(`/api/check-user?username=${encodeURIComponent(username)}`);
    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();
    applyResult(result);

    historyResults.unshift(result);
    if (historyResults.length > MAX_HISTORY) historyResults.length = MAX_HISTORY;
    renderHistory();

    document.getElementById("photoPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch {
    showView("empty");
    resultSubtitle.textContent = "Check failed — try again";
    showToast("Check failed. Please try again.", "error");
  } finally {
    checkBtn.disabled = false;
    checkBtn.querySelector("span").textContent = "Start Check";
  }
}

/* ── Events ── */

checkBtn.addEventListener("click", checkUser);
clearBtn.addEventListener("click", resetForm);
openBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (!username) {
    showToast("Enter a username first.", "error");
    return;
  }
  window.open(`https://tinder.com/@${encodeURIComponent(username)}`, "_blank");
});

usernameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") checkUser();
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

resetForm();
renderHistory();
