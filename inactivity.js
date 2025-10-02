// Constantes

const tableBody = document.getElementById("inactive-table-body");
let inactiveInformation = sessionStorage.getItem("inactive");
inactiveInformation.length > 0
  ? (inactiveInformation = JSON.parse(inactiveInformation))
  : location.replace("/");
console.log(inactiveInformation);

const rowsHTML = inactiveInformation
  .map((data) => {
    return `
  <tr>
   <td>
   <span>${data.solId}</span> -
   <span>${data.fullName}</span>
   </td>
        <td>${data.lastActivity}</td>
        <td>${data.inactivityDays}</td>
         <td><button class="send-comments-btn btn-open-modpay" id="${data.solId}">SEND COMMENTS</button></td>
  </tr>`;
  })
  .join("");
if (tableBody) {
  tableBody.innerHTML = rowsHTML;
}
const btnOpenModpay = document.querySelectorAll(".btn-open-modpay");
const btnCloseModpay = document.querySelectorAll(".close-modpay");
const modal = document.getElementById("modpay");
const actionCells = document.querySelectorAll("tbody td:last-child");
const btnOpenModReason = document.getElementById("btn-send-reason");
const btnCloseModReason = document.getElementById("btn-reason-cancel");
const modSen = document.getElementById("modSend");

const selectHeader = document.getElementById("selected-reason");
const optionsList = document.getElementById("reason-options-list");
const hiddenInput = document.getElementById("hidden-reason-value");
//Funciones

selectHeader.addEventListener("click", () => {
  const isVisible = optionsList.style.display === "block";
  optionsList.style.display = isVisible ? "none" : "block";
});

optionsList.querySelectorAll(".option").forEach((option) => {
  option.addEventListener("click", function () {
    const selectedValue = this.getAttribute("data-value");
    const selectedText = this.textContent.trim();

    selectHeader.innerHTML =
      selectedText + ' <span class="arrow-icon">▼</span>';
    hiddenInput.value = selectedValue;
    optionsList.style.display = "none";
  });
});

document.addEventListener("click", function (event) {
  const selectContainer = document.getElementById("custom-reason-select");
  if (!selectContainer.contains(event.target)) {
    optionsList.style.display = "none";
  }
});
function openModal() {
  modal.style.display = "block";
}
function closeModal() {
  modal.style.display = "none";
}

function openModalReason() {
  modSen.style.display = "flex";
}
function closeModalReason() {
  modSen.style.display = "none";
}

//Eventos
window.onclick = function (event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
};
window.onclick = function (event) {
  if (event.target == modSen) {
    modSen.style.display = "none";
  }
};

btnOpenModpay.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedId = btn.id;
    openModal();
  });
});

btnCloseModpay.forEach((btn) => {
  btn.addEventListener("click", closeModal);
});
if (btnOpenModReason) {
  btnOpenModReason.addEventListener("click", openModalReason);
}
if (btnCloseModReason) {
  btnCloseModReason.addEventListener("click", closeModalReason);
}

const tooltipTriggerList = document.querySelectorAll(
  '[data-bs-toggle="tooltip"]'
);
const tooltipList = [...tooltipTriggerList].map(
  (tooltipTriggerEl) =>
    new bootstrap.Tooltip(tooltipTriggerEl, {
      html: true,
    })
);

let empl = [];
let selectedId = undefined;
/**
 * POPUP LOADING AND ERROR ELEMS
 */
const loadingOverlay = document.getElementById("loading-overlay");
const floatingError = document.getElementById("floatingErr");
const errMsg = document.getElementById("floating-msg");
// GET SESSION
const leadData = JSON.parse(sessionStorage.getItem("leadData"));

//HTML VARS
let solid = document.getElementById("id");
let fullname = document.getElementById("name");
let dept = document.getElementById("department");
let startDate = document.getElementById("startDate");
let company = document.getElementById("company");
let last = document.getElementById("last");
let days = document.getElementById("days");
let emplSelect = document.getElementById("soulvers-radio");
let tdInactiveName = document.getElementById("inactive-td-name");
populateSelectEmpl();

function populateSelectEmpl() {
  empl = JSON.parse(sessionStorage.getItem("inactive"));
  for (const item of empl) {
    console.log(item);
    tdInactiveName.append(item.fullName);
  }
  setSelectedEmpl();
}

function getIndexById(emplId) {
  for (let i = 0; i < empl.length; i++) {
    const employee = empl[i];
    if (emplId == employee.solId) {
      return i;
    }
  }
}

function setEmpInfo() {
  let selectedIndex = getIndexById(selectedId);
  try {
    if (selectedIndex > -1) {
      solid.value = empl[selectedIndex]["solId"];
      fullname.value = empl[selectedIndex]["fullName"];
      company.value = empl[selectedIndex]["company"];
      days.textContent = empl[selectedIndex]["inactivityDays"];
      last.value = empl[selectedIndex]["lastActivity"];
    }
  } catch (error) {
    console.log(error);
  }
}

function sendComment() {
  if (selectedId != undefined) {
    let comments = document.getElementById("comments");
    fetch(window.env.API_URL + "/datalake/retire/comment/" + selectedId, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${leadData.token}`,
      },
      body: JSON.stringify({ comment: comments.value }),
    })
      .then((response) => response.json())
      .then((data) => {
        loadingOverlay.classList.replace("visible", "invisible");
        if (!data.success) {
          console.log(data);
          showError(data.errors[0]);
        } else {
          showSuccess("The comment was sent succesfully");
          comments.value = "";
        }
      })
      .catch((error) => {
        console.error("Something went wrong:", error);
        showError(error);
      });
  } else {
    showError(
      "You should select the soulver to which you want to send the comment related to."
    );
  }
}
