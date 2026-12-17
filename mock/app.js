(() => {
  const reasonLabels = {
    TRAIN_DELAY: "電車遅延",
    TRAFFIC_DELAY: "交通事情",
    PERSONAL: "私用",
    WEATHER: "天候",
    OTHER: "その他"
  };
  const ownEmployeeId = "E1024";
  const storageKey = "attendance-notice-mock-records";
  const sampleNotices = [
    { id: "LN-20261217-03", employee: "佐藤 健太", employeeId: "E0831", team: "営業第一チーム", date: "2026-12-17", created: "2026/12/17 08:08", arrival: "09:20", route: "JR中央線", station: "中野駅〜新宿駅", reason: "TRAIN_DELAY", detail: "車両点検の影響で運転を見合わせています。" },
    { id: "LN-20261217-02", employee: "鈴木 美咲", employeeId: "E1108", team: "営業第一チーム", date: "2026-12-17", created: "2026/12/17 07:54", arrival: "09:10", route: "東京メトロ東西線", station: "葛西駅〜大手町駅", reason: "TRAFFIC_DELAY", detail: "運転間隔の調整により遅れています。" },
    { id: "LN-20261216-01", employee: "山田 花子", employeeId: ownEmployeeId, team: "営業第一チーム", date: "2026-12-16", created: "2026/12/16 08:16", arrival: "09:15", route: "JR山手線", station: "新宿駅〜東京駅", reason: "TRAIN_DELAY", detail: "車両点検による遅延のため。" },
    { id: "LN-20261212-01", employee: "山田 花子", employeeId: ownEmployeeId, team: "営業第一チーム", date: "2026-12-12", created: "2026/12/12 08:14", arrival: "09:30", route: "JR山手線", station: "新宿駅〜東京駅", reason: "TRAIN_DELAY", detail: "車両点検の影響で到着が遅れる見込みです。" },
    { id: "LN-20261210-02", employee: "高橋 直人", employeeId: "E0765", team: "営業第一チーム", date: "2026-12-10", created: "2026/12/10 08:21", arrival: "09:05", route: "都営大江戸線", station: "練馬駅〜新宿駅", reason: "WEATHER", detail: "強風の影響により運転速度を調整しています。" }
  ];
  const pageTitles = {
    login: "ログイン",
    home: "ホーム",
    register: "遅刻連絡の登録",
    list: "本人の連絡一覧",
    "my-detail": "本人の連絡詳細",
    search: "管理者検索",
    results: "検索結果",
    "admin-detail": "管理者詳細"
  };

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function readSavedNotices() {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Could not read mock records from local storage.", error);
      return [];
    }
  }

  let savedNotices = readSavedNotices();
  const notices = [...savedNotices, ...sampleNotices];

  function writeSavedNotices() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedNotices));
      return true;
    } catch (error) {
      console.error("Could not save mock record to local storage.", error);
      showToast("モックデータを保存できません。ローカルサーバー経由で開いてください。");
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function prettyDate(date) {
    const [year, month, day] = date.split("-");
    return `${year}/${month}/${day}`;
  }

  function reasonPill(code) {
    return `<span class="reason"><span class="reason-mark"></span>${escapeHtml(reasonLabels[code] || code)}</span>`;
  }

  function personCell(item) {
    const initials = item.employee.split(" ").map(part => part[0]).join("");
    return `<span class="employee"><span class="mini-avatar">${escapeHtml(initials)}</span><span><strong>${escapeHtml(item.employee)}</strong><small>${escapeHtml(item.employeeId)}</small></span></span>`;
  }

  function getCurrentLocalDate() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function sortedNotices(items) {
    return [...items].sort((a, b) => b.date.localeCompare(a.date) || b.created.localeCompare(a.created));
  }

  function renderHome() {
    const tbody = document.getElementById("homeRecentRows");
    if (!tbody) return;
    const own = sortedNotices(notices.filter(item => item.employeeId === ownEmployeeId));
    tbody.innerHTML = own.slice(0, 3).map(item =>
      `<tr><td>${prettyDate(item.date)}</td><td>${escapeHtml(item.arrival)}</td><td>${escapeHtml(item.route)}</td><td>${reasonPill(item.reason)}</td></tr>`
    ).join("");
    const count = document.getElementById("yearCount");
    if (count) count.innerHTML = `${own.length}<span class="stat-unit">件</span>`;
  }

  function renderMyList() {
    const tbody = document.getElementById("myNoticeRows");
    if (!tbody) return;
    const own = sortedNotices(notices.filter(item => item.employeeId === ownEmployeeId));
    tbody.innerHTML = own.map(item =>
      `<tr><td>${prettyDate(item.date)}</td><td>${escapeHtml(item.created)}</td><td>${escapeHtml(item.arrival)}</td><td>${escapeHtml(item.route)}</td><td>${reasonPill(item.reason)}</td><td><a class="link-button" href="my-detail.html?id=${encodeURIComponent(item.id)}">詳細を見る →</a></td></tr>`
    ).join("");
    const count = document.getElementById("myListCount");
    if (count) count.textContent = `全${own.length}件を表示`;
  }

  function renderDetail(targetId, item) {
    const target = document.getElementById(targetId);
    if (!target || !item) return;
    const fields = [
      ["遅刻対象日", prettyDate(item.date)],
      ["到着予定時刻", item.arrival],
      ["路線名", item.route],
      ["利用駅／区間", item.station || "—"],
      ["遅刻理由", reasonLabels[item.reason] || item.reason],
      ["理由の補足", item.detail || "—"]
    ];
    target.innerHTML = fields.map(([label, value]) =>
      `<div class="detail-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`
    ).join("");
  }

  function selectedNotice(defaultId) {
    const id = new URLSearchParams(window.location.search).get("id") || defaultId;
    return notices.find(item => item.id === id);
  }

  function renderMyDetail() {
    if (!document.getElementById("myDetailId")) return;
    const item = selectedNotice("LN-20261212-01");
    if (!item) {
      showToast("指定された連絡が見つかりません。");
      return;
    }
    document.getElementById("myDetailId").textContent = item.id;
    document.getElementById("myDetailCreated").textContent = item.created;
    renderDetail("myDetailFields", item);
  }

  function renderAdminDetail() {
    if (!document.getElementById("adminDetailId")) return;
    const item = selectedNotice(sampleNotices[0].id);
    if (!item) {
      showToast("指定された連絡が見つかりません。");
      return;
    }
    document.getElementById("adminDetailId").textContent = item.id;
    document.getElementById("adminPersonAvatar").textContent = item.employee.split(" ")[0].slice(0, 2);
    document.getElementById("adminPersonName").textContent = item.employee;
    document.getElementById("adminPersonNumber").textContent = `社員番号 ${item.employeeId}`;
    document.getElementById("adminTeam").textContent = item.team;
    document.getElementById("adminDetailCreated").textContent = item.created;
    renderDetail("adminDetailFields", item);
  }

  function filterNotices(params) {
    const from = params.get("from") || "";
    const to = params.get("to") || "";
    const employee = params.get("employee") || "";
    const route = (params.get("route") || "").trim().toLowerCase();
    const reason = params.get("reason") || "";
    const keyword = (params.get("keyword") || "").trim().toLowerCase();
    return sortedNotices(notices.filter(item => {
      const searchable = `${item.employee} ${item.employeeId} ${item.team} ${item.route} ${item.station} ${item.detail} ${reasonLabels[item.reason]}`.toLowerCase();
      return (!from || item.date >= from) &&
        (!to || item.date <= to) &&
        (!employee || `${item.employee}（${item.employeeId}）` === employee) &&
        (!route || item.route.toLowerCase().includes(route)) &&
        (!reason || item.reason === reason) &&
        (!keyword || searchable.includes(keyword));
    }));
  }

  function renderSummaries(items) {
    const routeCounts = {};
    const reasonCounts = {};
    items.forEach(item => {
      routeCounts[item.route] = (routeCounts[item.route] || 0) + 1;
      const label = reasonLabels[item.reason] || item.reason;
      reasonCounts[label] = (reasonCounts[label] || 0) + 1;
    });
    const summaryHtml = counts => {
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      if (!entries.length) return `<div class="empty">集計できるデータがありません。</div>`;
      return entries.slice(0, 4).map(([label, count]) =>
        `<div class="meta-row"><span>${escapeHtml(label)}</span><strong>${count} 件</strong></div>`
      ).join("");
    };
    document.getElementById("routeSummary").innerHTML = summaryHtml(routeCounts);
    document.getElementById("reasonSummary").innerHTML = summaryHtml(reasonCounts);
  }

  function renderResults() {
    const params = new URLSearchParams(window.location.search);
    const items = filterNotices(params);
    const rows = document.getElementById("resultRows");
    if (!items.length) {
      rows.innerHTML = `<tr><td colspan="7" class="empty">条件に一致する連絡はありません。</td></tr>`;
    } else {
      rows.innerHTML = items.map(item =>
        `<tr><td>${prettyDate(item.date)}</td><td>${personCell(item)}</td><td>${escapeHtml(item.team)}</td><td>${escapeHtml(item.arrival)}</td><td>${escapeHtml(item.route)}</td><td>${reasonPill(item.reason)}</td><td><a class="link-button" href="admin-detail.html?id=${encodeURIComponent(item.id)}">詳細 →</a></td></tr>`
      ).join("");
    }
    document.getElementById("resultCount").textContent = items.length;
    document.getElementById("resultFooter").textContent = `1〜${items.length}件 / ${items.length}件（モックデータ）`;
    renderSummaries(items);

    const active = ["営業第一チーム"];
    active.push(params.get("from") || params.get("to")
      ? `${params.get("from") || "指定なし"} 〜 ${params.get("to") || "指定なし"}`
      : "全期間");
    if (params.get("employee")) active.push(params.get("employee"));
    if (params.get("route")) active.push(`路線: ${params.get("route")}`);
    if (params.get("reason")) active.push(`理由: ${reasonLabels[params.get("reason")]}`);
    if (params.get("keyword")) active.push(`キーワード: ${params.get("keyword")}`);
    document.getElementById("activeFilters").innerHTML = active.map(value =>
      `<span class="filter-chip">${escapeHtml(value)}</span>`
    ).join("");
  }

  function bindPageNavigation() {
    document.querySelectorAll("[data-go]").forEach(button => {
      button.addEventListener("click", () => {
        window.location.href = `${button.dataset.go}.html`;
      });
    });
    document.querySelectorAll("[data-preset]").forEach(button => {
      button.addEventListener("click", () => {
        const today = getCurrentLocalDate();
        if (button.dataset.preset === "today") {
          document.getElementById("fromDate").value = today;
          document.getElementById("toDate").value = today;
        } else if (button.dataset.preset === "route") {
          document.getElementById("routeSearch").value = "山手線";
        } else {
          document.getElementById("employeeSearch").value = "山田 花子（E1024）";
        }
        document.getElementById("searchForm").requestSubmit();
      });
    });
  }

  function bindForms() {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", event => {
        event.preventDefault();
        const error = document.getElementById("loginError");
        if (!document.getElementById("loginEmployee").value.trim() ||
            !document.getElementById("loginPassword").value) {
          error.classList.add("show");
          return;
        }
        window.location.href = "home.html";
      });
    }

    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
      registerForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!registerForm.reportValidity()) return;
        const date = document.getElementById("lateDate").value;
        if (date > getCurrentLocalDate()) {
          showToast("遅刻対象日に未来の日付は指定できません。");
          return;
        }
        if (notices.some(item => item.employeeId === ownEmployeeId && item.date === date)) {
          showToast("同一対象日の連絡は登録済みです。");
          return;
        }
        const now = new Date();
        const item = {
          id: `LN-${date.replaceAll("-", "")}-01`,
          employee: "山田 花子",
          employeeId: ownEmployeeId,
          team: "営業第一チーム",
          date,
          created: `${prettyDate(date)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
          arrival: document.getElementById("arrivalTime").value,
          route: document.getElementById("routeName").value.trim(),
          station: document.getElementById("station").value.trim(),
          reason: document.getElementById("reasonCode").value,
          detail: document.getElementById("reasonDetail").value.trim()
        };
        savedNotices = [item, ...savedNotices];
        if (!writeSavedNotices()) {
          savedNotices.shift();
          return;
        }
        window.location.href = "list.html?saved=1";
      });
    }

    const searchForm = document.getElementById("searchForm");
    if (searchForm) {
      searchForm.addEventListener("submit", event => {
        event.preventDefault();
        const from = document.getElementById("fromDate").value;
        const to = document.getElementById("toDate").value;
        if (from && to && from > to) {
          showToast("開始日は終了日より前の日付を指定してください。");
          return;
        }
        const params = new URLSearchParams();
        params.set("from", from);
        params.set("to", to);
        params.set("employee", document.getElementById("employeeSearch").value);
        params.set("route", document.getElementById("routeSearch").value.trim());
        params.set("reason", document.getElementById("reasonSearch").value);
        params.set("keyword", document.getElementById("keywordSearch").value.trim());
        window.location.href = `results.html?${params.toString()}`;
      });
    }
  }

  function bindCsvExport() {
    const button = document.getElementById("exportButton");
    if (!button) return;
    button.addEventListener("click", () => {
      const params = new URLSearchParams(window.location.search);
      const items = filterNotices(params);
      if (!items.length) {
        showToast("出力対象のデータがありません。");
        return;
      }
      const header = ["遅刻対象日", "登録日時", "社員番号", "社員名", "所属チーム", "到着予定時刻", "路線", "利用駅／区間", "理由", "理由補足"];
      const cell = value => {
        let text = String(value ?? "");
        if (/^[=+\-@]/.test(text)) text = `'${text}`;
        return `"${text.replace(/"/g, '""')}"`;
      };
      const rows = items.map(item => [
        item.date, item.created, item.employeeId, item.employee, item.team, item.arrival,
        item.route, item.station, reasonLabels[item.reason], item.detail
      ]);
      const csv = "\uFEFF" + [header, ...rows].map(row => row.map(cell).join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
      link.href = url;
      link.download = `attendance-notices-${stamp}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast("検索結果をCSVで出力しました。");
    });
  }

  function initialize() {
    const page = document.body.dataset.page;
    document.title = `${pageTitles[page] || "画面モック"} | 勤怠連絡システム`;
    const currentTitle = document.getElementById("currentTitle");
    if (currentTitle) currentTitle.textContent = pageTitles[page] || "ホーム";
    document.querySelectorAll(".nav [data-screen]").forEach(link => {
      if (link.dataset.screen === page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    const todayLabel = document.getElementById("todayLabel");
    if (todayLabel) {
      todayLabel.textContent = new Intl.DateTimeFormat("ja-JP", {
        year: "numeric", month: "long", day: "numeric", weekday: "short"
      }).format(new Date());
    }
    const lateDate = document.getElementById("lateDate");
    if (lateDate) {
      lateDate.max = getCurrentLocalDate();
      lateDate.value = getCurrentLocalDate();
    }
    const arrivalTime = document.getElementById("arrivalTime");
    if (arrivalTime) arrivalTime.value = "09:30";

    renderHome();
    renderMyList();
    renderMyDetail();
    renderAdminDetail();
    if (document.getElementById("resultRows")) renderResults();
    bindPageNavigation();
    bindForms();
    bindCsvExport();

    const menuToggle = document.getElementById("menuToggle");
    if (menuToggle) {
      menuToggle.addEventListener("click", event => {
        const sidebar = document.getElementById("sidebar");
        const open = sidebar.classList.toggle("open");
        event.currentTarget.setAttribute("aria-expanded", String(open));
      });
    }

    const logoutButton = document.getElementById("logoutButton");
    if (logoutButton) {
      logoutButton.addEventListener("click", () => {
        window.location.href = "login.html";
      });
    }

    if (page === "list" && new URLSearchParams(window.location.search).has("saved")) {
      showToast("遅刻連絡を登録しました。");
    }
  }

  initialize();
})();
