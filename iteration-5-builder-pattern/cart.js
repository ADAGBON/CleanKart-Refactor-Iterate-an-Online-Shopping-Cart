// ============================================================
// ITERATION 5 — BUILDER PATTERN for Complex Product Creation
// Changes made:
//  - Introduced ProductBuilder to construct products with
//    optional fields (category, sku, tags, warranty, weight)
//    without telescoping constructors or messy config objects
//  - Product class extended with metadata fields
//  - All previous patterns (Strategy, Observer) retained
//  - CartBuilder added for composing a ready-to-use cart
// ============================================================

// ----- Observer Infrastructure -----

class PriceDropNotifier {
  notify(product, oldPrice, newPrice) {
    throw new Error("notify() must be implemented");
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
      `[EMAIL → ${this.user.email}] "${product.name}" dropped ` +
      `$${oldPrice} → $${newPrice} (save $${saving})`
    );
  }
}

class ConsoleNotifier extends PriceDropNotifier {
  notify(product, oldPrice, newPrice) {
    console.log(`[ALERT] "${product.name}": $${oldPrice} → $${newPrice}`);
  }
}

// ----- Product (Observable) -----

class Product {
  constructor({ name, price, category = "General", sku = null, tags = [], warranty = 0, weight = 0 }) {
    this.name = name;
    this._price = price;
    this.category = category;
    this.sku = sku;
    this.tags = tags;
    this.warranty = warranty; // months
    this.weight = weight;     // kg
    this._observers = [];
  }

  get price() { return this._price; }

  set price(newPrice) {
    if (newPrice < this._price) {
      const oldPrice = this._price;
      this._price = newPrice;
      this._notifyObservers(oldPrice, newPrice);
    } else {
      this._price = newPrice;
    }
  }

  subscribe(observer)   { this._observers.push(observer); }
  unsubscribe(observer) { this._observers = this._observers.filter(o => o !== observer); }

  _notifyObservers(oldPrice, newPrice) {
    this._observers.forEach(o => o.notify(this, oldPrice, newPrice));
  }

  toString() {
    return `${this.name} [SKU:${this.sku ?? "N/A"} | ${this.category} | $${this._price}]`;
  }
}

// ----- Builder -----

class ProductBuilder {
  constructor(name, price) {
    this._config = { name, price };
  }

  category(value)  { this._config.category = value;  return this; }
  sku(value)       { this._config.sku = value;        return this; }
  tags(...values)  { this._config.tags = values;      return this; }
  warranty(months) { this._config.warranty = months;  return this; }
  weight(kg)       { this._config.weight = kg;        return this; }

  build() {
    return new Product(this._config);
  }
}

// ----- Discount Strategies -----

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
    if (![0, 6].includes(new Date().getDay())) return total;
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
    this.items = [];
    this.discountStrategies = discountStrategies;
    this._emailNotifier = new EmailNotifier(user);
  }

  addItem(product, quantity) {
    const existing = this.items.find(e => e.product.name === product.name);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({ product, quantity });
      product.subscribe(this._emailNotifier);
      product.subscribe(new ConsoleNotifier());
    }
  }

  removeItem(productName) {
    const entry = this.items.find(e => e.product.name === productName);
    if (entry) entry.product.unsubscribe(this._emailNotifier);
    this.items = this.items.filter(e => e.product.name !== productName);
  }

  calculateSubtotal() {
    return this.items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  }

  calculateTotal() {
    const subtotal = this.calculateSubtotal();
    console.log(`Subtotal: $${subtotal.toFixed(2)}`);
    return this.discountStrategies.reduce((total, s) => s.apply(total), subtotal);
  }

  printCart() {
    console.log(`\nCart for: ${this.user.name}`);
    console.log("----------------------------");
    this.items.forEach(({ product, quantity }) => {
      const lineTotal = (product.price * quantity).toFixed(2);
      console.log(`${product.name} x${quantity} @ $${product.price} = $${lineTotal}`);
      if (product.warranty > 0) console.log(`  └─ Warranty: ${product.warranty} months`);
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

// ----- CartBuilder (bonus) -----

class CartBuilder {
  constructor(user) {
    this._user = user;
    this._strategies = [];
    this._couponStrategy = null;
  }

  withVipDiscount()        { this._strategies.push(new VipDiscount(this._user)); return this; }
  withWeekendDiscount()    { this._strategies.push(new WeekendDiscount());        return this; }
  withCoupon(code, rates)  {
    this._couponStrategy = new CouponDiscount(rates);
    this._couponStrategy.applyCoupon(code);
    this._strategies.push(this._couponStrategy);
    return this;
  }

  build() {
    return new ShoppingCart(this._user, this._strategies);
  }
}

// ----- Run -----

const user = { name: "John", email: "john@example.com", isVip: true };

// Build products with rich metadata using the Builder
const laptop = new ProductBuilder("Laptop", 999)
  .category("Electronics")
  .sku("ELEC-LP-001")
  .tags("portable", "gaming", "work")
  .warranty(24)
  .weight(1.8)
  .build();

const mouse = new ProductBuilder("Mouse", 29.99)
  .category("Accessories")
  .sku("ACC-MS-002")
  .tags("wireless", "ergonomic")
  .warranty(12)
  .weight(0.1)
  .build();

const keyboard = new ProductBuilder("Keyboard", 79.99)
  .category("Accessories")
  .sku("ACC-KB-003")
  .tags("mechanical", "backlit")
  .warranty(12)
  .weight(0.9)
  .build();

console.log("Products created:");
console.log(laptop.toString());
console.log(mouse.toString());
console.log(keyboard.toString());

// Build cart using CartBuilder
const cart = new CartBuilder(user)
  .withVipDiscount()
  .withWeekendDiscount()
  .withCoupon("SAVE20", { SAVE20: 0.20, SAVE10: 0.10 })
  .build();

cart.addItem(laptop, 1);
cart.addItem(mouse, 2);
cart.addItem(keyboard, 1);
cart.printCart();

console.log("\n--- Store updates prices ---");
laptop.price = 849;
mouse.price = 24.99;

console.log("\nUpdated cart:");
cart.printCart();
cart.checkout();
