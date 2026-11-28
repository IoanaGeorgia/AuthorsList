import { initDeleteModal, openDeleteModalFromURL } from "./deleteModal.js";
import { initAddModal, openAddModalFromURL } from "./addModal.js";
import { initModifyModal, openModifyModalFromURL } from "./modifyModal.js";
import { escapeHtml, compareValues, formatDate } from "./utils.js";

const recordsBody = document.getElementById("recordsBody");
const textSearch = document.getElementById("textSearch");
const table = document.getElementById("recordsTable");

let allRecords = [];
let currentSort = { key: null, direction: 1 };
let currentQuery = "";

async function loadRecords() {
    try {
        const response = await fetch("/api/getData");
        const result = await response.json();

        allRecords = result.data || [];

        renderTable();
    } catch (error) {
        recordsBody.innerHTML = `<tr><td colspan="8">Error loading records.</td></tr>`;
    } finally {
        openModalFromURL();
    }
}

function getVisibleRecords() {
    let records = allRecords;

    if (currentQuery) {
        records = records.filter((item) =>
            String(item.author ?? "").toLowerCase().includes(currentQuery)
        );
    }

    if (currentSort.key) {
        records = [...records].sort((a, b) => {
            const result = compareValues(a, b, currentSort.key);
            return result * currentSort.direction;
        });
    }

    return records;
}

function renderTable() {
    const records = getVisibleRecords();

    recordsBody.innerHTML = "";

    if (records.length === 0) {
        recordsBody.innerHTML = `<tr><td colspan="8">No records found.</td></tr>`;
        return;
    }

    // fragment for the bulk insertion
    const fragment = document.createDocumentFragment();

    records.forEach((item) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${escapeHtml(item.id)}</td>
      <td>${escapeHtml(item.title)}</td>
      <td>${escapeHtml(item.author)}</td>
      <td>${item.pageNumber}</td>
      <td>${escapeHtml(item.country)}</td>
      <td>${item.available ? "Yes" : "No"}</td>
      <td>${escapeHtml(formatDate(item.createdAt))}</td>
      <td>
        <div class="buttonsWrapper">
          <button type="button" class="actionBtn edit-btn" data-id="${item.id}">Modify</button>
          <button type="button" class="actionBtn delete-btn" data-id="${item.id}">Delete</button>
        </div>
      </td>
    `;

        fragment.appendChild(tr);
    });

    recordsBody.appendChild(fragment);

    updateSortIndicators();
}

function updateSortIndicators() {
    table?.querySelectorAll("th[data-sort]").forEach((th) => {
        th.classList.remove("sort-asc", "sort-desc");
        if (th.dataset.sort === currentSort.key) {
            th.classList.add(currentSort.direction === 1 ? "sort-asc" : "sort-desc");
        }
    });
}

function handleSortClick(e) {
    const th = e.target.closest("th[data-sort]");
    if (!th) return;

    const key = th.dataset.sort;

    if (currentSort.key === key) {
        currentSort.direction *= -1;
    } else {
        currentSort.key = key;
        currentSort.direction = 1;
    }

    renderTable();
}

function openModalFromURL() {
    if (openAddModalFromURL()) return;
    if (openModifyModalFromURL()) return;
    if (openDeleteModalFromURL()) return;
}

table?.querySelectorAll("th[data-sort]").forEach((th) => {
    th.addEventListener("click", handleSortClick);
    th.style.cursor = "pointer";
});

textSearch.addEventListener("input", (e) => {
    // normalised the query to lowercase from here
    currentQuery = e.target.value.trim().toLowerCase();
    renderTable();
});

loadRecords();

initDeleteModal({
  apiBase: "/api/delete",
  getRecords: () => allRecords,
  onDeleted: (deleted) => {
    allRecords = allRecords.filter((item) => String(item.id) !== String(deleted.id));
    renderTable();
  },
});

initAddModal({
  apiEndpoint: "/api/addEntry",
  onCreated: (newRecord) => {
    allRecords.unshift(newRecord);
    renderTable();
  },
});

initModifyModal({
  apiBase: "/api/modifyEntry",
  getRecords: () => allRecords,
  onUpdated: async (updatedRecord) => {
    allRecords = allRecords.map((item) =>
      String(item.id) === String(updatedRecord.id) ? updatedRecord : item
    );
    renderTable();
  },
});