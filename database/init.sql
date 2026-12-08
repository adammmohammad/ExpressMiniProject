CREATE TABLE categories (
    category_id   INTEGER PRIMARY KEY,
    category_name TEXT NOT NULL UNIQUE,
    description   TEXT
);

CREATE TABLE suppliers (
    supplier_id   INTEGER PRIMARY KEY,
    supplier_name TEXT NOT NULL,
    phone         TEXT NOT NULL,
    email         TEXT UNIQUE,
    address       TEXT
);

CREATE TABLE warehouses (
    warehouse_id   INTEGER PRIMARY KEY,
    warehouse_name TEXT NOT NULL UNIQUE,
    location       TEXT NOT NULL,
    manager_name   TEXT NOT NULL
);

CREATE TABLE users (
    user_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          TEXT      NOT NULL,
    email         TEXT      NOT NULL UNIQUE,
    password_hash TEXT      NOT NULL,
    role          TEXT      NOT NULL DEFAULT 'staff'
                            CHECK (role IN ('admin', 'manager', 'staff')),
    warehouse_id  INTEGER,
    created_at    TIMESTAMP NOT NULL DEFAULT now(),
    updated_at    TIMESTAMP NOT NULL DEFAULT now(),

    FOREIGN KEY (warehouse_id)
        REFERENCES warehouses(warehouse_id)
);
CREATE TABLE revoked_tokens (
  jti UUID PRIMARY KEY,
  expires_at TIMESTAMP NOT NULL
);

CREATE TABLE products (
    product_id    INTEGER PRIMARY KEY,
    category_id   INTEGER NOT NULL,
    product_name  TEXT NOT NULL,
    description   TEXT,
    unit_price    DECIMAL NOT NULL CHECK (unit_price > 0),
    reorder_point INTEGER NOT NULL DEFAULT 10 CHECK (reorder_point >= 0),
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE inventory (
    inventory_id INTEGER PRIMARY KEY,
    product_id   INTEGER NOT NULL,
    warehouse_id INTEGER NOT NULL,
    quantity     INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),

    CONSTRAINT one_product_per_warehouse UNIQUE (product_id, warehouse_id),

    FOREIGN KEY (product_id)   REFERENCES products(product_id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);

CREATE TABLE purchase_orders (
    purchase_id   INTEGER PRIMARY KEY,
    supplier_id   INTEGER NOT NULL,
    warehouse_id  INTEGER NOT NULL,
    purchase_date DATE NOT NULL,
    status        TEXT NOT NULL DEFAULT 'Pending'
                  CHECK (status IN ('Pending', 'Received', 'Cancelled')),

    FOREIGN KEY (supplier_id)  REFERENCES suppliers(supplier_id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);

CREATE TABLE purchase_details (
    purchase_detail_id INTEGER PRIMARY KEY,
    purchase_id        INTEGER NOT NULL,
    product_id         INTEGER NOT NULL,
    quantity           INTEGER NOT NULL CHECK (quantity > 0),
    unit_cost          DECIMAL NOT NULL CHECK (unit_cost > 0),

    FOREIGN KEY (purchase_id) REFERENCES purchase_orders(purchase_id),
    FOREIGN KEY (product_id)  REFERENCES products(product_id)
);

CREATE TABLE sales_orders (
    sale_id       INTEGER PRIMARY KEY,
    warehouse_id  INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    sale_date     DATE NOT NULL,
    status        TEXT NOT NULL DEFAULT 'Pending'
                  CHECK (status IN ('Pending', 'Completed', 'Cancelled')),

    FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);

CREATE TABLE sales_details (
    sale_detail_id INTEGER PRIMARY KEY,
    sale_id        INTEGER NOT NULL,
    product_id     INTEGER NOT NULL,
    quantity       INTEGER NOT NULL CHECK (quantity > 0),
    unit_price     DECIMAL NOT NULL CHECK (unit_price > 0),

    FOREIGN KEY (sale_id)    REFERENCES sales_orders(sale_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO categories (category_id, category_name, description) VALUES
(1, 'Electronics',     'Electronic devices and accessories'),
(2, 'Furniture',       'Office and home furniture'),
(3, 'Office Supplies', 'Stationery and consumables'),
(4, 'Cleaning',        'Cleaning products and supplies'),
(5, 'Food & Beverage', 'Drinks and snacks');


INSERT INTO suppliers (supplier_id, supplier_name, phone, email, address) VALUES
(1, 'TechSource Ltd',      '111-2001', 'sales@techsource.com',  '12 Tech Park, City A'),
(2, 'Comfort Furniture',   '111-2002', 'info@comfortfurn.com',  '45 Wood St, City B'),
(3, 'OfficePro Supplies',  '111-2003', 'orders@officepro.com',  '8 Paper Ave, City A'),
(4, 'CleanIt All',         '111-2004', NULL,                    '77 Soap Rd, City C'),
(5, 'FreshFoods Inc',      '111-2005', 'hello@freshfoods.com',  '3 Market Ln, City D'),
(6, 'GlobalParts Inc',     '111-2006', 'contact@globalparts.com','99 Industrial Blvd, City B');


INSERT INTO warehouses (warehouse_id, warehouse_name, location, manager_name) VALUES
(1, 'Main Warehouse', 'Zone A, City A', 'Alice Johnson'),
(2, 'North Depot',    'Zone B, City B', 'Bob Smith'),
(3, 'South Hub',      'Zone C, City C', 'Carol White'),
(4, 'East Storage',   'Zone D, City D', 'David Brown');


INSERT INTO products (product_id, category_id, product_name, description, unit_price, reorder_point) VALUES
(1,  1, 'Laptop Pro 15"',      'High-performance laptop',        1200.00, 5),
(2,  1, 'Wireless Mouse',      'Ergonomic wireless mouse',         25.00, 20),
(3,  1, 'USB-C Hub',           'Multi-port USB-C hub',             45.00, 15),
(4,  2, 'Office Desk',         'Adjustable office desk',          350.00, 5),
(5,  2, 'Ergonomic Chair',     'Lumbar-support office chair',      280.00, 8),
(6,  2, 'Bookshelf',           '5-tier wooden bookshelf',         120.00, 10),
(7,  3, 'A4 Paper Ream',       '500 sheets per ream',               8.00, 50),
(8,  3, 'Ballpoint Pens (Box)','Box of 50 blue pens',              12.00, 30),
(9,  3, 'Stapler',             NULL,                               15.00, 20),
(10, 4, 'Floor Cleaner 5L',    'Multi-surface floor cleaner',      18.00, 25),
(11, 4, 'Disinfectant Spray',  'Antibacterial spray 750ml',        10.00, 40),
(12, 5, 'Coffee Beans 1kg',    'Arabica medium roast',             22.00, 30),
(13, 5, 'Green Tea Box',       'Box of 50 tea bags',                6.00, 60),
(14, 1, 'Monitor 27" 4K',      'Ultra-HD monitor',                450.00, 10),
(15, 2, 'Standing Desk',       'Electric standing desk',          600.00, 5),
(16, 1, 'Keyboard Mechanical', NULL,                               80.00, 15),
(17, 3, 'Whiteboard Large',    '120x90cm magnetic whiteboard',     95.00, 5),
(18, 4, 'Paper Towels Pack',   'Pack of 6 rolls',                   7.00, 100);


INSERT INTO inventory (inventory_id, product_id, warehouse_id, quantity) VALUES

(1,  1,  1, 3),    
(2,  2,  1, 15),   
(3,  4,  1, 8),    
(4,  5,  1, 6),    
(5,  7,  1, 120),  
(6,  10, 1, 18),   
(7,  12, 1, 35),   
(8,  14, 1, 4),    

(9,  1,  2, 7),    
(10, 2,  2, 25),   
(11, 3,  2, 40),
(12, 14, 2, 12),   
(13, 15, 2, 2),    

(14, 7,  3, 80),
(15, 8,  3, 20),
(16, 6,  3, 5),
(17, 11, 3, 50),
(18, 5,  3, 12),

(19, 12, 4, 40),   
(20, 13, 4, 25),
(21, 10, 4, 30),
(22, 18, 4, 0);


INSERT INTO purchase_orders (purchase_id, supplier_id, warehouse_id, purchase_date, status) VALUES
(1, 1, 1, '2024-01-10', 'Received'),   
(2, 1, 2, '2024-01-15', 'Received'),   
(3, 2, 1, '2024-02-01', 'Received'),   
(4, 3, 3, '2024-02-10', 'Pending'),     
(5, 4, 1, '2024-02-15', 'Pending'),    
(6, 5, 4, '2024-03-01', 'Received'),  
(7, 6, 2, '2024-03-05', 'Cancelled'),
(8, 2, 3, '2024-03-10', 'Pending');


INSERT INTO purchase_details (purchase_detail_id, purchase_id, product_id, quantity, unit_cost) VALUES
(1,  1, 1,  3,  900.00),
(2,  1, 14, 5,  350.00),
(3,  2, 2,  50, 18.00),
(4,  2, 3,  30, 32.00),
(5,  3, 4,  10, 250.00),
(6,  3, 5,  15, 200.00),
(7,  4, 7,  100, 5.00),
(8,  4, 8,  40, 8.00),
(9,  5, 10, 20, 12.00),
(10, 5, 11, 30, 7.00),
(11, 6, 12, 25, 15.00),
(12, 6, 13, 40, 4.00),
(13, 7, 1,  2,  920.00),
(14, 8, 6,  8,  85.00),
(15, 8, 15, 3,  420.00);


INSERT INTO sales_orders (sale_id, warehouse_id, customer_name, sale_date, status) VALUES
(1, 1, 'Acme Corp',        '2024-01-20', 'Completed'),
(2, 2, 'Beta LLC',         '2024-02-05', 'Completed'),
(3, 1, 'Gamma Inc',        '2024-02-10', 'Pending'),
(4, 3, 'Delta Co',         '2024-02-20', 'Completed'),
(5, 1, 'Epsilon Ltd',      '2024-03-01', 'Cancelled'),
(6, 4, 'Zeta Corp',        '2024-03-10', 'Completed'),
(7, 1, 'Acme Corp',        '2024-03-15', 'Completed'),
(8, 2, 'Theta Solutions',  '2024-03-20', 'Pending');


INSERT INTO sales_details (sale_detail_id, sale_id, product_id, quantity, unit_price) VALUES
(1,  1, 1,  2,  1200.00),
(2,  1, 2,  10, 25.00),
(3,  2, 14, 3,  450.00),
(4,  2, 3,  5,  45.00),
(5,  3, 4,  2,  350.00),
(6,  3, 5,  4,  280.00),
(7,  4, 7,  20, 8.00),
(8,  4, 8,  15, 12.00),
(9,  5, 10, 5,  18.00),
(10, 6, 12, 10, 22.00),
(11, 6, 13, 20, 6.00),
(12, 7, 1,  1,  1150.00),
(13, 7, 14, 2,  460.00),
(14, 7, 16, 5,  80.00),
(15, 8, 17, 2,  95.00);


INSERT INTO users (name, email, password_hash, role, warehouse_id) VALUES
('Admin User',     'admin@warehouse.test',  '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'admin',   NULL),
('Alice Johnson',  'alice@warehouse.test',  '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'manager', 1),
('Bob Smith',      'bob@warehouse.test',    '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'manager', 2),
('Sam Staff',      'sam@warehouse.test',    '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'staff',   1),
('Sara Staff',     'sara@warehouse.test',   '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'staff',   2),
('Sultan Staff',   'sultan@warehouse.test', '$argon2id$v=19$m=65536,t=3,p=4$48HQ3dRqS68SBOzzroZ40g$eVxQXLn5DPBTB19YRnkEqqv404dAi+enNi7wIA/Fj1c', 'staff',   3);