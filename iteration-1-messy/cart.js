// ============================================================
// ITERATION 1 — INTENTIONALLY MESSY (Starting Point)
// Code smells: duplication, magic numbers, long methods,
//              tight coupling, poor naming, no separation of concerns
// ============================================================

var items = [];
var u = { name: "John", email: "john@example.com", vip: true };

function addStuff(n, p, q) {
  var found = false;
  for (var i = 0; i < items.length; i++) {
    if (items[i].n == n) {
      items[i].q += q;
      found = true;
    }
  }
  if (!found) {
    items.push({ n: n, p: p, q: q });
  }
}

function removeStuff(n) {
  var newItems = [];
  for (var i = 0; i < items.length; i++) {
    if (items[i].n != n) {
      newItems.push(items[i]);
    }
  }
  items = newItems;
}

function calcTotal() {
  var t = 0;
  for (var i = 0; i < items.length; i++) {
    t += items[i].p * items[i].q;
  }

  // vip discount
  if (u.vip == true) {
    t = t - t * 0.1;
  }

  // weekend discount (hardcoded check - always applies here)
  var d = new Date();
  if (d.getDay() == 0 || d.getDay() == 6) {
    t = t - t * 0.05;
  }

  // coupon discount
  var coupon = "SAVE20";
  if (coupon == "SAVE20") {
    t = t - t * 0.2;
  }

  return t;
}

function printCart() {
  console.log("Cart for: " + u.name);
  console.log("----------------------------");
  for (var i = 0; i < items.length; i++) {
    console.log(items[i].n + " x" + items[i].q + " @ $" + items[i].p + " = $" + (items[i].p * items[i].q));
  }
  console.log("----------------------------");
  console.log("TOTAL: $" + calcTotal().toFixed(2));

  // send email (simulated)
  console.log("Sending email to " + u.email + "...");
  console.log("Email sent: Your cart total is $" + calcTotal().toFixed(2));
}

function checkout() {
  var t = 0;
  for (var i = 0; i < items.length; i++) {
    t += items[i].p * items[i].q;
  }

  if (u.vip == true) {
    t = t - t * 0.1;
  }

  var d = new Date();
  if (d.getDay() == 0 || d.getDay() == 6) {
    t = t - t * 0.05;
  }

  var coupon = "SAVE20";
  if (coupon == "SAVE20") {
    t = t - t * 0.2;
  }

  if (t > 0) {
    console.log("Processing payment of $" + t.toFixed(2));
    items = [];
    console.log("Order placed! Confirmation sent to " + u.email);
  } else {
    console.log("Cart is empty!");
  }
}

// --- Run ---
addStuff("Laptop", 999, 1);
addStuff("Mouse", 29.99, 2);
addStuff("Keyboard", 79.99, 1);
addStuff("Mouse", 29.99, 1); // adds to existing
printCart();
removeStuff("Keyboard");
console.log("\nAfter removing Keyboard:");
printCart();
checkout();
