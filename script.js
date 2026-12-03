// =========================================================
// 0. JSON 데이터로 화면 그리기
//    data 폴더의 JSON 4개를 읽어서 index.html의 빈 칸에 채웁니다.
//    ※ fetch는 파일을 더블클릭해서 열면(file://) 동작하지 않습니다.
//       VS Code Live Server나 GitHub Pages에서 열어야 합니다.
// =========================================================

// 글자 안의 <, >, & 등이 태그로 해석되지 않게 바꿔주기
function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 버튼 하나 만들기
//   { label, href }          → 새 탭으로 여는 링크 (사이트 · GitHub)
//   { label, folder, docs }  → PDF 미리보기 팝업 버튼 (수행계획서 등)
function linkButton(link, title) {
  if (link.docs) {
    return `<button type="button" class="link-btn link-sm js-docs" data-title="${esc(title)}" data-folder="${esc(link.folder)}" data-docs="${esc(link.docs)}">${esc(link.label)}</button>`;
  }
  return `<a class="link-btn link-sm" href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.label)}</a>`;
}

// ---------- 첫 화면 (profile.json) ----------
function renderHero(p) {
  document.getElementById("hero").innerHTML = `
    <div class="hero-main">
      <p class="hero-eyebrow">PROFILE</p>
      <h1 class="hero-name">${esc(p.name)}</h1>
      <p class="hero-en">${esc(p.nameEn)} <span class="hero-birth">${esc(p.birth)}</span></p>
      <div class="hero-actions">
        <button type="button" class="pill-btn pill-primary js-popup" data-title="이메일" data-value="${esc(p.email)}"><img src="icons/mail.svg" alt="" width="16" height="16">이메일</button>
        <button type="button" class="pill-btn pill-primary js-popup" data-title="GitHub" data-value="${esc(p.github)}" data-link="${esc(p.github)}"><img src="icons/github.svg" alt="" width="16" height="16">GitHub</button>
      </div>
    </div>
    <div class="hero-side">
      <div>
        <p class="hero-label">CURRENTLY</p>
        <p class="hero-role">${esc(p.currently.role)}</p>
        <p class="hero-org">@ ${esc(p.currently.org)}</p>
        <p class="hero-period">${esc(p.currently.period)}</p>
      </div>
      <div>
        <p class="hero-label">FOCUS</p>
        <div class="focus-tags">${p.focus.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      </div>
    </div>`;
}

// ---------- 상세 카드 (experience.json · projects.json 공용) ----------
//   groups가 하나이고 label이 없으면 → 주요 성과 목록 하나
//   label이 있으면 → "리팩터링 · 개인" 같은 묶음 이름 + 버튼 + 목록
function renderCard(c) {
  const badge = c.badge ? `<span class="badge">${esc(c.badge)}</span>` : "";
  const topLinks = (c.links || []).map((l) => linkButton(l, c.name)).join("");

  const groups = (c.groups || [])
    .map((g) => {
      const label = g.label
        ? `<div class="pr-label-row"><p class="pr-label">${esc(g.label)}</p>${(g.links || []).map((l) => linkButton(l, c.name)).join("")}</div>`
        : "";
      const points = g.points.map((pt) => `<li>${esc(pt)}</li>`).join("");
      return `${label}<ul class="pr-points">${points}</ul>`;
    })
    .join("");

  return `
    <li class="t-item">
      <span class="t-dot" aria-hidden="true"></span>
      <article class="pr-card">
        <div class="pr-head"><img class="ic" src="icons/${esc(c.icon)}.svg" alt="" width="18" height="18"><h3 class="pr-name">${esc(c.name)}</h3>${badge}</div>
        <p class="pr-sub">${esc(c.sub)}</p>
        <div class="pr-meta"><span class="pr-date"><img class="ic ic-sm" src="icons/calendar.svg" alt="" width="14" height="14">${esc(c.period)}</span>${topLinks}</div>
        <p class="pr-block">주요 성과</p>
        ${groups}
        <p class="pr-block">${esc(c.techTitle || "사용 기술")}</p>
        <div class="pr-tags">${c.tech.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      </article>
    </li>`;
}

// ---------- 그 밖의 이력 (more.json) ----------
//   한 줄 = 이름 · 설명 | 날짜
function renderRows(items) {
  return `<ul class="m-list">${items
    .map((i) => `<li class="m-row"><div><p class="m-name">${esc(i.name)}</p><p class="m-sub">${esc(i.sub)}</p></div><span class="m-date">${esc(i.date)}</span></li>`)
    .join("")}</ul>`;
}

function renderMoreGroup(g) {
  // subgroups가 있으면(자격증) IT · 기타처럼 작은 분류로 나눠서 표시
  const count = g.subgroups ? g.subgroups.reduce((n, s) => n + s.items.length, 0) : g.items.length;
  const body = g.subgroups
    ? g.subgroups.map((s) => `<p class="m-label">${esc(s.label)}</p>${renderRows(s.items)}`).join("")
    : renderRows(g.items);
  return `
    <div class="m-group${g.wide ? " m-wide" : ""}">
      <h3 class="m-title">${esc(g.title)} <span class="m-count">${count}</span></h3>
      ${body}
    </div>`;
}

// ---------- JSON 4개를 한꺼번에 읽어서 그리기 ----------
async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path + " 를 불러오지 못했습니다");
  return res.json();
}

async function renderAll() {
  try {
    const [profile, experience, projects, more] = await Promise.all([
      loadJSON("data/profile.json"),
      loadJSON("data/experience.json"),
      loadJSON("data/projects.json"),
      loadJSON("data/more.json"),
    ]);
    renderHero(profile);
    document.getElementById("experience-list").innerHTML = experience.map(renderCard).join("");
    document.getElementById("projects-list").innerHTML = projects.map(renderCard).join("");
    document.getElementById("more-grid").innerHTML = more.map(renderMoreGroup).join("");
  } catch (err) {
    console.error(err);
    document.getElementById("hero").innerHTML =
      '<p class="hero-org">데이터를 불러오지 못했습니다. Live Server나 GitHub Pages에서 열어주세요.</p>';
  }
  updateActive(); // 내용이 채워진 뒤 메뉴 강조 다시 계산
}

// ---------------------------------------------------------
// 1. 상단 메뉴: 스크롤 위치에 맞춰 지금 보는 섹션 강조
//    화면 위에서 OFFSET(px) 지점을 지난 섹션 중 가장 아래 것을 '보고 있는 섹션'으로 판단
// ---------------------------------------------------------
const links = [...document.querySelectorAll(".nav-link")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
const OFFSET = 120;
let lockUntil = 0; // 메뉴 클릭 직후 잠깐 자동 판단을 멈추는 시각

function setActive(id) {
  links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
}

function updateActive() {
  if (Date.now() < lockUntil) return;
  let current = null;
  sections.forEach((sec) => {
    if (sec && sec.getBoundingClientRect().top - OFFSET <= 0) current = sec;
  });
  // 페이지 맨 아래에 닿으면 마지막 섹션 강조
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }
  setActive(current ? current.id : "");
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateActive();
    ticking = false;
  });
});

// 메뉴를 누르면 바로 강조하고, 이동하는 1초 동안은 자동 판단 멈춤
links.forEach((a) => {
  a.addEventListener("click", () => {
    setActive(a.getAttribute("href").slice(1));
    lockUntil = Date.now() + 1000;
  });
});

// ---------------------------------------------------------
// 2. 이메일 · GitHub 주소 팝업
//    .js-popup 버튼의 data-title, data-value를 팝업에 넣고 띄웁니다.
//    data-link가 있으면 "바로가기" 버튼을 보여주고 그 주소로 연결합니다.
//    ※ 버튼이 JSON으로 나중에 만들어지므로, 문서 전체에서 클릭을 받아 처리합니다.
// ---------------------------------------------------------
const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popup-title");
const popupValue = document.getElementById("popup-value");
const copyBtn = document.getElementById("popup-copy");
const goBtn = document.getElementById("popup-go");

function openPopup(btn) {
  popupTitle.textContent = btn.dataset.title;
  popupValue.textContent = btn.dataset.value;
  copyBtn.textContent = "복사";
  // 바로가기: data-link가 있을 때만 보이기 (GitHub)
  goBtn.hidden = !btn.dataset.link;
  if (btn.dataset.link) goBtn.href = btn.dataset.link;
  popup.showModal(); // 화면 가운데에 팝업 열기 (ESC로도 닫힘)
}

// 복사 버튼
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(popupValue.textContent);
    copyBtn.textContent = "복사됨";
  } catch {
    copyBtn.textContent = "직접 선택해 복사해주세요";
  }
});

// 닫기 버튼 · 바깥 클릭으로 닫기
document.getElementById("popup-close").addEventListener("click", () => popup.close());
popup.addEventListener("click", (e) => {
  if (e.target === popup) popup.close();
});

// ---------------------------------------------------------
// 3. 프로젝트 문서 미리보기 팝업
//    PDF 위치 = data-folder + "/" + data-docs + ".pdf" (여러 개면 쉼표로 → 탭)
//    탭 이름 = 파일 이름 끝의 문서종류(DOC_TYPES), 없으면 버튼 글자
// ---------------------------------------------------------
const DOC_TYPES = {
  plan: "수행계획서",
  report: "결과보고서",
  design: "화면설계서",
  summary: "프로젝트정리",
};

function docLabel(file, fallback) {
  const type = Object.keys(DOC_TYPES).find((t) => file.endsWith("-" + t));
  return type ? DOC_TYPES[type] : fallback;
}

const docPopup = document.getElementById("doc-popup");
const docTitle = document.getElementById("doc-title");
const docTabs = document.getElementById("doc-tabs");
const docFrame = document.getElementById("doc-frame");
const docOpen = document.getElementById("doc-open");

function showDoc(folder, key) {
  const src = folder + "/" + key + ".pdf";
  // 도구 막대 · 미리보기 칸 숨기고 가로 폭에 맞추기 (크롬 · 엣지)
  docFrame.src = src + "#toolbar=0&navpanes=0&view=FitH";
  docOpen.href = src; // "새 탭에서 크게 보기" 주소
  docTabs.querySelectorAll(".doc-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.key === key));
}

function openDocs(btn) {
  const folder = btn.dataset.folder;
  const keys = btn.dataset.docs.split(",").map((k) => k.trim());
  docTitle.textContent = btn.dataset.title;
  docTabs.innerHTML = "";
  keys.forEach((key) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "doc-tab";
    tab.dataset.key = key;
    tab.textContent = docLabel(key, btn.textContent.trim());
    tab.addEventListener("click", () => showDoc(folder, key));
    docTabs.appendChild(tab);
  });
  showDoc(folder, keys[0]);
  docPopup.showModal();
}

// 닫기 버튼 · 바깥 클릭 · ESC로 닫기 (닫힐 때 PDF 비우기)
document.getElementById("doc-close").addEventListener("click", () => docPopup.close());
docPopup.addEventListener("click", (e) => {
  if (e.target === docPopup) docPopup.close();
});
docPopup.addEventListener("close", () => {
  docFrame.src = "";
});

// ---------------------------------------------------------
// 4. 버튼 클릭 연결 (주소 팝업 · 문서 팝업)
//    JSON으로 나중에 생기는 버튼도 동작하도록 문서 전체에서 한 번에 받습니다.
// ---------------------------------------------------------
document.addEventListener("click", (e) => {
  const popupBtn = e.target.closest(".js-popup");
  if (popupBtn) return openPopup(popupBtn);
  const docBtn = e.target.closest(".js-docs");
  if (docBtn) return openDocs(docBtn);
});

// 시작: JSON을 읽어서 화면 그리기
renderAll();
