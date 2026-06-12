// ============================================================
// ITERATION 3 — STRATEGY PATTERN for Discount Calculation
// Changes made:
//  - Introduced Strategy pattern: each discount is its own object
//    with an apply(total) method — new discounts add zero coupling
//  - Cart now accepts an array of discount strategies at runtime
//  - Removed hardcoded coupon check from the cart core logic
//  - Coupon strategy is composable and swappable
// ============================================================

// ----- Discount Strategies -----

class VipDiscount {
  constructor(user) {
    this.user = user;
  }
  apply(total) {
    if (!this.user.isVip) return total;
    const discount = total * 0.10;
    console.log(`  VIP discount: -$${discount.toFixed(2)}`);
    return total - discount;
  }
}

class WeekendDiscount {
  apply(total) {
    const isWeekend = [0, 6].includes(new Date().getDay());
    if (!isWeekend) return total;
    const discount = total * 0.05;
    console.log(`  Weekend discount: -$${discount.toFixed(2)}`);
    return total - discount;
  }
}

class CouponDiscount {
  constructor(validCoupons) {
    // validCoupons: { "SAVE20": 0.20, "SAVE10": 0.10 }
    this.validCoupons = validCoupons;
    this.appliedCoupon = null;
  }

  applyCoupon(code) {
    if (this.validCoupons[code] !== undefined) {
      this.appliedCoupon = code;
      console.log(`Coupon "${code}" applied.`);
    } else {
      console.log(`Coupon "${code}" is invalid.`);
    }
  }

  apply(total) {
    if (!this.appliedCoupon) return total;
    const rate = this.validCoupons[this.appliedCoupon];
    const discount = total * rate;
    console.log(`  Coupon (${this.appliedCoupon}): -$${discount.toFixed(2)}`);
    return total - discount;
  }
}

// ----- Cart -----

class ShoppingCart {
  constructor(user, discountStrategies = []) {
    this.user = user;
    this.items = [];
    this.discountStrategies = discountStrategies;
  }

  addItem(name, price, quantity) {
    const existing = this.items.find(item => item.name === name);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ name, price, quantity });
    }
  }

  removeItem(name) {
    this.items = this.items.filter(item => item.name !== name);
  }

  calculateSubtotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  calculateTotal() {
    const subtotal = this.calculateSubtotal();
    console.log(`Subtotal: $${subtotal.toFixed(2)}`);
    // Each strategy is applied in sequence — order matters
    return this.discountStrategies.reduce(
      (total, strategy) => strategy.apply(total),
      subtotal
    );
  }

  printCart() {
    console.log(`\nCart for: ${this.user.name}`);
    console.log("----------------------------");
    this.items.forEach(item => {
      const lineTotal = (item.price * item.quantity).toFixed(2);
      console.log(`${item.name} x${item.quantity} @ $${item.price} = $${lineTotal}`);
    });
    console.log("----------------------------");
    const total = this.calculateTotal();
    console.log(`TOTAL: $${total.toFixed(2)}`);
  }

  checkout() {
    const total = this.calculateTotal();
    if (this.items.length === 0) {
      console.log("Cart is empty!");
      return;
    }
    console.log(`\nProcessing payment of $${total.toFixed(2)}`);
    this.items = [];
    console.log(`Order placed! Confirmation sent to ${this.user.email}`);
  }
}

// ----- Run -----

const user = { name: "John", email: "john@example.com", isVip: true };

const couponStrategy = new CouponDiscount({ SAVE20: 0.20, SAVE10: 0.10 });
couponStrategy.applyCoupon("SAVE20");

const cart = new ShoppingCart(user, [
  new VipDiscount(user),
  new WeekendDiscount(),
  couponStrategy,
]);

cart.addItem("Laptop", 999, 1);
cart.addItem("Mouse", 29.99, 2);
cart.addItem("Keyboard", 79.99, 1);
cart.addItem("Mouse", 29.99, 1);
cart.printCart();

cart.removeItem("Keyboard");
console.log("\nAfter removing Keyboard:");
cart.printCart();

cart.checkout();
