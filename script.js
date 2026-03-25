const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const filterInput = document.getElementById("filter");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const transactionListEl = document.getElementById("transaction-list");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatCurrency(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function calculateSummary() {
  let income = 0;
  let expense = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      income += transaction.amount;
    } else {
      expense += transaction.amount;
    }
  });

  const balance = income - expense;

  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
}

function getFilteredTransactions() {
  const filter = filterInput.value;

  let filtered = transactions;

  if (filter !== "all") {
    filtered = transactions.filter((transaction) => transaction.type === filter);
  }

  return filtered.sort((a, b) => b.id - a.id);
}

function renderTransactions() {
  transactionListEl.innerHTML = "";

  const filteredTransactions = getFilteredTransactions();

  if (filteredTransactions.length === 0) {
    transactionListEl.innerHTML = `
      <li class="empty-message">Nenhuma transação encontrada.</li>
    `;
    return;
  }

  filteredTransactions.forEach((transaction) => {
    const li = document.createElement("li");
    li.classList.add("transaction-item", transaction.type);

    li.innerHTML = `
      <div class="transaction-info">
        <strong>${transaction.description}</strong>
        <span>
          ${transaction.type === "income" ? "Entrada" : "Saída"} • ${transaction.date}
        </span>
      </div>

      <div class="transaction-actions">
        <span class="transaction-value ${transaction.type}">
          ${transaction.type === "expense" ? "- " : "+ "}
          ${formatCurrency(transaction.amount)}
        </span>
        <button class="delete-btn" data-id="${transaction.id}">
          Excluir
        </button>
      </div>
    `;

    transactionListEl.appendChild(li);
  });

  const deleteButtons = document.querySelectorAll(".delete-btn");

  deleteButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.id);
      deleteTransaction(id);
    });
  });
}

function addTransaction(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const type = typeInput.value;

  if (!description || amount <= 0 || !date || !type) {
    alert("Preencha todos os campos corretamente.");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    description,
    amount,
    date,
    type
  };

  transactions.push(newTransaction);
  saveTransactions();
  calculateSummary();
  renderTransactions();

  alert("Transação adicionada com sucesso!");
  form.reset();
}

function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  calculateSummary();
  renderTransactions();
}

form.addEventListener("submit", addTransaction);
filterInput.addEventListener("change", renderTransactions);

calculateSummary();
renderTransactions();