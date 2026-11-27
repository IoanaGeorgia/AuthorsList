import { initDeleteModal } from "./deleteModal.js";
import { initAddModal } from "./addModal.js";
import { initModifyModal } from "./modifyModal.js";

const recordsBody = document.getElementById("recordsBody");
const textSearch = document.getElementById("textSearch");

let allRecords = [];

async function loadRecords() {
    try {
        const response = await fetch("/api/getData");
        const result = await response.json();

        allRecords = result.data || [];

        renderTable(allRecords);
    } catch (error) {
        recordsBody.innerHTML = `<tr><td colspan="6">Error loading records.</td></tr>`;
    }
}

function renderTable(records) {
    recordsBody.innerHTML = "";

    if (records.length === 0) {
        recordsBody.innerHTML = `<tr><td colspan="6">No records found.</td></tr>`;
        return;
    }

    const fragment = document.createDocumentFragment();

    records.forEach((item) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${escapeHtml(item.title)}</td>
      <td>${escapeHtml(item.author)}</td>
      <td>${item.pageNumber}</td>
      <td>${escapeHtml(item.country)}</td>
      <td>${item.available ? "Yes" : "No"}</td>
      <td>
        <button type="button" class="actionBtn edit-btn" data-id="${item.id}">Modify</button>
        <button type="button" class="actionBtn delete-btn" data-id="${item.id}">Delete</button>
      </td>
    `;

        fragment.appendChild(tr);
    });

    recordsBody.appendChild(fragment);
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&")
        .replaceAll("<", "<")
        .replaceAll(">", ">")
}


textSearch.addEventListener("input", (e) => {
    const query = e.target.value.trim().toLowerCase();

    const filtered = allRecords.filter((item) =>
        item.author.toLowerCase().includes(query)
    );

    renderTable(filtered);
});

loadRecords();




initDeleteModal({
  apiBase: "/api/delete",
  getRecords: () => allRecords,
  onDeleted: (deleted) => {
    allRecords = allRecords.filter((item) => item.id !== deleted.id);
    renderTable(allRecords);
  },
});


initAddModal({
  apiEndpoint: "/api/addEntry", 
  onCreated: (newRecord) => {
    allRecords.push(newRecord);
    renderTable(allRecords);
  },
});


initModifyModal({
  apiBase: "/api/modifyEntry",
  getRecords: () => allRecords,
  onUpdated: async (updatedRecord) => {
    allRecords = allRecords.map((item) =>
      String(item.id) === String(updatedRecord.id) ? updatedRecord : item
    );
    renderTable(allRecords);
  },
});