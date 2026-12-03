CREATE TABLE categories (
category_id INTEGER PRIMARY KEY,
category_name TEXT NOT NULL UNIQUE,
description TEXT
);

CREATE TABLE suppliers (
supplier_id INTEGER PRIMARY KEY,
supplier_name TEXT NOT NULL,
phone TEXT NOT NULL,
email TEXT UNIQUE,
address TEXT
);

CREATE TABLE warehouses (
warehouse_id INTEGER PRIMARY KEY,
warehouse_name TEXT NOT NULL UNIQUE,
location TEXT NOT NULL,
manager_name TEXT NOT NULL
);

CREATE TABLE users (
    user_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          TEXT        NOT NULL,
    email         TEXT        NOT NULL UNIQUE,
    password_hash TEXT        NOT NULL,
    role          TEXT        NOT NULL DEFAULT 'staff'
                              CHECK (role IN ('admin', 'manager', 'staff')),
    warehouse_id  INTEGER,
    created_at    TIMESTAMP  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMP NOT NULL DEFAULT now(),

    FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(warehouse_id)
);

CREATE TABLE products (
product_id INTEGER PRIMARY KEY,
category_id INTEGER NOT NULL,
product_name TEXT NOT NULL,
description TEXT,
unit_price DECIMAL NOT NULL CHECK (unit_price > 0),
reorder_point INTEGER NOT NULL DEFAULT 10 CHECK (reorder_point >= 0),
FOREIGN KEY (category_id)
REFERENCES categories(category_id)
);

CREATE TABLE inventory (
inventory_id INTEGER PRIMARY KEY,
product_id INTEGER NOT NULL,
warehouse_id INTEGER NOT NULL,
quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),

    CONSTRAINT one_product_per_warehouse
        UNIQUE (product_id, warehouse_id),

    FOREIGN KEY (product_id)
        REFERENCES products(product_id),

    FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(warehouse_id)

);

CREATE TABLE purchase_orders (
purchase_id INTEGER PRIMARY KEY,
supplier_id INTEGER NOT NULL,
warehouse_id INTEGER NOT NULL,
purchase_date DATE NOT NULL,
status TEXT NOT NULL DEFAULT 'Pending'
CHECK (status IN ('Pending', 'Received', 'Cancelled')),

    FOREIGN KEY (supplier_id)
        REFERENCES suppliers(supplier_id),

    FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(warehouse_id)

);

CREATE TABLE purchase_details (
purchase_detail_id INTEGER PRIMARY KEY,
purchase_id INTEGER NOT NULL,
product_id INTEGER NOT NULL,
quantity INTEGER NOT NULL CHECK (quantity > 0),
unit_cost DECIMAL NOT NULL CHECK (unit_cost > 0),

    FOREIGN KEY (purchase_id)
        REFERENCES purchase_orders(purchase_id),

    FOREIGN KEY (product_id)
        REFERENCES products(product_id)

);

CREATE TABLE sales_orders (
sale_id INTEGER PRIMARY KEY,
warehouse_id INTEGER NOT NULL,
customer_name TEXT NOT NULL,
sale_date DATE NOT NULL,
status TEXT NOT NULL DEFAULT 'Pending'
CHECK (status IN ('Pending', 'Completed', 'Cancelled')),

    FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(warehouse_id)

);

CREATE TABLE sales_details (
sale_detail_id INTEGER PRIMARY KEY,
sale_id INTEGER NOT NULL,
product_id INTEGER NOT NULL,
quantity INTEGER NOT NULL CHECK (quantity > 0),
unit_price DECIMAL NOT NULL CHECK (unit_price > 0),

    FOREIGN KEY (sale_id)
        REFERENCES sales_orders(sale_id),

    FOREIGN KEY (product_id)
        REFERENCES products(product_id)

);