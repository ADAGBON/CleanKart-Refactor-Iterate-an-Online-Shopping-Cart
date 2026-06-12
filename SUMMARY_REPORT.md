# Shopping Cart System — Refactoring Summary Report

## Overview

Starting from an intentionally messy script, we iteratively refactored a shopping cart system through 5 stages, applying clean code principles and three design patterns. Each iteration kept the code runnable.

---

## Iteration-by-Iteration Breakdown

### Iteration 1 — Messy Starting Code (`iteration-1-messy/cart.js`)

**Code smells identified:**

| Smell | Example |
|---|---|
| Cryptic naming | `n`, `p`, `q`, `u`, `t` as variable names |
| Long methods | `calcTotal()` and `checkout()` doing 4 different jobs each |
| Duplicate logic | Total calculation copied verbatim in both `calcTotal()` and `checkout()` |
| Magic numbers | `0.1`, `0.05`, `0.2` with no explanation |
| Tight coupling | Email sending hardcoded inside `printCart()` |
| Global mutable state | `var items = []` and `var u = {}` at module scope |

---

### Iteration 2 — Basic Refactoring (`iteration-2-basic-refactor/cart.js`)

**Techniques applied:**

- **Rename Variable/Method** — `n → name`, `p → price`, `q → quantity`, `u → currentUser`
- **Extract Method** — `calculateSubtotal()` and `applyDiscounts()` split out of `calcTotal()`
- **Remove Duplication** — `checkout()` now calls `calculateTotal()` instead of re-implementing it
- **Replace Magic Numbers** — constants like `DISCOUNT_VIP = 0.10` replace bare numbers
- **Separate Concerns** — `sendConfirmationEmail()` extracted from `printCart()`

**Clean code principles applied:** Meaningful names, DRY (Don't Repeat Yourself), Single Responsibility.

---

### Iteration 3 — Strategy Pattern (`iteration-3-strategy-pattern/cart.js`)

**Problem it solved:** Discount logic was entangled in the cart. Adding a new discount type required editing `applyDiscounts()` directly — violating the Open/Closed Principle.

**Pattern applied: Strategy**

> Define a family of algorithms, encapsulate each one, and make them interchangeable.

- `VipDiscount`, `WeekendDiscount`, and `CouponDiscount` each implement an `apply(total)` method
- `ShoppingCart` accepts an array of strategies at construction time
- Adding a new discount (e.g., `FlashSaleDiscount`) requires **zero changes** to the cart class

**Benefit:** Cart is closed for modification, open for extension.

---

### Iteration 4 — Observer Pattern (`iteration-4-observer-pattern/cart.js`)

**Problem it solved:** Price drop notifications were not implemented at all in earlier iterations. Polling for price changes would be wasteful; the cart needed to react automatically.

**Pattern applied: Observer**

> When one object changes state, all dependents are notified automatically.

- `Product` is the **Subject (Observable)** — it holds a list of observers
- `EmailNotifier` and `ConsoleNotifier` are **Observers** — they implement `notify()`
- When `product.price` is set via a setter and drops below the old price, observers fire automatically
- `ShoppingCart.addItem()` auto-subscribes the user's email notifier to each added product

**Benefit:** Products and notification logic are fully decoupled. New notification types (SMS, push) add zero coupling.

---

### Iteration 5 — Builder Pattern (`iteration-5-builder-pattern/cart.js`)

**Problem it solved:** Products gained optional metadata (SKU, category, tags, warranty, weight). Passing all these as constructor arguments creates a "telescoping constructor" anti-pattern.

**Pattern applied: Builder**

> Separate the construction of a complex object from its representation.

- `ProductBuilder` uses a fluent API (`new ProductBuilder("Laptop", 999).category("Electronics").sku("X").warranty(24).build()`)
- Each method returns `this`, enabling method chaining
- The `Product` constructor accepts a single config object — no positional argument confusion
- `CartBuilder` (bonus) applies the same idea to cart composition

**Benefit:** Product construction is readable, self-documenting, and safe against argument-order bugs.

---

## Clean Code Principles Applied

| Principle | Where Applied |
|---|---|
| **Meaningful Names** | Iteration 2 — all cryptic names eliminated |
| **Single Responsibility** | Iteration 2 — email, total calc, display all separated |
| **DRY (Don't Repeat Yourself)** | Iteration 2 — duplicate total logic removed |
| **Open/Closed** | Iteration 3 — new discounts don't touch the cart |
| **Dependency Inversion** | Iteration 3 & 4 — cart depends on abstractions, not concrete notifiers |
| **Encapsulation** | Iteration 4 — price setter hides observer notification logic |
| **Composition over Inheritance** | Throughout — strategies/observers composed, not subclassed |

---

## Pattern Impact Summary

```
Strategy  →  Discount algorithms are plug-and-play. Zero coupling between cart and discount rules.
Observer  →  Products notify subscribers on price drops. No polling, no tight coupling to UI/email.
Builder   →  Complex objects assembled step-by-step with readable, fluent syntax.
```

---

## How to Run Any Iteration

```bash
node iteration-1-messy/cart.js
node iteration-2-basic-refactor/cart.js
node iteration-3-strategy-pattern/cart.js
node iteration-4-observer-pattern/cart.js
node iteration-5-builder-pattern/cart.js
```

No dependencies — all iterations run with plain Node.js.
