// ============================================================
// ITERATION 2 — BASIC REFACTORING
// Changes made:
//  - Renamed cryptic variables (n→name, p→price, q→quantity, u→user, t→total)
//  - Extracted duplicate total calculation into one function
//  - Removed dead/duplicate code in checkout()
//  - Replaced magic numbers with named constants
//  - Separated email notification from printCart()
// ============================================================

const DISCOUNT_VIP = 0.10;
const DISCOUNT_WEEKEND = 0.05;
const DISCOUNT_COUPON = 0.20;
const COUPON_CODE = "SAVE20";

let cartItems = [];
const currentUser = { name: "John", email: "john@example.com", isVip: true };

function addItem(name, price, quantity) {
  const existing = cartItems.find(item => item.name === name);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cartItems.push({ name, price, quantity });
  }
}

function removeItem(name) {
  cartItems = cartItems.filter(item => item.name !== name);
}

function calculateSubtotal() {
  return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
}

function applyDiscounts(subtotal) {
  let total = subtotal;

  if (currentUser.isVip) {
    total -= total * DISCOUNT_VIP;
  }

  const today = new Date();
  const isWeekend = today.getDay() === 0 || today.getDay() === 6;
  if (isWeekend) {
    total -= total * DISCOUNT_WEEKEND;
  }

  // Coupon is hardcoded for now — will be extracted in later iterations
  if (COUPON_CODE === "SAVE20") {
    total -= total * DISCOUNT_COUPON;
  }

  return total;
}

function calculateTotal() {
  return applyDiscounts(calculateSubtotal());
}

function sendConfirmationEmail(total) {
  console.log(`Sending email to ${currentUser.email}...`);
  console.log(`Email sent: Your cart total is $${total.toFixed(2)}`);
}

function printCart() {
  const total = calculateTotal();
  console.log(`Cart for: ${currentUser.name}`);
  console.log("----------------------------");
  cartItems.forEach(item => {
    console.log(`${item.name} x${item.quantity} @ $${item.price} = $${(item.price * item.quantity).toFixed(2)}`);
  });
  console.log("----------------------------");
  console.log(`TOTAL: $${total.toFixed(2)}`);
  sendConfirmationEmail(total);
}

function checkout() {
  const total = calculateTotal();
  if (total <= 0) {
    console.log("Cart is empty!");
    return;
  }
  console.log(`Processing payment of $${total.toFixed(2)}`);
  cartItems = [];
  console.log(`Order placed! Confirmation sent to ${currentUser.email}`);
}

// --- Run ---
addItem("Laptop", 999, 1);
addItem("Mouse", 29.99, 2);
addItem("Keyboard", 79.99, 1);
addItem("Mouse", 29.99, 1);
printCart();
removeItem("Keyboard");
console.log("\nAfter removing Keyboard:");
printCart();
checkout();
