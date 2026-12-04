
const STORAGE_KEY = "civicsignal_reports";

const sampleReports = [
  {
    id: "demo-1",
    title: "Potholes near main market",
    category: "Roads",
    location: "Jamia Nagar",
    priority: "High",
    description: "Several potholes are making the road difficult for commuters.",
    status: "Open",
    date: "2026-12-04",
    demo: true
  },
  {
    id: "demo-2",
    title: "Damaged road surface",
    category: "Roads",
    location: "Jamia Nagar",
    priority: "Medium",
    description: "The road surface is damaged near the market entrance.",
    status: "Open",
    date: "2026-12-04",
    demo: true
  },
  {
    id: "demo-3",
    title: "Water collecting after rain",
    category: "Water",
    location: "Batla House",
    priority: "High",
    description: "Water remains collected near the street after rainfall.",
    status: "Open",
    date: "2026-12-03",
    demo: true
  },
  {
    id: "demo-4",
    title: "Streetlight not working",
    category: "Electricity",
    location: "Jamia Nagar",
    priority: "Low",
    description: "A streetlight is not working properly in the lane.",
    status: "Resolved",
    date: "2026-12-02",
    demo: true
  }
];

function loadReports() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleReports));
      return [...sampleReports];
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...sampleReports];

  } catch (error) {
    console.error("Could not load reports:", error);
    return [...sampleReports];
  }
}

let reports = loadReports();

function saveReports() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (error) {
    alert("Your browser could not save the reports. Please check your browser storage.");
    console.error(error);
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

function formatDate(date) {
  const parsed = new Date(date + "T12:00:00");

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// DASHBOARD STATISTICS

function updateDashboard() {
  const total = reports.length;

  const open = reports.filter(
    report => report.status !== "Resolved"
  ).length;

  const resolved = reports.filter(
    report => report.status === "Resolved"
  ).length;

  const categories = new Set(
    reports.map(report => report.category)
  );

  document.getElementById("totalReports").textContent = total;
  document.getElementById("openReports").textContent = open;
  document.getElementById("resolvedReports").textContent = resolved;
  document.getElementById("categoryCount").textContent = categories.size;
}

// DISPLAY REPORTS

function displayReports() {
  const reportsList = document.getElementById("reportsList");
  const emptyState = document.getElementById("emptyState");

  const searchTerm = document.getElementById("searchInput")
    .value.trim().toLowerCase();

  const selectedCategory = document.getElementById("categoryFilter").value;

  const filteredReports = reports.filter(report => {
    const matchesSearch = [
      report.title,
      report.location,
      report.description,
      report.category
    ].join(" ").toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "All" ||
      report.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  reportsList.innerHTML = filteredReports.map(report => {
    const statusClass = report.status === "Resolved" ? "resolved" : "";

    const statusButton = report.status === "Resolved"
      ? ""
      : `<button class="small-action" data-action="resolve" data-id="${escapeHTML(report.id)}">✓ Mark resolved</button>`;

    return `
      <article class="report-card">

        <div class="report-top">
          <span class="category-pill">
            ${escapeHTML(report.category)}
          </span>

          <span class="priority-pill">
            ${escapeHTML(report.priority)} priority
          </span>
        </div>

        <h3>${escapeHTML(report.title)}</h3>

        <p class="report-description">
          ${escapeHTML(report.description)}
        </p>

        <div class="report-meta">
          <span>⌖ ${escapeHTML(report.location)}</span>
          <span>${formatDate(report.date)}</span>
        </div>

        <div class="report-meta">
          <span class="report-status ${statusClass}">
            ${escapeHTML(report.status)}
          </span>
          <span>${report.demo ? "Sample report" : "Community report"}</span>
        </div>

        <div class="report-actions">
          ${statusButton}
          <button class="small-action" data-action="delete" data-id="${escapeHTML(report.id)}">
            Delete
          </button>
        </div>

      </article>
    `;
  }).join("");

  emptyState.hidden = filteredReports.length !== 0;
}

// AI PATTERN FINDER - BASIC LOCAL DEMO

function displayPatterns() {
  const patternsList = document.getElementById("patternsList");

  const groups = {};

  reports.forEach(report => {
    const location = report.location.trim().toLowerCase();
    const key = `${report.category}|${location}`;

    if (!groups[key]) {
      groups[key] = {
        category: report.category,
        location: report.location,
        count: 0
      };
    }

    groups[key].count++;
  });

  const patterns = Object.values(groups)
    .filter(group => group.count >= 2)
    .sort((a, b) => b.count - a.count);

  if (patterns.length === 0) {
    patternsList.innerHTML = `
      <p class="pattern-empty">
        No repeated category-location combinations found yet.
        More reports may reveal useful patterns.
      </p>
    `;
    return;
  }

  patternsList.innerHTML = patterns.map(pattern => `
    <div class="pattern-item">
      <span class="pattern-icon">✳</span>
      <div>
        <h4>Possible recurring ${escapeHTML(pattern.category)} issue</h4>
        <p>
          ${pattern.count} reports in ${escapeHTML(pattern.location)}.
          These reports may be related and need further review.
        </p>
      </div>
    </div>
  `).join("");
}

// ADD A NEW REPORT

const issueForm = document.getElementById("issueForm");

issueForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = document.getElementById("issueTitle").value.trim();
  const category = document.getElementById("issueCategory").value;
  const location = document.getElementById("issueLocation").value.trim();
  const priority = document.getElementById("issuePriority").value;
  const description = document.getElementById("issueDescription").value.trim();

  if (!title || !category || !location || !description) {
    showMessage("Please complete all required fields.", true);
    return;
  }

  const newReport = {
    id: Date.now().toString(),
    title,
    category,
    location,
    priority,
    description,
    status: "Open",
    date: new Date().toISOString().slice(0, 10),
    demo: false
  };

  reports.unshift(newReport);

  saveReports();
  updateWebsite();

  issueForm.reset();

  showMessage("Your report has been added successfully!");

  document.getElementById("reports").scrollIntoView({
    behavior: "smooth"
  });
});

// SHOW FORM MESSAGES

function showMessage(message, isError = false) {
  const messageBox = document.getElementById("formMessage");

  messageBox.textContent = message;
  messageBox.style.color = isError ? "#ffb66d" : "#70d6a0";
}

// SEARCH AND FILTER

document.getElementById("searchInput")
  .addEventListener("input", displayReports);

document.getElementById("categoryFilter")
  .addEventListener("change", displayReports);

// REPORT ACTIONS

document.getElementById("reportsList")
  .addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const reportId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "resolve") {
      reports = reports.map(report => {
        if (report.id === reportId) {
          return { ...report, status: "Resolved" };
        }

        return report;
      });
    }

    if (action === "delete") {
      const confirmed = confirm("Are you sure you want to delete this report?");

      if (!confirmed) return;

      reports = reports.filter(report => report.id !== reportId);
    }

    saveReports();
    updateWebsite();
  });

// UPDATE THE COMPLETE WEBSITE

function updateWebsite() {
  updateDashboard();
  displayReports();
  displayPatterns();
}

// INITIAL WEBSITE LOAD

updateWebsite();

// SIDEBAR ACTIVE LINK

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", function() {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    this.classList.add("active");
  });
});
