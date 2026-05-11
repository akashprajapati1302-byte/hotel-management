const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const Razorpay = require('razorpay');
const multer = require('multer');
const fs = require('fs');

const app = express();
const port = 3000;

// ==========================================
// RAZORPAY CONFIGURATION
// ==========================================
// REPLACE THESE WITH YOUR ACTUAL KEYS FROM https://dashboard.razorpay.com/
const RAZORPAY_KEY_ID = 'rzp_test_DUMMY_KEY_PLEASE_REPLACE';
const RAZORPAY_KEY_SECRET = 'DUMMY_SECRET_PLEASE_REPLACE';

const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET
});
// ==========================================

// Multer Configuration for Room Images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/rooms';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, 'room_' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve frontend files
app.use('/uploads', express.static('uploads'));

// Page Routes
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'signup.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
app.get('/forgot-password', (req, res) => res.sendFile(path.join(__dirname, 'forgot-password.html')));

const db = new Database('hotel.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    contact TEXT NOT NULL,
    age INTEGER,
    service TEXT NOT NULL,
    details TEXT,
    room_number INTEGER,
    check_in TEXT,
    check_out TEXT,
    total REAL NOT NULL,
    payment_method TEXT DEFAULT 'Cash',
    payment_status TEXT DEFAULT 'Pending',
    status TEXT DEFAULT 'Confirmed', -- Confirmed, Cancelled, Checked-out
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    id_proof TEXT,
    is_frequent INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    category TEXT,
    date TEXT DEFAULT (DATE('now')),
    description TEXT
  )
`);

// Insert default Admin if not exists
const adminExists = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@hotelmetro.com');
if (!adminExists) {
    db.prepare('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)').run(
        'admin', 'admin@hotelmetro.com', 'admin123', 'admin'
    );
    console.log('Default Admin user created: admin@hotelmetro.com / admin123');
}

// Add missing columns if they don't exist
try { db.exec(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'customer'`); } catch (e) {}
try { db.exec(`ALTER TABLE bookings ADD COLUMN status TEXT DEFAULT 'Confirmed'`); } catch (e) {}

const columns = db.prepare("PRAGMA table_info(bookings)").all();
if (!columns.some(c => c.name === 'payment_method')) db.exec(`ALTER TABLE bookings ADD COLUMN payment_method TEXT DEFAULT 'Cash'`);
if (!columns.some(c => c.name === 'payment_status')) db.exec(`ALTER TABLE bookings ADD COLUMN payment_status TEXT DEFAULT 'Pending'`);
if (!columns.some(c => c.name === 'check_in')) db.exec(`ALTER TABLE bookings ADD COLUMN check_in TEXT`);
if (!columns.some(c => c.name === 'check_out')) db.exec(`ALTER TABLE bookings ADD COLUMN check_out TEXT`);
if (!columns.some(c => c.name === 'room_number')) db.exec(`ALTER TABLE bookings ADD COLUMN room_number INTEGER`);

db.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    room_number INTEGER PRIMARY KEY,
    status TEXT DEFAULT 'available',
    type TEXT DEFAULT 'Standard',
    price REAL DEFAULT 0,
    image_url TEXT
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    text TEXT NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    role TEXT DEFAULT 'Cleaner', -- Manager, Cleaner, Receptionist
    salary REAL DEFAULT 0
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS staff_calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER,
    customer_name TEXT,
    service TEXT,
    message TEXT,
    reply TEXT,
    status TEXT DEFAULT 'pending', -- pending, completed
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT, -- Food, Laundry, Spa, etc.
    price REAL NOT NULL,
    image_url TEXT
  )
`);

try { db.exec(`ALTER TABLE services ADD COLUMN image_url TEXT`); } catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS service_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id INTEGER,
    service_id INTEGER,
    quantity INTEGER DEFAULT 1,
    total_price REAL,
    status TEXT DEFAULT 'Pending',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(booking_id) REFERENCES bookings(id),
    FOREIGN KEY(service_id) REFERENCES services(id)
  )
`);


// Initialize 22 rooms if empty
const roomsCount = db.prepare('SELECT COUNT(*) as count FROM rooms').get();
if (roomsCount.count === 0) {
    const insertRoom = db.prepare('INSERT INTO rooms (room_number, type, price) VALUES (?, ?, ?)');
    for (let i = 1; i <= 22; i++) {
        let type = 'Standard';
        let price = 1500;
        if (i >= 11 && i <= 18) { type = 'Deluxe'; price = 2500; }
        if (i >= 19 && i <= 22) { type = 'Grand Suite'; price = 5000; }
        insertRoom.run(i, type, price);
    }
}

// Initialize staff if empty
const staffCount = db.prepare('SELECT COUNT(*) as count FROM staff').get();
if (staffCount.count === 0) {
    const insertStaff = db.prepare('INSERT INTO staff (name, mobile) VALUES (?, ?)');
    const defaultStaff = [
        ['Rahul Sharma', '9876543210'],
        ['Amit Patel', '9876543211'],
        ['Priya Singh', '9876543212'],
        ['Vikram Rathore', '9876543213']
    ];
    for (const s of defaultStaff) {
        insertStaff.run(s[0], s[1]);
    }
}

// API Endpoints
// 1. Check Availability
app.post('/api/check-availability', (req, res) => {
    const { room_number, check_in, check_out } = req.body;
    
    if (!room_number || !check_in || !check_out) {
        return res.status(400).json({ error: 'Missing parameters' });
    }

    try {
        // Find bookings that overlap with requested dates
        const conflict = db.prepare(`
            SELECT COUNT(*) as count FROM bookings 
            WHERE room_number = ? 
            AND service = 'Room'
            AND (
                (check_in < ? AND check_out > ?) OR
                (check_in >= ? AND check_in < ?) OR
                (check_out > ? AND check_out <= ?)
            )
        `).get(room_number, check_out, check_in, check_in, check_out, check_in, check_out);

        res.json({ available: conflict.count === 0 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Availability check failed' });
    }
});

// 2. Create a new booking
app.post('/api/bookings', (req, res) => {
    let { customer_name, contact, age, service, details, total, room_number, check_in, check_out, payment_method, payment_status, status, room_type } = req.body;
    
    if (!customer_name || !contact || !service || total === undefined) {
        return res.status(400).json({ error: 'Missing required booking fields' });
    }

    try {
        // Auto room assign logic
        if (service === 'Room' && !room_number && room_type) {
            const availableRooms = db.prepare(`
                SELECT room_number FROM rooms 
                WHERE type = ? AND status = 'available'
                AND room_number NOT IN (
                    SELECT room_number FROM bookings 
                    WHERE room_number IS NOT NULL 
                    AND status != 'Cancelled'
                    AND (
                        (check_in < ? AND check_out > ?) OR
                        (check_in >= ? AND check_in < ?) OR
                        (check_out > ? AND check_out <= ?)
                    )
                )
                LIMIT 1
            `).get(room_type, check_out, check_in, check_in, check_out, check_in, check_out);

            if (availableRooms) {
                room_number = availableRooms.room_number;
            } else {
                return res.status(409).json({ error: 'No available rooms of this type for selected dates' });
            }
        }

        // If it's a room booking, double check availability one last time
        if (service === 'Room' && room_number) {
            const conflict = db.prepare(`
                SELECT COUNT(*) as count FROM bookings 
                WHERE room_number = ? 
                AND service = 'Room'
                AND status != 'Cancelled'
                AND (
                    (check_in < ? AND check_out > ?) OR
                    (check_in >= ? AND check_in < ?) OR
                    (check_out > ? AND check_out <= ?)
                )
            `).get(room_number, check_out, check_in, check_in, check_out, check_in, check_out);

            if (conflict.count > 0) {
                return res.status(409).json({ error: 'Room already booked for these dates' });
            }
        }

        const stmt = db.prepare(`
            INSERT INTO bookings (customer_name, contact, age, service, details, room_number, check_in, check_out, total, payment_method, payment_status, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const pMethod = payment_method || 'Cash';
        const pStatus = payment_status || 'Pending';
        const bStatus = status || 'Confirmed';
        const info = stmt.run(customer_name, contact, age, service, details, room_number || null, check_in || null, check_out || null, total, pMethod, pStatus, bStatus);
        
        // Update/Create Guest Record
        try {
            const guestExists = db.prepare('SELECT id FROM guests WHERE phone = ?').get(contact);
            if (guestExists) {
                db.prepare('UPDATE guests SET name = ?, is_frequent = 1 WHERE id = ?').run(customer_name, guestExists.id);
            } else {
                db.prepare('INSERT INTO guests (name, phone) VALUES (?, ?)').run(customer_name, contact);
            }
        } catch (guestErr) {
            console.error('Guest Update Error:', guestErr);
        }

        res.status(201).json({ 
            message: 'Booking saved successfully', 
            bookingId: info.lastInsertRowid,
            room_number: room_number
        });
    } catch (err) {
        console.error('Database Error:', err);
        res.status(500).json({ error: 'Failed to save booking to database' });
    }
});

// Get active booking for a customer
app.get('/api/active-booking/:contact', (req, res) => {
    try {
        const booking = db.prepare('SELECT id FROM bookings WHERE contact = ? AND status = "Confirmed" ORDER BY timestamp DESC LIMIT 1').get(req.params.contact);
        if (booking) res.json(booking);
        else res.status(404).json({ error: 'No active booking found' });
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/api/bookings/:id/status', (req, res) => {
    const { status } = req.body;
    try {
        const stmt = db.prepare('UPDATE bookings SET status = ? WHERE id = ?');
        stmt.run(status, req.params.id);
        res.json({ message: 'Booking status updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update booking status' });
    }
});

// 3. Get Room Statuses
app.get('/api/rooms', (req, res) => {
    try {
        const rooms = db.prepare('SELECT * FROM rooms ORDER BY room_number ASC').all();
        res.json(rooms);
    } catch (err) {
        console.error('Database Error:', err);
        res.status(500).json({ error: 'Failed to retrieve rooms' });
    }
});

app.post('/api/rooms', upload.single('image'), (req, res) => {
    const { room_number, type, price, status } = req.body;
    const imageUrl = req.file ? `/uploads/rooms/${req.file.filename}` : null;
    
    try {
        const stmt = db.prepare('INSERT INTO rooms (room_number, type, price, status, image_url) VALUES (?, ?, ?, ?, ?)');
        stmt.run(room_number, type || 'Standard', price || 0, status || 'available', imageUrl);
        res.status(201).json({ message: 'Room added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add room' });
    }
});

app.put('/api/rooms/:id', upload.single('image'), (req, res) => {
    const { type, price, status } = req.body;
    let imageUrl = req.body.image_url;
    if (req.file) imageUrl = `/uploads/rooms/${req.file.filename}`;

    try {
        const stmt = db.prepare('UPDATE rooms SET type = ?, price = ?, status = ?, image_url = ? WHERE room_number = ?');
        stmt.run(type, price, status, imageUrl, req.params.id);
        res.json({ message: 'Room updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update room' });
    }
});

app.delete('/api/rooms/:id', (req, res) => {
    try {
        const stmt = db.prepare('DELETE FROM rooms WHERE room_number = ?');
        stmt.run(req.params.id);
        res.json({ message: 'Room deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete room' });
    }
});

app.put('/api/rooms/:id/status', (req, res) => {
    const { status } = req.body;
    try {
        const stmt = db.prepare('UPDATE rooms SET status = ? WHERE room_number = ?');
        stmt.run(status, req.params.id);
        res.json({ message: 'Room status updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update room status' });
    }
});

// Razorpay Create Order Endpoint
app.post('/api/create-razorpay-order', async (req, res) => {
    try {
        const { amount } = req.body;
        // Amount must be in paise (multiply by 100)
        const options = {
            amount: Math.round(amount * 100),
            currency: 'INR',
            receipt: 'receipt_' + Date.now()
        };

        // Simulate Razorpay if using dummy keys to prevent crash during demonstration
        if (razorpay.key_id === 'rzp_test_DUMMY_KEY_PLEASE_REPLACE' || !razorpay.key_id) {
            console.log('Simulating Razorpay order creation (Dummy Keys)');
            return res.json({
                order_id: 'order_dummy_' + Date.now(),
                currency: options.currency,
                amount: options.amount,
                simulated: true
            });
        }

        const order = await razorpay.orders.create(options);
        res.json({
            order_id: order.id,
            currency: order.currency,
            amount: order.amount
        });
    } catch (error) {
        console.error('Razorpay Error:', error);
        res.status(500).json({ error: 'Failed to create Razorpay order' });
    }
});

// Protect bindings history
app.get('/api/bookings', (req, res) => {
    // Basic authorization check - expect role in custom header for now
    const userRole = req.headers['x-user-role'];
    if (userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied: Admins only' });
    }
    
    try {
        const bookings = db.prepare('SELECT * FROM bookings ORDER BY timestamp DESC').all();
        res.json(bookings);
    } catch (err) {
        console.error('Database Error:', err);
        res.status(500).json({ error: 'Failed to retrieve bookings' });
    }
});

app.delete('/api/bookings/:id', (req, res) => {
    try {
        const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
        stmt.run(req.params.id);
        res.json({ message: 'Booking deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete booking' });
    }
});

// Reviews Endpoints
app.post('/api/reviews', (req, res) => {
    const { name, rating, text } = req.body;
    if (!name || !rating || !text) {
        return res.status(400).json({ error: 'Missing required review fields' });
    }
    try {
        const stmt = db.prepare('INSERT INTO reviews (name, rating, text) VALUES (?, ?, ?)');
        stmt.run(name, rating, text);
        res.status(201).json({ message: 'Review added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save review' });
    }
});

app.get('/api/reviews', (req, res) => {
    try {
        const reviews = db.prepare('SELECT * FROM reviews ORDER BY date DESC').all();
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve reviews' });
    }
});

// Guests Endpoints
app.get('/api/guests', (req, res) => {
    try {
        const guests = db.prepare('SELECT * FROM guests ORDER BY created_at DESC').all();
        res.json(guests);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve guests' });
    }
});

app.post('/api/guests', (req, res) => {
    const { name, phone, id_proof, is_frequent } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO guests (name, phone, id_proof, is_frequent) VALUES (?, ?, ?, ?)');
        stmt.run(name, phone, id_proof, is_frequent || 0);
        res.status(201).json({ message: 'Guest added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add guest' });
    }
});

// Staff Endpoints
app.post('/api/staff', (req, res) => {
    const { name, mobile, role, salary } = req.body;
    if (!name || !mobile) {
        return res.status(400).json({ error: 'Missing required staff fields' });
    }
    try {
        const stmt = db.prepare('INSERT INTO staff (name, mobile, role, salary) VALUES (?, ?, ?, ?)');
        stmt.run(name, mobile, role || 'Cleaner', salary || 0);
        res.status(201).json({ message: 'Staff added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save staff' });
    }
});

app.get('/api/staff', (req, res) => {
    try {
        const staff = db.prepare('SELECT * FROM staff ORDER BY id DESC').all();
        res.json(staff);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve staff' });
    }
});

app.delete('/api/staff/:id', (req, res) => {
    try {
        const stmt = db.prepare('DELETE FROM staff WHERE id = ?');
        stmt.run(req.params.id);
        res.json({ message: 'Staff deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete staff' });
    }
});

// Staff Calls Endpoints
app.post('/api/staff-calls', (req, res) => {
    const { staff_id, customer_name, service, message } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO staff_calls (staff_id, customer_name, service, message) VALUES (?, ?, ?, ?)');
        const info = stmt.run(staff_id || null, customer_name || 'Guest', service, message);
        res.status(201).json({ id: info.lastInsertRowid });
    } catch(err) {
        console.error(err);
        res.status(500).json({error: 'Failed to create call'});
    }
});

app.get('/api/staff-calls', (req, res) => {
    try {
        const calls = db.prepare(`
            SELECT sc.*, s.name as staff_name 
            FROM staff_calls sc 
            LEFT JOIN staff s ON sc.staff_id = s.id 
            ORDER BY sc.timestamp DESC
        `).all();
        res.json(calls);
    } catch(err) {
        console.error(err);
        res.status(500).json({error: 'Failed to retrieve calls'});
    }
});

app.get('/api/staff-calls/:id', (req, res) => {
    try {
        const call = db.prepare('SELECT * FROM staff_calls WHERE id = ?').get(req.params.id);
        res.json(call);
    } catch(err) {
        res.status(500).json({error: 'Failed to retrieve call'});
    }
});

app.post('/api/staff-calls/:id/reply', (req, res) => {
    const { reply } = req.body;
    try {
        const stmt = db.prepare('UPDATE staff_calls SET reply = ?, status = "replied" WHERE id = ?');
        stmt.run(reply, req.params.id);
        res.json({success: true});
    } catch(err) {
        res.status(500).json({error: 'Failed to update reply'});
    }
});

app.post('/api/staff-calls/:id/complete', (req, res) => {
    try {
        db.prepare('UPDATE staff_calls SET status = "completed" WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to complete call' });
    }
});

app.delete('/api/staff-calls/:id', (req, res) => {
    try {
        const stmt = db.prepare('DELETE FROM staff_calls WHERE id = ?');
        stmt.run(req.params.id);
        res.json({ message: 'Call deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete call' });
    }
});

app.delete('/api/staff-calls', (req, res) => {
    try {
        db.prepare('DELETE FROM staff_calls WHERE status = "replied" OR status = "completed"').run();
        res.json({ message: 'Cleared completed calls' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to clear calls' });
    }
});

// Services Endpoints
app.get('/api/services', (req, res) => {
    try {
        const services = db.prepare('SELECT * FROM services ORDER BY category ASC').all();
        res.json(services);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve services' });
    }
});

app.post('/api/services', upload.single('image'), (req, res) => {
    const { name, category, price } = req.body;
    const imageUrl = req.file ? `/uploads/rooms/${req.file.filename}` : null;
    try {
        const stmt = db.prepare('INSERT INTO services (name, category, price, image_url) VALUES (?, ?, ?, ?)');
        stmt.run(name, category, price, imageUrl);
        res.status(201).json({ message: 'Service added successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add service' });
    }
});

// Service Orders Endpoints
app.post('/api/service-orders', (req, res) => {
    const { booking_id, service_id, quantity } = req.body;
    try {
        const service = db.prepare('SELECT price FROM services WHERE id = ?').get(service_id);
        const total_price = service.price * (quantity || 1);
        const stmt = db.prepare('INSERT INTO service_orders (booking_id, service_id, quantity, total_price) VALUES (?, ?, ?, ?)');
        stmt.run(booking_id, service_id, quantity || 1, total_price);
        
        // Update booking total
        db.prepare('UPDATE bookings SET total = total + ? WHERE id = ?').run(total_price, booking_id);
        
        res.status(201).json({ message: 'Service ordered successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to order service' });
    }
});

app.get('/api/service-orders/:bookingId', (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT so.*, s.name as service_name 
            FROM service_orders so 
            JOIN services s ON so.service_id = s.id 
            WHERE so.booking_id = ?
        `).all(req.params.bookingId);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve service orders' });
    }
});

// 3. Auth Endpoints
app.post('/api/signup', (req, res) => {
    const { username, email, password, role } = req.body;
    
    // Simple validation
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Default role to customer if not specified or invalid
    const validRoles = ['admin', 'staff', 'customer'];
    const userRole = validRoles.includes(role) ? role : 'customer';

    try {
        const stmt = db.prepare('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)');
        stmt.run(username, email, password, userRole);
        res.status(201).json({ message: 'User created successfully', role: userRole });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }
        console.error('Signup Error:', err);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

app.post('/api/login', (req, res) => {
    const { identifier, password } = req.body;
    try {
        const user = db.prepare('SELECT * FROM users WHERE (username = ? OR email = ?) AND password = ?').get(identifier, identifier, password);
        if (user) {
            res.json({ 
                message: 'Login successful', 
                user: { 
                    id: user.id, 
                    username: user.username, 
                    email: user.email,
                    role: user.role 
                } 
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/reset-password', (req, res) => {
    const { username, email, newPassword } = req.body;
    try {
        const info = db.prepare('UPDATE users SET password = ? WHERE username = ? AND email = ?').run(newPassword, username, email);
        if (info.changes > 0) {
            res.json({ message: 'Password reset successfully' });
        } else {
            res.status(404).json({ error: 'User not found or credentials mismatch' });
        }
    } catch (err) {
        console.error('Reset Password Error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Expenses API
app.get('/api/expenses', (req, res) => {
    try {
        const expenses = db.prepare('SELECT * FROM expenses ORDER BY date DESC').all();
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/expenses', (req, res) => {
    const { title, amount, category, date, description } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO expenses (title, amount, category, date, description) VALUES (?, ?, ?, ?, ?)');
        const result = stmt.run(title, amount, category, date || new Date().toISOString().split('T')[0], description);
        res.json({ id: result.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/expenses/:id', (req, res) => {
    try {
        db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Hotel Metro Malpur server running at http://localhost:${port}`);
});
