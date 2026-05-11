# Hotel Metro Malpur - Premium Management System

Welcome to the **Hotel Metro Malpur** project! This is a feature-rich, full-stack web application designed for a premium hotel booking and management experience. It provides a stunning, interactive frontend alongside a secure and robust Node.js backend.

## 🌟 Key Features

### 1. Accommodations & Services
- **Room Booking:** Choose from Standard, Deluxe, and Grand Suite rooms. Filter by AC/Non-AC and add food packages (Lunch/Dinner). Includes VIP Airport Transfer and Spa Pass add-ons.
- **Banquet Hall Booking:** Rent banquet halls for Weddings, Birthdays, Corporate Events, and more. Features dynamic guest counting, catering, and cake options.
- **Dining / Food:** Reserve table and order special Thalis (Gujarati, South Indian, Punjabi, Chinese, Italian). Includes refreshment add-ons.

### 2. Interactive User Experience
- **Live Total Calculator:** A real-time, floating widget that calculates the reservation total as the user selects add-ons and services.
- **Favorites System:** Users can hit the "❤️ Save" button on any room (static categories or individual rooms like R-12) to add it to their personal Favorites page.
- **Virtual Concierge:** An automated concierge widget that greets users.
- **Voice Greeting:** A built-in text-to-speech voice greeting when entering the website.

### 3. Payment Gateway Integration
- **Razorpay Integration:** Seamlessly integrated with Razorpay for secure online payments. Supports simulated payments for demonstration purposes (using dummy keys) and physical "Pay at Hotel" cash options.

### 4. Authentication & Security
- **User Accounts:** Fully functional user signup, login, and forgot-password flows.
- **Role-based Access:** Differentiates between standard `user` and `admin` roles. Admins have access to the concierge admin panel.
- **Local Storage:** Safely preserves user sessions and favorite rooms locally.

## 🛠️ Technology Stack

- **Frontend:** HTML5, Vanilla CSS3 (Custom Design System), Vanilla JavaScript.
- **Backend:** Node.js, Express.js.
- **Database:** SQLite (`better-sqlite3` for synchronous, blazing-fast queries).
- **External Libraries:** `SweetAlert2` (for beautiful alerts), `Razorpay SDK`.

## 📂 Project Structure

```text
├── index.html           # Main landing and booking page
├── login.html           # User login portal
├── signup.html          # User registration portal
├── admin.html           # Admin dashboard
├── forgot-password.html # Password recovery page
├── style.css            # Global stylesheet and animations
├── script.js            # Frontend logic (Booking, Favorites, UI updates)
├── server.js            # Node.js Express Server and API endpoints
├── hotel.db             # SQLite database file
├── package.json         # Node.js dependencies
└── README.md            # Project documentation (You are here)
```

## 🚀 Getting Started

Follow these instructions to run the project on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your computer.
- npm (comes with Node.js).

### Installation & Setup

1. **Open your terminal** and navigate to the project folder:
   ```bash
   cd "path/to/hotel management"
   ```

2. **Install the dependencies:**
   ```bash
   npm install
   ```

3. **Configure Razorpay (Optional):**
   - Open `server.js`.
   - Replace the dummy Razorpay keys with your actual keys if you wish to process real payments.
   ```javascript
   const RAZORPAY_KEY_ID = 'your_real_key_here';
   const RAZORPAY_KEY_SECRET = 'your_real_secret_here';
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

5. **View the website:**
   - Open your browser and go to `http://localhost:3000`.

## 📜 Database Information
The system automatically creates and seeds a local SQLite database (`hotel.db`). 
- **users table:** Stores credentials and roles.
- **bookings table:** Stores all customer booking records, totals, and payment status.
- **rooms table:** Tracks availability status for 22 individual rooms (Standard, Deluxe, Grand Suite).

## 👨‍💻 Developer Notes
- **CSS Architecture:** Uses CSS variables for theming, enabling quick color adjustments and dark-mode compatibility.
- **API Endpoints:** The backend provides simple REST APIs (`/api/signup`, `/api/login`, `/api/bookings`, `/api/rooms`, etc.) to handle frontend requests.
