const orders = [
  { id: 201, customer: "Ali", city: "Lahore", status: "delivered",
    items: [{ name: "Pen", price: 50, qty: 10 }, { name: "Notebook", price: 200, qty: 3 }] },
  { id: 202, customer: "Sana", city: "Karachi", status: "pending",
    items: [{ name: "Bag", price: 2500, qty: 1 }] },
  { id: 203, customer: "Ali", city: "Lahore", status: "cancelled",
    items: [{ name: "Calculator", price: 1800, qty: 1 }, { name: "Pen", price: 50, qty: 4 }] },
  { id: 204, customer: "Danish", city: "Islamabad", status: "delivered",
    items: [{ name: "Shoes", price: 4500, qty: 1 }, { name: "Socks", price: 300, qty: 3 }] },
  { id: 205, customer: "Maryam", city: "Karachi", status: "delivered",
    items: [{ name: "Notebook", price: 200, qty: 5 }] },
  { id: 206, customer: "Sana", city: "Karachi", status: "pending",
    items: [{ name: "Lamp", price: 1500, qty: 2 }, { name: "Bulb", price: 250, qty: 4 }] }
];

// 1. Order ka total: har item ka price × qty jama karo
function getOrderTotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// 2. ID se order dhoondo
function getOrderById(orders, id) {
  return orders.find(o => o.id === id) || "Order not found";
}

// 3. Order mein kul kitni cheezein (qty ka total)
function getItemCount(order) {
  return order.items.reduce((sum, item) => sum + item.qty, 0);
}

// 4. Sab se bade total wale order ki id
function getBiggestOrder(orders) {
  return orders.reduce((top, o) => (getOrderTotal(o) > getOrderTotal(top) ? o : top)).id;
}

// 5. Status ke hisaab se order ids group karo
function groupByStatus(orders) {
  return orders.reduce((groups, o) => {
    (groups[o.status] ||= []).push(o.id);
    return groups;
  }, {});
}

// 6. Har customer ne kitna kharch kiya (cancelled orders shamil nahi)
function getCustomerSpending(orders) {
  return orders
    .filter(o => o.status !== "cancelled")
    .reduce((spending, o) => {
      spending[o.customer] = (spending[o.customer] || 0) + getOrderTotal(o);
      return spending;
    }, {});
}

// 7. Total ke hisaab se bade se chhote — naya array, original order same rahe
function sortByTotal(orders) {
  return [...orders].sort((a, b) => getOrderTotal(b) - getOrderTotal(a));
}

// 8. Sirf delivered orders ki kamai
function getRevenue(orders) {
  return orders
    .filter(o => o.status === "delivered")
    .map(getOrderTotal)
    .reduce((sum, t) => sum + t, 0);
}

// 9. Tamam orders mein se unique item names
function getUniqueItems(orders) {
  return [...new Set(orders.flatMap(o => o.items.map(item => item.name)))];
}

// 10. Ek item ki qty badlo — order, items array aur item, teeno ki nayi copy
function updateItemQty(order, itemName, newQty) {
  return {
    ...order,
    items: order.items.map(item =>
      item.name === itemName ? { ...item, qty: newQty } : item
    )
  };
}

// ---------- Test ----------
console.log("getOrderTotal(201):", getOrderTotal(orders[0]));
console.log("getOrderById(204):", getOrderById(orders, 204).customer);
console.log("getOrderById(999):", getOrderById(orders, 999));
console.log("getItemCount(201):", getItemCount(orders[0]));
console.log("getBiggestOrder:", getBiggestOrder(orders));
console.log("groupByStatus:", groupByStatus(orders));
console.log("getCustomerSpending:", getCustomerSpending(orders));
console.log("sortByTotal:", sortByTotal(orders).map(o => `${o.id}: ${getOrderTotal(o)}`));
console.log("original order unchanged:", orders.map(o => o.id));
console.log("getRevenue:", getRevenue(orders));
console.log("getUniqueItems:", getUniqueItems(orders));

const updated = updateItemQty(orders[0], "Pen", 20);
console.log("updateItemQty(201, Pen, 20):", updated.items[0], "total:", getOrderTotal(updated));
console.log("original unchanged:", orders[0].items[0]);
