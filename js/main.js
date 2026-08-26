// 1. تحديد العناصر بطريقة مباشرة وبسيطة
let form = document.getElementById("mortgageForm");
let clearBtn = document.getElementById("clearBtn");

let amountInput = document.getElementById("amount");
let termInput = document.getElementById("term");
let rateInput = document.getElementById("rate");

let amountGroup = document.getElementById("amountGroup");
let termGroup = document.getElementById("termGroup");
let rateGroup = document.getElementById("rateGroup");
let typeGroup = document.getElementById("typeGroup");

let typeRadios = document.querySelectorAll('input[name="type"]');
let radioContainers = document.querySelectorAll(".radio-option");

let resultsEmpty = document.getElementById("resultsEmpty");
let resultsActive = document.getElementById("resultsActive");
let monthlyResult = document.getElementById("monthlyResult");
let totalResult = document.getElementById("totalResult");

// 2. دالة تنسيق العملة
function formatCurrency(num) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

// 3. دالة مسح الأخطاء
function resetValidationErrors() {
  amountGroup.classList.remove("error");
  termGroup.classList.remove("error");
  rateGroup.classList.remove("error");
  typeGroup.classList.remove("error");
}

amountInput.addEventListener("input", function (e) {
  let rawValue = e.target.value.replace(/,/g, "");
  if (!isNaN(rawValue) && rawValue !== "") {
    e.target.value = Number(rawValue).toLocaleString("en-US");
  }
});

function addFocusEffect(inputElement) {
  inputElement.addEventListener("focus", function () {
    this.parentElement.classList.add("focus");
  });
  inputElement.addEventListener("blur", function () {
    this.parentElement.classList.remove("focus");
  });
}

addFocusEffect(amountInput);
addFocusEffect(termInput);
addFocusEffect(rateInput);

for (let i = 0; i < typeRadios.length; i++) {
  typeRadios[i].addEventListener("change", function () {
    for (let j = 0; j < radioContainers.length; j++) {
      radioContainers[j].classList.remove("selected");
    }
    if (this.checked) {
      this.closest(".radio-option").classList.add("selected");
    }
  });
}

// 7. عند إرسال النموذج (Submit)
form.addEventListener("submit", function (e) {
  e.preventDefault();

  resetValidationErrors();

  let rawAmount = amountInput.value.replace(/,/g, "");
  let amount = parseFloat(rawAmount);
  let term = parseFloat(termInput.value);
  let rate = parseFloat(rateInput.value);

  let selectedType = null;
  for (let i = 0; i < typeRadios.length; i++) {
    if (typeRadios[i].checked) {
      selectedType = typeRadios[i].value;
      break;
    }
  }

  let isValid = true;

  if (isNaN(amount) || amount <= 0) {
    amountGroup.classList.add("error");
    isValid = false;
  }

  if (isNaN(term) || term <= 0) {
    termGroup.classList.add("error");
    isValid = false;
  }

  if (isNaN(rate) || rate <= 0) {
    rateGroup.classList.add("error");
    isValid = false;
  }

  if (!selectedType) {
    typeGroup.classList.add("error");
    isValid = false;
  }

  if (!isValid) return;

  let annualRate = rate / 100;
  let monthlyRate = annualRate / 12;
  let totalPayments = term * 12;

  let monthlyPayment = 0;
  let totalPayment = 0;

  if (selectedType === "repayment") {
    if (monthlyRate === 0) {
      monthlyPayment = amount / totalPayments;
      totalPayment = amount;
    } else {
      let factor = Math.pow(1 + monthlyRate, totalPayments);
      monthlyPayment = (amount * monthlyRate * factor) / (factor - 1);
      totalPayment = monthlyPayment * totalPayments;
    }
  } else if (selectedType === "interest-only") {
    monthlyPayment = amount * monthlyRate;
    totalPayment = monthlyPayment * totalPayments + amount;
  }

  monthlyResult.textContent = formatCurrency(monthlyPayment);
  totalResult.textContent = formatCurrency(totalPayment);

  resultsEmpty.style.display = "none";
  resultsActive.style.display = "block";
});

clearBtn.addEventListener("click", function () {
  form.reset();
  resetValidationErrors();

  for (let i = 0; i < radioContainers.length; i++) {
    radioContainers[i].classList.remove("selected");
  }

  resultsActive.style.display = "none";
  resultsEmpty.style.display = "flex";
});
