
const form = document.getElementById("transactionForm");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transactionList");

let transactions = JSON.parse(
    localStorage.getItem("moneyMintData") || "[]"
);

function saveData() {
    localStorage.setItem(
        "moneyMintData",
        JSON.stringify(transactions)
    );
}

function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function updateSummary() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }

    });

    let balance = income - expense;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(income);
    expenseElement.textContent = formatMoney(expense);
}

function displayTransactions() {

    transactionList.innerHTML = "";

    let search = document.getElementById("search")
        .value.toLowerCase();

    let filtered = transactions.filter(function(item) {
        return item.description.toLowerCase().includes(search) ||
               item.category.toLowerCase().includes(search);
    });

    if (filtered.length === 0) {

        transactionList.innerHTML =
            '<p class="empty">No transactions found.</p>';

        return;
    }

    filtered.forEach(function(item) {

        let row = document.createElement("div");
        row.className = "transaction";

        let info = document.createElement("div");
        info.className = "transaction-info";

        let title = document.createElement("strong");
        title.textContent = item.description;

        let details = document.createElement("small");
        details.textContent = item.category + " • " + item.date;

        info.append(title, details);

        let right = document.createElement("div");

        let money = document.createElement("span");
        money.className = "money " +
            (item.type === "income" ? "positive" : "negative");

        money.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatMoney(item.amount);

        let deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete transaction");

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        right.append(money, deleteButton);
        row.append(info, right);

        transactionList.appendChild(row);

    });
}

function updateChart() {

    let chart = document.getElementById("chart");
    chart.innerHTML = "";

    let categories = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(function(item) {

            categories[item.category] =
                (categories[item.category] || 0) + item.amount;

        });

    let values = Object.entries(categories);
    let maximum = Math.max(...values.map(item => item[1]), 0);

    if (values.length === 0) {
        chart.textContent = "Add expenses to view your insights.";
        return;
    }

    values.forEach(function(item) {

        let percentage = (item[1] / maximum) * 100;

        let row = document.createElement("div");
        row.className = "chart-row";

        let label = document.createElement("div");
        label.className = "chart-label";

        let name = document.createElement("span");
        name.textContent = item[0];

        let amount = document.createElement("span");
        amount.textContent = formatMoney(item[1]);

        label.append(name, amount);

        let bar = document.createElement("div");
        bar.className = "bar";

        let fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = percentage + "%";

        bar.appendChild(fill);
        row.append(label, bar);
        chart.appendChild(row);

    });
}

function renderApp() {
    updateSummary();
    displayTransactions();
    updateChart();
}

function deleteTransaction(id) {

    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveData();
    renderApp();
}

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    if (!description || !Number.isFinite(amount) ||
        amount <= 0 || !date) {

        alert("Please enter valid transaction details.");
        return;
    }

    if (date > new Date().toISOString().slice(0, 10)) {
        alert("Future dates are not allowed.");
        return;
    }

    let transaction = {
        id: Date.now().toString(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.unshift(transaction);

    saveData();
    renderApp();

    form.reset();

    document.getElementById("date").value =
        new Date().toISOString().slice(0, 10);

});

document.getElementById("search").addEventListener(
    "input",
    displayTransactions
);

document.getElementById("themeToggle").addEventListener(
    "click",
    function() {

        document.body.classList.toggle("light");

        localStorage.setItem(
            "moneyMintTheme",
            document.body.classList.contains("light") ? "light" : "dark"
        );

    }
);

document.getElementById("exportBtn").addEventListener(
    "click",
    function() {

        if (transactions.length === 0) {
            alert("No transactions available to export.");
            return;
        }

        let csv = "Description,Amount,Type,Category,Date\n";

        transactions.forEach(function(item) {

            let row = [
                item.description,
                item.amount,
                item.type,
                item.category,
                item.date
            ];

            csv += row.map(value =>
                '"' + String(value).replace(/"/g, '""') + '"'
            ).join(",") + "\n";

        });

        let file = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        let link = document.createElement("a");
        let url = URL.createObjectURL(file);

        link.href = url;
        link.download = "MoneyMint_Transactions.csv";
        link.click();

        URL.revokeObjectURL(url);

    }
);

document.getElementById("date").value =
    new Date().toISOString().slice(0, 10);

if (localStorage.getItem("moneyMintTheme") === "light") {
    document.body.classList.add("light");
}

renderApp();
