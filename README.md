# Shopping Cart System — Refactoring & Iterative Design

A hands-on exercise in low-level design, demonstrating how to transform messy, untestable code into a clean, modular codebase through five iterative refactoring steps. Each iteration is a standalone, runnable JavaScript file.

---

## Project Structure

```
├── iteration-1-messy/
│   └── cart.js               # Starting point — intentionally bad code
├── iteration-2-basic-refactor/
│   └── cart.js               # Clean names, extracted methods, DRY
├── iteration-3-strategy-pattern/
│   └── cart.js               # Strategy pattern for discount calculation
├── iteration-4-observer-pattern/
│   └── cart.js               # Observer pattern for price drop alerts
├── iteration-5-builder-pattern/
│   └── cart.js               # Builder pattern for product/cart creation
├── SUMMARY_REPORT.md         # Full written analysis of changes made
└── README.md
```

---

## Getting Started

No dependencies. Requires [Node.js](https://nodejs.org) (v14+).

```bash
# Run any iteration directly
node iteration-1-messy/cart.js
node iteration-2-basic-refactor/cart.js
node iteration-3-strategy-pattern/cart.js
node iteration-4-observer-pattern/cart.js
node iteration-5-builder-pattern/cart.js
```

---

## Iteration Walkthrough

### Iteration 1 — Messy Baseline

The starting code is intentionally written with common anti-patterns.

**Code smells present:**
- Cryptic variable names (`n`, `p`, `q`, `u`, `t`)
- Magic numbers (`0.1`, `0.05`, `0.2`) with no explanation
- Duplicate total calculation logic in two functions
- Email notification hardcoded inside the display function
- Global mutable state with `var`

```js
// Example of what we start with
function addStuff(n, p, q) { ... }
function calcTotal() {
  // discount logic copy-pasted again here
}
function checkout() {
  // same discount logic copy-pasted AGAIN
}
```

---

### Iteration 2 — Basic Refactoring

Applies foundational clean code techniques without introducing any patterns.

**Changes made:**
- Renamed all variables and functions to be self-documenting
- Replaced magic numbers with named constants (`DISCOUNT_VIP`, `DISCOUNT_COUPON`)
- Extracted `calculateSubtotal()` and `applyDiscounts()` to eliminate duplication
- Separated `sendConfirmationEmail()` from `printCart()`
- Switched from `var` to `const`/`let`

```js
const DISCOUNT_VIP = 0.10;

function calculateTotal() {
  return applyDiscounts(calculateSubtotal());
}
```

---

### Iteration 3 — Strategy Pattern

**Problem:** Adding a new discount type required editing the cart's internal logic — a violation of the Open/Closed Principle.

**Solution:** Each discount becomes its own class with an `apply(total)` method. The cart holds an array of strategies and knows nothing about the discount rules themselves.

```js
class VipDiscount {
  apply(total) { return total - total * 0.10; }
}

class CouponDiscount {
  apply(total) { /* ... */ }
}

// Cart accepts any combination at runtime
const cart = new ShoppingCart(user, [
  new VipDiscount(user),
  new WeekendDiscount(),
  new CouponDiscount({ SAVE20: 0.20 }),
]);
```

Adding a new discount type now requires **zero changes** to the cart class.

---

### Iteration 4 — Observer Pattern

**Problem:** There was no way for users to be notified when a product's price drops without polling or tight coupling.

**Solution:** `Product` becomes an observable. When its price setter detects a drop, it automatically notifies all registered observers.

```js
class EmailNotifier {
  notify(product, oldPrice, newPrice) {
    console.log(`[EMAIL] "${product.name}" dropped $${oldPrice} → $${newPrice}`);
  }
}

// Cart auto-subscribes the user when an item is added
cart.addItem(laptop, 1); // laptop now has an EmailNotifier attached

// Later, when the store updates the price:
laptop.price = 849; // fires notification automatically
```

New notification channels (SMS, push) can be added with no changes to `Product` or `ShoppingCart`.

---

### Iteration 5 — Builder Pattern

**Problem:** Products gained optional metadata (SKU, category, tags, warranty, weight). Passing all fields as constructor arguments creates an unreadable "telescoping constructor."

**Solution:** `ProductBuilder` provides a fluent API for constructing products step by step. `CartBuilder` applies the same idea to cart composition.

```js
const laptop = new ProductBuilder("Laptop", 999)
  .category("Electronics")
  .sku("ELEC-LP-001")
  .tags("portable", "gaming")
  .warranty(24)
  .weight(1.8)
  .build();

const cart = new CartBuilder(user)
  .withVipDiscount()
  .withWeekendDiscount()
  .withCoupon("SAVE20", { SAVE20: 0.20 })
  .build();
```

---

## Design Patterns Used

| Pattern | Where | Problem Solved |
|---|---|---|
| **Strategy** | Iteration 3 | Swap discount algorithms without touching the cart |
| **Observer** | Iteration 4 | Notify users of price drops without polling or coupling |
| **Builder** | Iteration 5 | Construct complex objects without telescoping constructors |

---

## Clean Code Principles Applied

| Principle | Iteration |
|---|---|
| Meaningful Names | 2 |
| Single Responsibility | 2 |
| DRY (Don't Repeat Yourself) | 2 |
| Open/Closed Principle | 3 |
| Dependency Inversion | 3, 4 |
| Encapsulation | 4 |
| Composition over Inheritance | 3, 4, 5 |

---

## Key Takeaway

> Refactor in small steps. Keep the code runnable after every change.

The progression from iteration 1 to 5 shows that design patterns are not destinations — they are tools you reach for when a specific problem (rigid coupling, duplication, unreadable construction) makes itself known.

For the full written analysis, see [SUMMARY_REPORT.md](SUMMARY_REPORT.md).
