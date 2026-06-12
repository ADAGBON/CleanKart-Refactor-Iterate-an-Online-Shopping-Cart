// ============================================================
// ITERATION 4 — OBSERVER PATTERN for Price Drop Notifications
// Changes made:
//  - Introduced EventEmitter-style Observer pattern on Product
//  - Products can now notify registered observers when price drops
//  - EmailNotifier and ConsoleNotifier are concrete observers
//  - Cart subscribes users to products they add
//  - Strategy pattern from iteration 3 is retained
// ============================================================

// ----- Observer Infrastructure -----

class PriceDropNotifier {
  // Base class (interface contract)
  notify(product, oldPrice, newPrice) {
    throw new Error("notify() must be implemented by subclass");
  }
}

class EmailNotifier extends PriceDropNotifier {
  constructor(user) {
    super();
    this.user = user;
  }
  notify(product, oldPrice, newPrice) {
    const saving = (oldPrice - newPrice).toFixed(2);
    console.log(
      `[EMAIL → ${this.user.email}] Price drop on "${product.name}"! ` +
      `Was $${oldPrice}, now $${newPrice}. Save $${saving}!`
    );
  }
}

class ConsoleNotifier extends PriceDropNotifier {
  notify(product, oldPrice, newPrice) {
    console.log(
      `[ALERT] "${product.name}" dropped from $${oldPrice} → $${newPrice}`
    );
  }
}

// ----- Product (Observable) -----

class Product {
  constructor(name, price) {
    this.name = name;
    this._price = price;
    this._observers = [];
  }

  get price() {
    return this._price;
  }

  set price(newPrice) {
    if (newPrice < this._price) {
      const oldPrice = this._price;
      this._price = newPrice;
      this._notifyObservers(oldPrice, newPrice);
    } else {
      this._price = newPrice;
    }
  }

  subscribe(observer) {
    this._observers.push(observer);
  }

  unsubscribe(observer) {
    this._observers = this._observers.filter(o => o !== observer);
  }

  _notifyObservers(oldPrice, newPrice) {
    this._observers.forEach(observer => observer.notify(this, oldPrice, newPrice));
  }
}

// ----- Discount Strategies (carried over from iteration 3) -----

class VipDiscount {
  constructor(user) { this.user = user; }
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

// ----- Shopping Cart -----

class ShoppingCart {
  constructor(user, discountStrategies = []) {
    this.user = user;
    this.items = []; // [{ product, quantity }]
    this.discountStrategies = discountStrategies;
    this._emailNotifier = new EmailNotifier(user);
  }

  addItem(product, quantity) {
    const existing = this.items.find(entry => entry.product.name === product.name);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ product, quantity });
      // Auto-subscribe the user to price drop alerts for this product
      product.subscribe(this._emailNotifier);
      product.subscribe(new ConsoleNotifier());
    }
  }

  removeItem(productName) {
    const entry = this.items.find(e => e.product.name === productName);
    if (entry) {
      entry.product.unsubscribe(this._emailNotifier);
    }
    this.items = this.items.filter(e => e.product.name !== productName);
  }

  calculateSubtotal() {
    return this.items.reduce(
      (sum, { product, quantity }) => sum + product.price * quantity,
      0
    );
  }

  calculateTotal() {
    const subtotal = this.calculateSubtotal();
    console.log(`Subtotal: $${subtotal.toFixed(2)}`);
    return this.discountStrategies.reduce(
      (total, strategy) => strategy.apply(total),
      subtotal
    );
  }

  printCart() {
    console.log(`\nCart for: ${this.user.name}`);
    console.log("----------------------------");
    this.items.forEach(({ product, quantity }) => {
      const lineTotal = (product.price * quantity).toFixed(2);
      console.log(`${product.name} x${quantity} @ $${product.price} = $${lineTotal}`);
    });
    console.log("----------------------------");
    const total = this.calculateTotal();
    console.log(`TOTAL: $${total.toFixed(2)}`);
  }

  checkout() {
    if (this.items.length === 0) {
      console.log("Cart is empty!");
      return;
    }
    const total = this.calculateTotal();
    console.log(`\nProcessing payment of $${total.toFixed(2)}`);
    this.items = [];
    console.log(`Order placed! Confirmation sent to ${this.user.email}`);
  }
}

// ----- Run -----

const user = { name: "John", email: "john@example.com", isVip: true };

const laptop = new Product("Laptop", 999);
const mouse = new Product("Mouse", 29.99);
const keyboard = new Product("Keyboard", 79.99);

const couponStrategy = new CouponDiscount({ SAVE20: 0.20, SAVE10: 0.10 });
couponStrategy.applyCoupon("SAVE20");

const cart = new ShoppingCart(user, [
  new VipDiscount(user),
  new WeekendDiscount(),
  couponStrategy,
]);

cart.addItem(laptop, 1);
cart.addItem(mouse, 2);
cart.addItem(keyboard, 1);
cart.printCart();

// Simulate price drops — observers fire automatically
console.log("\n--- Store updates prices ---");
laptop.price = 849;   // triggers notifications
mouse.price = 24.99;  // triggers notifications
keyboard.price = 89;  // price went UP — no notification

console.log("\nUpdated cart:");
cart.printCart();
cart.checkout();
