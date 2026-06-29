/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

// Basic State Variables
let transactions = [];
let editId = null;

// Local Storage Key
const STORAGE_KEY = 'transactions_data';

// Load from LocalStorage
const loadFromLocalStorage = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  try {
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to parse localStorage data', e);
    return [];
  }
};

// Save to LocalStorage
const saveToLocalStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

// Select DOM Elements
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');
const transactionForm = document.getElementById('transactionForm');
const titleInput = document.getElementById('transactionFormTitleInput');
const amountInput = document.getElementById('transactionFormAmountInput');
const dateInput = document.getElementById('transactionFormDateInput');
const typeSelect = document.getElementById('transactionFormTypeSelect');
const submitButton = document.querySelector('[data-testid="transactionFormSubmitButton"]');
const searchInput = document.getElementById('searchTransactionFormTitleInput');
const searchForm = document.getElementById('searchTransactionForm');

// Helper to set default date to today
const setTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  dateInput.value = `${year}-${month}-${day}`;
};

// Update Balance Dashboard (Kriteria 1 Advanced)
const updateDashboard = () => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Format currency value to standard Indonesian format (Rp 10.000)
  const formatRupiah = (val) => {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = absVal.toLocaleString('id-ID');
    return `${isNegative ? '-' : ''}Rp ${formatted}`;
  };

  document.querySelector('.tracker-summary__balance-amount').textContent = formatRupiah(balance);
  document.querySelector('.tracker-summary__stat-amount--income').textContent = formatRupiah(totalIncome);
  document.querySelector('.tracker-summary__stat-amount--expense').textContent = formatRupiah(totalExpense);
};

// Rendering logic (Kriteria 1 Basic / Advanced & Kriteria 3 Basic / Skilled)
const render = () => {
  // Clear lists
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  const searchQuery = searchInput.value.toLowerCase().trim();

  // Filter based on search query (Kriteria 3 Skilled)
  const filtered = transactions.filter(t => t.title.toLowerCase().includes(searchQuery));

  filtered.forEach(t => {
    // Card main container with standard template and type-specific indicators for style
    const itemCard = document.createElement('div');
    itemCard.setAttribute('data-testid', 'transactionItem');
    itemCard.className = `tracker-transaction-item tracker-transaction-item--${t.type}`;

    // Title
    const titleEl = document.createElement('h3');
    titleEl.setAttribute('data-testid', 'transactionItemTitle');
    titleEl.className = 'tracker-transaction-item__title';
    titleEl.textContent = t.title;

    // Amount (Strict format: Nominal: Rp10000)
    const amountEl = document.createElement('p');
    amountEl.setAttribute('data-testid', 'transactionItemAmount');
    amountEl.className = `tracker-transaction-item__amount tracker-transaction-item__amount--${t.type}`;
    amountEl.textContent = `Nominal: Rp${t.amount}`;

    // Date
    const dateEl = document.createElement('p');
    dateEl.setAttribute('data-testid', 'transactionItemDate');
    dateEl.className = 'tracker-transaction-item__date';
    dateEl.textContent = `Tanggal: ${t.date}`;

    // Type (Pemasukan or Pengeluaran)
    const typeEl = document.createElement('p');
    typeEl.setAttribute('data-testid', 'transactionItemType');
    typeEl.className = 'tracker-transaction-item__type';
    typeEl.textContent = `Tipe: ${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`;

    // Actions container
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'tracker-transaction-item__actions';

    // "Ubah Tipe" button (Kriteria 3 Basic)
    const editTypeBtn = document.createElement('button');
    editTypeBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
    editTypeBtn.className = 'tracker-transaction-item__btn';
    editTypeBtn.textContent = 'Ubah Tipe';
    editTypeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      t.type = t.type === 'income' ? 'expense' : 'income';
      document.dispatchEvent(new Event('transaction:updated'));
    });

    // "Edit" button (Kriteria 2 Skilled)
    const editBtn = document.createElement('button');
    editBtn.className = 'tracker-transaction-item__btn tracker-transaction-item__btn--edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Populate fields
      editId = t.id;
      titleInput.value = t.title;
      amountInput.value = t.amount;
      dateInput.value = t.date;
      typeSelect.value = t.type;
      // Adjust submit text
      submitButton.textContent = 'Ubah';
      titleInput.focus();
    });

    // "Hapus" button (Kriteria 2 Basic)
    const deleteBtn = document.createElement('button');
    deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
    deleteBtn.className = 'tracker-transaction-item__btn tracker-transaction-item__btn--delete';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      transactions = transactions.filter(item => item.id !== t.id);
      
      // Cancel edit mode if deleted item was currently edited
      if (editId === t.id) {
        editId = null;
        submitButton.textContent = 'Simpan';
        transactionForm.reset();
        setTodayDate();
      }

      document.dispatchEvent(new Event('transaction:updated'));
    });

    actionsContainer.appendChild(editTypeBtn);
    actionsContainer.appendChild(editBtn);
    actionsContainer.appendChild(deleteBtn);

    // Append flat structure matching rubric template requirements
    itemCard.appendChild(titleEl);
    itemCard.appendChild(amountEl);
    itemCard.appendChild(dateEl);
    itemCard.appendChild(typeEl);
    itemCard.appendChild(actionsContainer);

    // Append to corresponding side
    if (t.type === 'income') {
      incomeList.appendChild(itemCard);
    } else {
      expenseList.appendChild(itemCard);
    }
  });
};

// Form submission handler (Kriteria 1 Basic / Skilled / Advanced)
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amountValue = amountInput.value.trim();
  const date = dateInput.value;
  const type = typeSelect.value;

  // Validation rule check (Kriteria 1 Skilled)
  if (!title) {
    alert('Judul transaksi tidak boleh kosong!');
    titleInput.focus();
    return;
  }

  const amount = Number(amountValue);
  if (isNaN(amount) || amount < 1) {
    alert('Nominal uang tidak boleh kurang dari 1 Rupiah!');
    amountInput.focus();
    return;
  }

  if (!date) {
    alert('Tanggal transaksi tidak boleh kosong!');
    return;
  }

  if (editId === null) {
    // Create new transaction
    const newTransaction = {
      id: +new Date(),
      title,
      amount,
      date,
      type
    };
    transactions.push(newTransaction);
  } else {
    // Update existing transaction
    const transaction = transactions.find(t => t.id === editId);
    if (transaction) {
      transaction.title = title;
      transaction.amount = amount;
      transaction.date = date;
      transaction.type = type;
    }
    // Return back to add mode
    editId = null;
    submitButton.textContent = 'Simpan';
  }

  // Clear and reset form fields
  transactionForm.reset();
  setTodayDate();

  // Dispatch global custom event (Kriteria 2 Advanced)
  document.dispatchEvent(new Event('transaction:updated'));
});

// Cancel Edit Mode on pressing Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && editId !== null) {
    editId = null;
    submitButton.textContent = 'Simpan';
    transactionForm.reset();
    setTodayDate();
  }
});

// Event listeners for Live Search (Kriteria 3 Skilled / Advanced)
searchInput.addEventListener('input', () => {
  render();
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  render();
});

// Setup Custom Event Listener (Kriteria 2 Advanced)
document.addEventListener('transaction:updated', () => {
  saveToLocalStorage();
  render();
  updateDashboard();
});

// App Initialization
setTodayDate();
transactions = loadFromLocalStorage();
document.dispatchEvent(new Event('transaction:updated'));