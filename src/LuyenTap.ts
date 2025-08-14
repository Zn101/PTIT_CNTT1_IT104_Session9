class Customer {
    id: number;
    name: string;
    email: string;
    shippingAddress: string;

    constructor(id: number, name: string, email: string, shippingAddress: string) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.shippingAddress = shippingAddress;
    }

    getDetails() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            shippingAddress: this.shippingAddress
        };
    }
}

abstract class Product {
    id: number;
    name: string;
    price: number;
    stock: number;

    constructor(id: number, name: string, price: number, stock: number) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    sell(quantity: number): void {
        if (this.stock < quantity) {
            console.log("Not enough in stock");
            return;
        }
        this.stock -= quantity;
    }

    restock(quantity: number): void {
        this.stock += quantity;
    }

    abstract getProductInfo(): string;
    abstract getShippingCost(distance: number): number;
    abstract getCategory(): string;
}

class ElectronicsProduct extends Product {
    warrantyPeriod: number;
    shippingPrice: number = 50000;

    constructor(id: number, name: string, price: number, stock: number, warrantyPeriod: number) {
        super(id, name, price, stock);
        this.warrantyPeriod = warrantyPeriod;
    }

    getProductInfo(): string {
        return `Name: ${this.name} - ID: ${this.id} - Price: ${this.price} - Stock: ${this.stock} - Warranty: ${this.warrantyPeriod} month(s)`;
    }

    getShippingCost(distance: number): number {
        return distance * this.shippingPrice;
    }

    getCategory(): string {
        return "Electronic Product";
    }
}

class ClothingProduct extends Product {
    size: number;
    color: string;
    shippingPrice: number = 25000;

    constructor(id: number, name: string, price: number, stock: number, size: number, color: string) {
        super(id, name, price, stock);
        this.size = size;
        this.color = color;
    }

    getProductInfo(): string {
        return `Name: ${this.name} - ID: ${this.id} - Price: ${this.price} - Stock: ${this.stock} - Size: ${this.size} - Color: ${this.color}`;
    }

    getShippingCost(distance: number): number {
        return distance * this.shippingPrice;
    }

    getCategory(): string {
        return "Clothing Product";
    }
}

class Order {
    orderId: number;
    customer: Customer;
    products: { product: Product; quantity: number }[];
    totalAmount: number;

    constructor(orderId: number, customer: Customer, products: { product: Product; quantity: number }[]) {
        this.orderId = orderId;
        this.customer = customer;
        this.products = products;
        this.totalAmount = products.reduce((sum, p) => sum + p.product.price * p.quantity, 0);
    }

    getDetails() {
        return {
            orderId: this.orderId,
            customer: this.customer.getDetails(),
            products: this.products.map(p => ({
                product: p.product.getProductInfo(),
                quantity: p.quantity
            })),
            totalAmount: this.totalAmount
        };
    }
}

class Store {
    products: Product[] = [];
    customers: Customer[] = [];
    orders: Order[] = [];
    private orderIdCounter: number = 1;
    private customerIdCounter: number = 1;
    private productIdCounter: number = 1;

    addProduct(product: Product): void {
        this.products.push(product);
    }

    addCustomer(name: string, email: string, address: string): void {
        const newCustomer = new Customer(this.customerIdCounter++, name, email, address);
        this.customers.push(newCustomer);
        console.log("Customer added successfully.");
    }

    createOrder(customerId: number, productQuantities: { productId: number; quantity: number }[]): Order | null {
        const customer = this.findEntityById(this.customers, customerId);
        if (!customer) {
            console.log("Customer not found.");
            return null;
        }

        const orderProducts: { product: Product; quantity: number }[] = [];
        for (const pq of productQuantities) {
            const product = this.findEntityById(this.products, pq.productId);
            if (!product) {
                console.log(`Product ID ${pq.productId} not found.`);
                return null;
            }
            if (product.stock < pq.quantity) {
                console.log(`Not enough stock for ${product.name}.`);
                return null;
            }
            product.sell(pq.quantity);
            orderProducts.push({ product, quantity: pq.quantity });
        }

        const order = new Order(this.orderIdCounter++, customer, orderProducts);
        this.orders.push(order);
        console.log("Order created successfully.");
        return order;
    }

    cancelOrder(orderId: number): void {
        const index = this.orders.findIndex(o => o.orderId === orderId);
        if (index === -1) {
            console.log("Order not found.");
            return;
        }
        const order = this.orders.find(o => o.orderId === orderId);
        if (!order) {
            console.log("Order not found.");
            return;
        }
        for (const item of order.products) {
            item.product.restock(item.quantity);
        }
        this.orders.splice(index, 1);
        console.log("Order cancelled.");
    }

    listAvailableProducts(): void {
        this.products.filter(p => p.stock > 0).forEach(p => console.log(p.getProductInfo()));
    }

    listCustomerOrders(customerId: number): void {
        this.orders.filter(o => o.customer.id === customerId).forEach(o => console.log(o.getDetails()));
    }

    calculateTotalRevenue(): number {
        return this.orders.reduce((sum, o) => sum + o.totalAmount, 0);
    }

    countProductsByCategory(): void {
        const counts = this.products.reduce((acc, p) => {
            const category = p.getCategory();
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        console.log(counts);
    }

    findEntityById<T extends { id: number }>(collection: T[], id: number): T | undefined {
        return collection.find(item => item.id === id);
    }
}

// --- CLI Menu ---
const store = new Store();
let choice: number;

do {
    console.log("\n==== STORE MENU ====");
    console.log("1. Add new customer");
    console.log("2. Add new product");
    console.log("3. Create new order");
    console.log("4. Cancel order");
    console.log("5. List available products");
    console.log("6. List customer's orders");
    console.log("7. Show total revenue");
    console.log("8. Count products by category");
    console.log("9. Restock a product");
    console.log("10. Find entity by ID");
    console.log("11. Show product details");
    console.log("12. Exit");

    choice = Number(prompt("Enter your choice: "));

    switch (choice) {
        case 1: {
            const name = prompt("Customer name: ")!;
            const email = prompt("Email: ")!;
            const address = prompt("Shipping address: ")!;
            store.addCustomer(name, email, address);
            break;
        }
        case 2: {
            const type = prompt("Product type (1: Electronics, 2: Clothing): ")!;
            const name = prompt("Product name: ")!;
            const price = Number(prompt("Price: "))!;
            const stock = Number(prompt("Stock: "))!;
            if (type === "1") {
                const warranty = Number(prompt("Warranty period (months): "));
                store.addProduct(new ElectronicsProduct(store["productIdCounter"]++, name, price, stock, warranty));
            } else {
                const size = Number(prompt("Size: "))!;
                const color = prompt("Color: ")!;
                store.addProduct(new ClothingProduct(store["productIdCounter"]++, name, price, stock, size, color));
            }
            break;
        }
        case 3: {
            const customerId = Number(prompt("Customer ID: "));
            const productCount = Number(prompt("Number of products in order: "));
            const productQuantities: { productId: number; quantity: number }[] = [];
            for (let i = 0; i < productCount; i++) {
                const productId = Number(prompt("Product ID: "));
                const quantity = Number(prompt("Quantity: "));
                productQuantities.push({ productId, quantity });
            }
            store.createOrder(customerId, productQuantities);
            break;
        }
        case 4: {
            const orderId = Number(prompt("Order ID to cancel: "));
            store.cancelOrder(orderId);
            break;
        }
        case 5:
            store.listAvailableProducts();
            break;
        case 6: {
            const customerId = Number(prompt("Customer ID: "));
            store.listCustomerOrders(customerId);
            break;
        }
        case 7:
            console.log("Total Revenue:", store.calculateTotalRevenue());
            break;
        case 8:
            store.countProductsByCategory();
            break;
        case 9: {
            const productId = Number(prompt("Product ID: "));
            const quantity = Number(prompt("Restock quantity: "));
            const product = store.findEntityById(store.products, productId);
            if (product) {
                product.restock(quantity);
                console.log("Restocked successfully.");
            } else {
                console.log("Product not found.");
            }
            break;
        }
        case 10: {
            const type = prompt("Find (1: Customer, 2: Product): ");
            const id = Number(prompt("ID: "));
            if (type === "1") {
                console.log(store.findEntityById(store.customers, id) || "Not found");
            } else {
                console.log(store.findEntityById(store.products, id) || "Not found");
            }
            break;
        }
        case 11: {
            const productId = Number(prompt("Product ID: "));
            const product = store.findEntityById(store.products, productId);
            if (product) {
                console.log(product.getProductInfo());
            } else {
                console.log("Product not found.");
            }
            break;
        }
        case 12:
            console.log("Exiting...");
            break;
        default:
            console.log("Invalid choice.");
    }
} while (choice !== 12);
