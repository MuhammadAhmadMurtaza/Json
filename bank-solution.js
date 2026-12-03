const accounts = [
  { id: "AC1", owner: "Ali", type: "savings", transactions: [
    { type: "deposit", amount: 50000, date: "2026-11-01" },
    { type: "withdraw", amount: 12000, date: "2026-11-05" },
    { type: "deposit", amount: 8000, date: "2026-12-01" }
  ] },
  { id: "AC2", owner: "Sara", type: "current", transactions: [
    { type: "deposit", amount: 100000, date: "2026-11-02" },
    { type: "withdraw", amount: 30000, date: "2026-11-10" },
    { type: "withdraw", amount: 25000, date: "2026-11-25" }
  ] },
  { id: "AC3", owner: "Hamza", type: "savings", transactions: [
    { type: "deposit", amount: 20000, date: "2026-11-03" }
  ] },
  { id: "AC4", owner: "Ayesha", type: "current", transactions: [] }
];

// 1. Balance = deposits jama, withdraws minus
function getBalance(account) {
  return account.transactions.reduce(
    (bal, t) => (t.type === "deposit" ? bal + t.amount : bal - t.amount),
    0
  );
}

// 2. Bank mein kul paisa
function getTotalBank(accounts) {
  return accounts.reduce((sum, a) => sum + getBalance(a), 0);
}

// 3. Har transaction ke baad balance kitna tha (running total)
function getBalanceHistory(account) {
  let balance = 0;
  return account.transactions.map(t => {
    balance += t.type === "deposit" ? t.amount : -t.amount;
    return balance;
  });
}

// 4. Poore bank ki sab se badi transaction, owner ke naam ke sath
function getBiggestTransaction(accounts) {
  const all = accounts.flatMap(a => a.transactions.map(t => ({ owner: a.owner, ...t })));
  return all.reduce((big, t) => (t.amount > big.amount ? t : big));
}

// 5. Kisi mahine ("2026-11") ki deposits aur withdrawals
function getMonthlySummary(account, month) {
  return account.transactions
    .filter(t => t.date.startsWith(month))
    .reduce(
      (sum, t) => {
        if (t.type === "deposit") sum.deposits += t.amount;
        else sum.withdrawals += t.amount;
        return sum;
      },
      { deposits: 0, withdrawals: 0 }
    );
}

// 6. { owner: balance } — Object.fromEntries se
function getBalancesMap(accounts) {
  return Object.fromEntries(accounts.map(a => [a.owner, getBalance(a)]));
}

// 7. Withdraw: ghalat amount ya kam balance par error throw karo,
//    warna nayi transaction ke sath naya account return karo
function withdraw(account, amount, date) {
  if (typeof amount !== "number" || amount <= 0) throw new Error("Invalid amount");
  if (amount > getBalance(account)) throw new Error("Insufficient balance");
  return {
    ...account,
    transactions: [...account.transactions, { type: "withdraw", amount, date }]
  };
}

// 8. withdraw ko try/catch mein lapeto — error throw na ho, result object mile
function safeWithdraw(account, amount, date) {
  try {
    return { success: true, account: withdraw(account, amount, date) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// 9. Fake API: thodi der baad account de, na mile to reject
function fetchAccount(accounts, id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = accounts.find(a => a.id === id);
      if (account) resolve(account);
      else reject(new Error("Account not found"));
    }, 300);
  });
}

// 10. Transfer: dono accounts fetch karo, ek se withdraw, doosre mein deposit.
//     Naya accounts array return karo; koi masla ho to error aage jaane do.
async function transfer(accounts, fromId, toId, amount, date) {
  const [from, to] = await Promise.all([
    fetchAccount(accounts, fromId),
    fetchAccount(accounts, toId)
  ]);
  const updatedFrom = withdraw(from, amount, date);
  const updatedTo = {
    ...to,
    transactions: [...to.transactions, { type: "deposit", amount, date }]
  };
  return accounts.map(a => (a.id === fromId ? updatedFrom : a.id === toId ? updatedTo : a));
}

// ---------- Test ----------
async function main() {
  console.log("getBalance:", accounts.map(a => `${a.owner}: ${getBalance(a)}`));
  console.log("getTotalBank:", getTotalBank(accounts));
  console.log("getBalanceHistory(Ali):", getBalanceHistory(accounts[0]));
  console.log("getBiggestTransaction:", getBiggestTransaction(accounts));
  console.log("getMonthlySummary(Ali, 2026-11):", getMonthlySummary(accounts[0], "2026-11"));
  console.log("getBalancesMap:", getBalancesMap(accounts));

  const after = withdraw(accounts[2], 5000, "2026-12-03");
  console.log("withdraw(Hamza, 5000):", getBalance(after), "| original:", getBalance(accounts[2]));
  try {
    withdraw(accounts[3], 1000, "2026-12-03");
  } catch (err) {
    console.log("withdraw(Ayesha, 1000) error:", err.message);
  }

  console.log("safeWithdraw(Ali, 1000000):", safeWithdraw(accounts[0], 1000000, "2026-12-03"));
  console.log("safeWithdraw(Ali, -50):", safeWithdraw(accounts[0], -50, "2026-12-03"));
  console.log("safeWithdraw(Ali, 6000) success:", safeWithdraw(accounts[0], 6000, "2026-12-03").success);

  console.log("fetchAccount(AC2):", (await fetchAccount(accounts, "AC2")).owner);
  try {
    await fetchAccount(accounts, "AC9");
  } catch (err) {
    console.log("fetchAccount(AC9) error:", err.message);
  }

  const newAccounts = await transfer(accounts, "AC2", "AC4", 15000, "2026-12-03");
  console.log("transfer(Sara → Ayesha, 15000):", getBalancesMap(newAccounts));
  console.log("original unchanged:", getBalancesMap(accounts));
  try {
    await transfer(accounts, "AC3", "AC1", 99999, "2026-12-03");
  } catch (err) {
    console.log("transfer(Hamza → Ali, 99999) error:", err.message);
  }
}

main();
