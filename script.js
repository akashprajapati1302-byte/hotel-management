// Welcome Overlay & Audio Logic
document.addEventListener('DOMContentLoaded', () => {
    const welcomeOverlay = document.getElementById('welcome-overlay');
    const enterBtn = document.getElementById('enter-hotel-btn');
    const welcomeAudio = document.getElementById('welcome-audio');

    if (welcomeOverlay && enterBtn) {
        enterBtn.addEventListener('click', () => {
            // Voice Greeting only (Clear sound)
            const welcomeMsg = new SpeechSynthesisUtterance("Welcome Hotel Metro");
            window.speechSynthesis.speak(welcomeMsg);

            welcomeOverlay.style.opacity = '0';
            setTimeout(() => {
                welcomeOverlay.style.visibility = 'hidden';
            }, 1000);
        });
    }
});

let customer = {
    name: "",
    contact: "",
    age: ""
};

let currentService = "";
let selectedRoomNumber = null;
let selectedRoomTypeVal = null;
let pendingService = null;
let pendingTypeValue = null;


// Function to save booking to backend
async function saveBooking(service, details, total, method, status) {
    const bookingData = {
        customer_name: customer.name,
        contact: customer.contact,
        age: parseInt(customer.age),
        service: service,
        details: details,
        total: total,
        payment_method: method,
        payment_status: status
    };
    
    if (service === 'Room') {
        if (selectedRoomNumber) bookingData.room_number = selectedRoomNumber;
        bookingData.check_in = document.getElementById('room-checkin').value;
        bookingData.check_out = document.getElementById('room-checkout').value;
    }

    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        });
        const result = await response.json();
        if (response.status === 409) {
            Swal.fire('Booking Failed', result.error, 'error');
            return false;
        }
        console.log('Server response:', result);
        return true;
    } catch (error) {
        console.error('Failed to save booking:', error);
        return false;
    }
}

const sections = {
    customer: document.getElementById('customer-section'),
    services: document.getElementById('services-section'),
    selectRoom: document.getElementById('select-room-section'),
    room: document.getElementById('room-section'),
    banquet: document.getElementById('banquet-section'),
    food: document.getElementById('food-section'),
    payment: document.getElementById('payment-modal'),
    bill: document.getElementById('bill-modal')
};

let pendingBooking = null;
let pendingReceiptHTML = "";

function scrollToBooking() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const anchor = document.getElementById('booking-anchor');
    anchor.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
        sections.customer.classList.remove('hidden');
        showSection(sections.customer);
        
        // Auto fill username from login
        const userData = JSON.parse(user);
        document.getElementById('c-name').value = userData.username;
    }, 600);
}

function startBooking(service, typeValue = null) {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    scrollToBooking();
    if (service === 'room') {
        // Pre-select room type if provided
        if (typeValue) {
            const radio = document.querySelector(`input[name="roomType"][value="${typeValue}"]`);
            if (radio) radio.checked = true;
        }
    } else if (service === 'lunch' || service === 'dinner' || service === 'breakfast' || service === 'banquet') {
        pendingService = service;
        pendingTypeValue = typeValue;
    }
}

function closeBooking() {
    Object.values(sections).forEach(sec => sec.classList.add('hidden'));
    document.getElementById('realtime-calculator').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('customer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    customer.name = document.getElementById('c-name').value;
    customer.contact = document.getElementById('c-contact').value;
    customer.age = document.getElementById('c-age').value;
    
    sections.customer.classList.add('hidden');
    // For the redesign, we hide sections we don't need
    const about = document.getElementById('about');
    const rooms = document.getElementById('rooms');
    const specials = document.getElementById('specials');
    // Hide landing content when booking starts for focus
    const diningSection = document.getElementById('dining');
    [about, rooms, specials, diningSection ? diningSection.parentElement : null].forEach(el => {
        if(el) el.classList.add('hidden');
    });

    if (pendingService) {
        selectService(pendingService);
        if (pendingTypeValue) {
            if (pendingService === 'lunch' || pendingService === 'dinner' || pendingService === 'breakfast') {
                const radio = document.querySelector(`input[name="foodThali"][value="${pendingTypeValue}"]`);
                if (radio) radio.checked = true;
            } else if (pendingService === 'banquet') {
                const radio = document.querySelector(`input[name="banquetEvent"][value="${pendingTypeValue}"]`);
                if (radio) radio.checked = true;
            }
        }
        pendingService = null;
        pendingTypeValue = null;
    } else {
        sections.services.classList.remove('hidden');
        showSection(sections.services);
    }
    
    // Show calculator
    document.getElementById('realtime-calculator').classList.remove('hidden');
    updateLiveTotal();
});

function updateLiveTotal() {
    let total = 0;
    let desc = "Select services";

    // 1. Room Logic
    if (!sections.room.classList.contains('hidden')) {
        const typeObj = document.querySelector('input[name="roomType"]:checked');
        const days = parseInt(document.getElementById('room-days').value) || 1;
        const ac = parseInt(document.getElementById('room-ac').value);
        const food = parseInt(document.getElementById('room-food').value);
        const airport = document.getElementById('addon-airport').checked ? 1500 : 0;
        const spaChecked = document.getElementById('addon-spa').checked;
        const spa = spaChecked ? 2500 : 0;
        
        // Handle Spa Options Visibility
        const spaOptDiv = document.getElementById('spa-options');
        let treatmentExtra = 0;
        let treatmentName = "Standard";
        
        if (spaChecked) {
            spaOptDiv.classList.remove('hidden');
            const treatment = document.getElementById('spa-treatment').value;
            if (treatment === 'Aroma') { treatmentExtra = 500; treatmentName = "Aroma Therapy"; }
            if (treatment === 'Deep') { treatmentExtra = 800; treatmentName = "Deep Tissue"; }
            if (treatment === 'Vedic') { treatmentExtra = 1200; treatmentName = "Vedic Rejuvenation"; }
        } else {
            spaOptDiv.classList.add('hidden');
        }

        let base = 0;
        if (typeObj) {
            const val = parseInt(typeObj.value);
            if (val === 1) base = 1500;
            if (val === 2) base = 2500;
            if (val === 3) base = 4500;
        }

        let acCost = ac === 1 ? 1000 : 0;
        let foodCost = 0;
        if (food === 1) foodCost = 500;
        if (food === 2) foodCost = 400;
        if (food === 3) foodCost = 800;

        total = (base + acCost + foodCost) * days + airport + spa + treatmentExtra;
        
        const discountCode = document.getElementById('room-discount-code') ? document.getElementById('room-discount-code').value.toUpperCase() : '';
        let discountAmt = 0;
        if (discountCode === 'WELCOME10') discountAmt = total * 0.10;
        else if (discountCode === 'SUMMER20') discountAmt = total * 0.20;
        else if (discountCode === 'FLAT500') discountAmt = 500;
        
        total -= discountAmt;
        if(total < 0) total = 0;

        desc = spaChecked ? `Royal Stay + ${treatmentName} Spa` : "Royal Stay Total";
        if(discountAmt > 0) desc += ` (Discounted)`;
    }

    // 2. Banquet Logic
    if (!sections.banquet.classList.contains('hidden')) {
        const eventObj = document.querySelector('input[name="banquetEvent"]:checked');
        const persons = parseInt(document.getElementById('banquet-persons').value) || 0;
        const wantCake = document.getElementById('banquet-cake-choice').value;
        const cakeGram = parseInt(document.getElementById('banquet-cake-weight').value || "0");
        const dinnerChoice = parseInt(document.getElementById('banquet-dinner').value);

        let base = 0;
        if (eventObj) {
            const val = parseInt(eventObj.value);
            if (val === 1) base = 15000;
            if (val === 2) base = 12000;
            if (val === 3) base = 10000;
            if (val === 4) base = 17000;
            if (val === 5) base = 8000;
            if (val === 6) base = 25000;
        }

        let cake = wantCake === "1" ? (cakeGram * 500) / 1000 : 0;
        let dinner = 0;
        if (dinnerChoice === 1) dinner = 500 * persons;
        if (dinnerChoice === 2) dinner = 700 * persons;

        total = base + cake + dinner;
        desc = "Grand Banquet Total";
    }

    // 3. Food Logic
    if (!sections.food.classList.contains('hidden')) {
        const thaliObj = document.querySelector('input[name="foodThali"]:checked');
        const drink = document.getElementById('addon-drink').checked ? 150 : 0;
        const dessert = document.getElementById('addon-dessert').checked ? 200 : 0;

        let base = 0;
        if (thaliObj) {
            const val = parseInt(thaliObj.value);
            if (val === 1) base = 250;
            if (val === 2) base = 300;
            if (val === 3) base = 350;
            if (val === 4) base = 400;
            if (val === 5) base = 450;
            if (val === 6) base = 500;
            if (val === 7) base = 550;
            if (val === 8) base = 750;
            if (val === 9) base = 200;
        }

        total = base + drink + dessert;
        desc = currentService.charAt(0).toUpperCase() + currentService.slice(1) + " total";
    }

    document.getElementById('live-total').innerText = "₹" + total;
    document.getElementById('live-desc').innerText = desc;
}

// Add event listeners for live updates
document.addEventListener('change', (e) => {
    if (e.target.matches('input, select')) {
        updateLiveTotal();
    }
});
document.addEventListener('input', (e) => {
    if (e.target.matches('input')) {
        updateLiveTotal();
    }
});

// Date logic for room booking
document.addEventListener('change', (e) => {
    if (e.target.id === 'room-checkin' || e.target.id === 'room-checkout') {
        calculateRoomDays();
    }
});

function calculateRoomDays() {
    const checkin = document.getElementById('room-checkin').value;
    const checkout = document.getElementById('room-checkout').value;
    const daysInput = document.getElementById('room-days');

    if (checkin && checkout) {
        const d1 = new Date(checkin);
        const d2 = new Date(checkout);
        const diff = d2 - d1;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        
        if (days > 0) {
            daysInput.value = days;
            checkRoomAvailability(checkin, checkout);
        } else {
            daysInput.value = 1;
            if (checkout) {
                Swal.fire('Invalid Dates', 'Check-out must be after Check-in', 'warning');
            }
        }
    }
}

async function checkRoomAvailability(check_in, check_out) {
    if (!selectedRoomNumber) return;
    
    try {
        const res = await fetch('/api/check-availability', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ room_number: selectedRoomNumber, check_in, check_out })
        });
        const data = await res.json();
        
        if (!data.available) {
            Swal.fire({
                title: 'Room Unavailable',
                text: `Room ${selectedRoomNumber} is already booked for these dates. Please pick another room or different dates.`,
                icon: 'error',
                confirmButtonColor: '#1A365D'
            });
            // Optionally reset dates or go back
        }
    } catch (err) {
        console.error(err);
    }
}

function selectService(service) {
    // Hide with fade
    sections.services.style.opacity = '0';
    setTimeout(() => {
        sections.services.classList.add('hidden');
        sections.services.style.opacity = '1';
        
        if (service === 'room') {
            currentService = service;
            loadAvailableRooms();
            showSection(sections.selectRoom);
        }
        else if (service === 'banquet') showSection(sections.banquet);
        else if (service === 'lunch' || service === 'dinner' || service === 'breakfast') {
            currentService = service;
            document.getElementById('food-title').innerText = service.charAt(0).toUpperCase() + service.slice(1) + ' Booking';
            showSection(sections.food);
        }
        updateLiveTotal();
    }, 300);
}

async function loadAvailableRooms() {
    try {
        const response = await fetch('/api/rooms');
        const rooms = await response.json();
        
        const grid = document.getElementById('room-grid');
        grid.innerHTML = '';
        
        // Group by type
        const types = ['Standard', 'Deluxe', 'Grand Suite'];
        
        types.forEach(type => {
            const typeRooms = rooms.filter(r => r.type === type);
            if(typeRooms.length === 0) return;
            
            let val = 1;
            let price = "₹1500";
            let imgSrc = "standard-room.png";
            if (type === 'Deluxe') { val = 2; price = "₹2500"; imgSrc = "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=2074&auto=format&fit=crop"; }
            if (type === 'Grand Suite') { val = 3; price = "₹4500"; imgSrc = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop"; }
            
            const groupHtml = `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color:var(--primary); margin-bottom: 1rem; text-align:left;">${type} Rooms <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: normal;">(${price}/day)</span></h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 1.5rem;">
                        ${typeRooms.map(r => `
                            <div onclick="${r.status === 'available' ? `chooseRoom(${r.room_number}, ${val})` : ''}" 
                                 style="padding: 0; border-radius: 8px; text-align: center; border: 1px solid var(--border); 
                                        cursor: ${r.status === 'available' ? 'pointer' : 'not-allowed'};
                                        opacity: ${r.status === 'available' ? '1' : '0.5'};
                                        background: ${r.status === 'available' ? 'var(--card-bg, rgba(11, 15, 25, 0.8))' : 'rgba(239, 68, 68, 0.1)'};
                                        transition: transform 0.2s, background-color 0.2s;
                                        overflow: hidden;
                                        position: relative;
                                        ${r.status === 'available' ? 'box-shadow: 0 4px 6px rgba(0,0,0,0.1);' : ''}">
                                <img src="${imgSrc}" alt="${type} Room" style="width: 100%; height: 100px; object-fit: cover; border-bottom: 1px solid var(--border); display: block;">
                                <button onclick="event.stopPropagation(); toggleFavorite('${type} Room (R-${r.room_number})', '${imgSrc}', ${val})" 
                                        style="position: absolute; top: 5px; right: 5px; background: rgba(255, 255, 255, 0.9); border: 1px solid #ff4d4d; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-size: 14px; cursor: pointer; color: #ff4d4d; box-shadow: 0 2px 4px rgba(0,0,0,0.2); z-index: 10;" title="Save to Favorites">
                                    ❤️
                                </button>
                                <div style="padding: 0.8rem;">
                                    <strong style="font-size: 1.2rem;">R-${r.room_number}</strong><br>
                                    <span style="font-size: 0.75rem; font-weight: bold; color: ${r.status === 'available' ? '#4ade80' : '#ef4444'}; text-transform: uppercase;">${r.status}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            grid.innerHTML += groupHtml;
        });
    } catch (err) {
        console.error('Failed to load rooms:', err);
        document.getElementById('room-grid').innerHTML = '<p style="color:red;">Failed to get availability.</p>';
    }
}

function chooseRoom(roomNumber, typeVal) {
    selectedRoomNumber = roomNumber;
    selectedRoomTypeVal = typeVal;
    
    // Select the correct radio option
    const radio = document.querySelector(`input[name="roomType"][value="${typeVal}"]`);
    if (radio) {
        radio.checked = true;
    }
    
    // Move to next section
    const selectSec = document.getElementById('select-room-section');
    selectSec.style.opacity = '0';
    setTimeout(() => {
        selectSec.classList.add('hidden');
        showSection(sections.room);
        updateLiveTotal();
    }, 300);
}

function showSection(section) {
    section.classList.remove('hidden');
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    setTimeout(() => {
        section.style.opacity = '1';
        section.style.transform = 'translateY(0)';
        section.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    }, 10);
}

function goBack(fromSectionId) {
    const fromSec = document.getElementById(fromSectionId);
    fromSec.style.opacity = '0';
    setTimeout(() => {
        fromSec.classList.add('hidden');
        if (fromSectionId === 'room-section') {
            showSection(sections.selectRoom);
        } else if (fromSectionId === 'select-room-section') {
            showSection(sections.services);
        } else {
            showSection(sections.services);
        }
        updateLiveTotal();
    }, 300);
}

// Banquet Logic for Cake option
const cakeChoice = document.getElementById('banquet-cake-choice');
const cakeWeightGroup = document.getElementById('cake-weight-group');

if (cakeChoice) {
    cakeChoice.addEventListener('change', (e) => {
        if (e.target.value === "1") {
            cakeWeightGroup.classList.remove('hidden');
        } else {
            cakeWeightGroup.classList.add('hidden');
        }
    });
}

function showBill(contentHTML, method, status) {
    Object.values(sections).forEach(sec => sec.classList.add('hidden'));
    
    const receiptHeader = `
        <div class="receipt-row"><span>Name:</span> <span>${customer.name}</span></div>
        <div class="receipt-row"><span>Contact:</span> <span>${customer.contact}</span></div>
        <div class="receipt-row"><span>Age:</span> <span>${customer.age}</span></div>
        <hr>
    `;

    const paymentInfo = `
        <hr>
        <div class="receipt-row" style="margin-top: 10px;">
            <span>Payment Method:</span> <span style="font-weight: bold; color: var(--primary);">${method}</span>
        </div>
        <div class="receipt-row">
            <span>Payment Status:</span> <span style="font-weight: bold; color: ${(status === 'Paid' || status === 'Complete') ? '#4ade80' : '#fbbf24'};">${status}</span>
        </div>
    `;

    document.getElementById('bill-content').innerHTML = receiptHeader + contentHTML + paymentInfo;
    sections.bill.classList.remove('hidden');
}

function startPaymentFlow(bookingDetails, receiptHTML, totalAmt) {
    pendingBooking = bookingDetails;
    pendingReceiptHTML = receiptHTML;
    
    Object.values(sections).forEach(sec => sec.classList.add('hidden'));
    document.getElementById('realtime-calculator').classList.add('hidden');
    
    document.getElementById('payment-amount-display').innerText = `Total: ₹${totalAmt}`;
    sections.payment.classList.remove('hidden');
}

function cancelPayment() {
    pendingBooking = null;
    pendingReceiptHTML = "";
    sections.payment.classList.add('hidden');
    hideUPIDetails(); // Reset UPI view
    sections.services.classList.remove('hidden');
    document.getElementById('realtime-calculator').classList.remove('hidden');
}

function showUPIDetails() {
    if (!pendingBooking) return;
    
    document.getElementById('payment-options-list').classList.add('hidden');
    const qrContainer = document.getElementById('upi-qr-container');
    qrContainer.classList.remove('hidden');
    
    // Generate QR using Google Charts or QRServer
    // Format: upi://pay?pa=VPA&pn=NAME&am=AMOUNT&cu=CURRENCY
    const upiID = "hotelmetro@upi";
    const name = "Hotel Metro Malpur";
    const amount = pendingBooking.total;
    const upiUrl = `upi://pay?pa=${upiID}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`;
    
    document.getElementById('upi-qr-image').src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUrl)}`;
}

function hideUPIDetails() {
    document.getElementById('payment-options-list').classList.remove('hidden');
    document.getElementById('upi-qr-container').classList.add('hidden');
}

async function processPayment(method) {
    if (!pendingBooking) return;

    if (method === 'Cash' || method === 'UPI') {
        const paymentMethod = method === 'Cash' ? 'Cash' : 'UPI (Scan & Pay)';
        const status = 'Paid'; // For UPI, we assume user confirmed. For Cash, maybe 'Complete'.
        await saveBooking(pendingBooking.service, pendingBooking.details, pendingBooking.total, paymentMethod, status);
        showBill(pendingReceiptHTML, paymentMethod, status);
    } else if (method === 'Online') {
        try {
            // Create Razorpay Order
            const response = await fetch('/api/create-razorpay-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: pendingBooking.total })
            });
            const data = await response.json();
            
            if (data.error) {
                Swal.fire({
                    title: 'Error',
                    text: 'Payment initiation failed: ' + data.error,
                    icon: 'error',
                    confirmButtonColor: '#1A365D'
                });
                return;
            }

            if (data.simulated) {
                // Simulate success for dummy keys
                Swal.fire({
                    title: 'Payment Successful',
                    text: 'Simulated Razorpay Payment Successful! (Dummy Keys Detected)',
                    icon: 'success',
                    confirmButtonColor: '#1A365D'
                });
                const paymentId = 'pay_dummy_' + Date.now();
                const detailsWithRef = pendingBooking.details + ` (Ref: ${paymentId})`;
                await saveBooking(pendingBooking.service, detailsWithRef, pendingBooking.total, 'Online (Razorpay)', 'Paid');
                showBill(pendingReceiptHTML, 'Online (Razorpay)', 'Paid');
                return;
            }

            const options = {
                key: 'rzp_test_DUMMY_KEY_PLEASE_REPLACE', // REPLACE WITH YOUR RAZORPAY KEY ID
                amount: data.amount,
                currency: data.currency,
                name: 'Hotel Metro Malpur',
                description: pendingBooking.service + ' Booking',
                order_id: data.order_id,
                handler: async function (response) {
                    // Success callback
                    // Note: Ideally, signature should be verified on backend.
                    const paymentId = response.razorpay_payment_id;
                    const detailsWithRef = pendingBooking.details + ` (Ref: ${paymentId})`;
                    
                    await saveBooking(pendingBooking.service, detailsWithRef, pendingBooking.total, 'Online (Razorpay)', 'Paid');
                    showBill(pendingReceiptHTML, 'Online (Razorpay)', 'Paid');
                },
                prefill: {
                    name: customer.name,
                    contact: customer.contact,
                },
                theme: {
                    color: '#d4af37' // primary color
                }
            };

            const rzp = new Razorpay(options);
            rzp.on('payment.failed', function (response){
                Swal.fire({
                    title: 'Payment Failed',
                    text: response.error.description,
                    icon: 'error',
                    confirmButtonColor: '#1A365D'
                });
            });
            rzp.open();

        } catch (err) {
            console.error('Razorpay init error:', err);
            Swal.fire({
                title: 'Connection Error',
                text: 'Could not open payment gateway. Please check your internet connection.',
                icon: 'warning',
                confirmButtonColor: '#1A365D'
            });
        }
    }
}


// 1. Room Booking
document.getElementById('room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const typeObj = document.querySelector('input[name="roomType"]:checked');
    if(!typeObj) return alert("Please select a room category.");
    
    const type = parseInt(typeObj.value);
    const days = parseInt(document.getElementById('room-days').value);
    const ac = parseInt(document.getElementById('room-ac').value);
    const food = parseInt(document.getElementById('room-food').value);
    
    const airportAddon = document.getElementById('addon-airport').checked ? 1500 : 0;
    const spaAddon = document.getElementById('addon-spa').checked ? 2500 : 0;
    
    let pricePerDay = 0;
    let roomName = "";
    if (type === 1) { pricePerDay = 1500; roomName = "Standard Room"; }
    if (type === 2) { pricePerDay = 2500; roomName = "Deluxe Room"; }
    if (type === 3) { pricePerDay = 4500; roomName = "Grand Suite"; }

    let acTotal = 0;
    let acName = "Non-AC";
    if (ac === 1) { acTotal = 1000; acName = "AC"; }
    pricePerDay += acTotal;

    let foodTotal = 0;
    let foodName = "No Food";
    if (food === 1) { foodTotal = 500; foodName = "Dinner"; }
    if (food === 2) { foodTotal = 400; foodName = "Lunch"; }
    if (food === 3) { foodTotal = 800; foodName = "Lunch & Dinner"; }
    pricePerDay += foodTotal;

    let grandTotal = (pricePerDay * days) + airportAddon + spaAddon;
    
    let treatmentExtra = 0;
    let treatmentName = "Standard";
    if (spaAddon > 0) {
        const treatment = document.getElementById('spa-treatment').value;
        if (treatment === 'Aroma') { treatmentExtra = 500; treatmentName = "Aroma Therapy"; }
        if (treatment === 'Deep') { treatmentExtra = 800; treatmentName = "Deep Tissue"; }
        if (treatment === 'Vedic') { treatmentExtra = 1200; treatmentName = "Vedic Rejuvenation"; }
    }
    grandTotal += treatmentExtra;

    let addonsHTML = "";
    if(airportAddon > 0) addonsHTML += `<div class="receipt-row"><span>VIP Transfer:</span> <span>₹1500</span></div>`;
    if(spaAddon > 0) {
        addonsHTML += `<div class="receipt-row"><span>Spa Pass:</span> <span>₹2500</span></div>`;
        if (treatmentExtra > 0) {
            addonsHTML += `<div class="receipt-row"><span>└ ${treatmentName}:</span> <span>₹${treatmentExtra}</span></div>`;
        }
    }
    
    const discountCode = document.getElementById('room-discount-code') ? document.getElementById('room-discount-code').value.toUpperCase() : '';
    let discountAmt = 0;
    let discountName = "";
    if (discountCode === 'WELCOME10') { discountAmt = grandTotal * 0.10; discountName = "10% Off (WELCOME10)"; }
    else if (discountCode === 'SUMMER20') { discountAmt = grandTotal * 0.20; discountName = "20% Off (SUMMER20)"; }
    else if (discountCode === 'FLAT500') { discountAmt = 500; discountName = "₹500 Off (FLAT500)"; }
    
    grandTotal -= discountAmt;
    if(grandTotal < 0) grandTotal = 0;

    let discountHTML = "";
    if (discountAmt > 0) {
        discountHTML = `<div class="receipt-row"><span style="color: #4ade80;">Discount:</span> <span style="color: #4ade80;">-₹${discountAmt.toFixed(2)}</span></div><div class="receipt-row"><span style="font-size: 0.8rem; color: var(--text-muted);">${discountName}</span><span></span></div>`;
    }

    const receipt = `
        <div class="receipt-row"><span>Hotel:</span> <span>Hotel Metro Malpur</span></div>
        <div class="receipt-row"><span>Room:</span> <span>${roomName} (No. ${selectedRoomNumber})</span></div>
        <div class="receipt-row"><span>Conditioning:</span> <span>${acName}</span></div>
        <div class="receipt-row"><span>Food:</span> <span>${foodName}</span></div>
        <div class="receipt-row"><span>Days:</span> <span>${days}</span></div>
        <hr>
        <div class="receipt-row"><span>Subtotal (Room):</span> <span>₹${pricePerDay * days}</span></div>
        ${addonsHTML}
        ${discountHTML}
        <hr>
        <div class="receipt-row receipt-total"><span>Total Amount:</span> <span>₹${grandTotal.toFixed(2)}</span></div>
    `;
    
    // Start Payment Flow instead of direct save
    const bookingDetails = {
        service: 'Room',
        details: `Room ${selectedRoomNumber} (${roomName}), ${acName}, ${days} Days (${document.getElementById('room-checkin').value} to ${document.getElementById('room-checkout').value})`,
        total: grandTotal
    };
    
    startPaymentFlow(bookingDetails, receipt, grandTotal);
});


// 2. Banquet Booking
document.getElementById('banquet-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const eventObj = document.querySelector('input[name="banquetEvent"]:checked');
    if(!eventObj) return alert("Please select an Event Type.");

    const event = parseInt(eventObj.value);
    const persons = parseInt(document.getElementById('banquet-persons').value);
    const wantCake = document.getElementById('banquet-cake-choice').value;
    const cakeGram = parseInt(document.getElementById('banquet-cake-weight').value || "0");
    const dinnerChoice = parseInt(document.getElementById('banquet-dinner').value);

    let basePrice = 0;
    let eventName = "";
    if (event === 1) { basePrice = 15000; eventName = "Wedding"; }
    if (event === 2) { basePrice = 12000; eventName = "Birthday Party"; }
    if (event === 3) { basePrice = 10000; eventName = "Corporate Event"; }
    if (event === 4) { basePrice = 17000; eventName = "Anniversary"; }
    if (event === 5) { basePrice = 8000; eventName = "Baby Shower"; }
    if (event === 6) { basePrice = 25000; eventName = "Other Event"; }

    let cakeCost = 0;
    if (wantCake === "1") {
        cakeCost = (cakeGram * 500) / 1000; 
    }

    let dinnerCost = 0;
    let dinnerName = "No Dinner";
    if (dinnerChoice === 1) { dinnerCost = 500 * persons; dinnerName = "Veg Dinner"; }
    if (dinnerChoice === 2) { dinnerCost = 700 * persons; dinnerName = "Non-Veg Dinner"; }

    const total = basePrice + dinnerCost + cakeCost;

    const receipt = `
        <div class="receipt-row"><span>Service:</span> <span>Banquet Hall</span></div>
        <div class="receipt-row"><span>Event:</span> <span>${eventName}</span></div>
        <div class="receipt-row"><span>Persons:</span> <span>${persons}</span></div>
        <div class="receipt-row"><span>Hall Price:</span> <span>₹${basePrice}</span></div>
        <div class="receipt-row"><span>Cake Cost:</span> <span>₹${cakeCost}</span></div>
        <div class="receipt-row"><span>Dinner (${dinnerName}):</span> <span>₹${dinnerCost}</span></div>
        <hr>
        <div class="receipt-row receipt-total"><span>Total Amount:</span> <span>₹${total}</span></div>
    `;

    // Start payment flow
    const bookingDetails = {
        service: 'Banquet',
        details: `${eventName} for ${persons} persons`,
        total: total
    };

    startPaymentFlow(bookingDetails, receipt, total);
});


// 3. Food Booking
document.getElementById('food-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const thaliObj = document.querySelector('input[name="foodThali"]:checked');
    if(!thaliObj) return alert("Please select a Thali.");

    const thali = parseInt(thaliObj.value);
    
    // Checkboxes
    const drinkAddon = document.getElementById('addon-drink').checked ? 150 : 0;
    const dessertAddon = document.getElementById('addon-dessert').checked ? 200 : 0;

    let basePrice = 0;
    let thaliName = "";
    if (thali === 1) { basePrice = 250; thaliName = "Gujrati Thali"; }
    if (thali === 2) { basePrice = 300; thaliName = "South Indian Thali"; }
    if (thali === 3) { basePrice = 350; thaliName = "Punjabi Thali"; }
    if (thali === 4) { basePrice = 400; thaliName = "Chinese Thali"; }
    if (thali === 5) { basePrice = 450; thaliName = "Italian Thali"; }
    if (thali === 6) { basePrice = 500; thaliName = "Other Thali"; }
    if (thali === 7) { basePrice = 550; thaliName = "Maharaja Special Lunch"; }
    if (thali === 8) { basePrice = 750; thaliName = "Grand Emperor Dinner"; }
    if (thali === 9) { basePrice = 200; thaliName = "Sunrise Special Breakfast"; }

    const serviceName = currentService.charAt(0).toUpperCase() + currentService.slice(1);
    const total = basePrice + drinkAddon + dessertAddon;

    let addonsHTML = "";
    if(drinkAddon > 0) addonsHTML += `<div class="receipt-row"><span>Welcome Drink:</span> <span>₹150</span></div>`;
    if(dessertAddon > 0) addonsHTML += `<div class="receipt-row"><span>Extra Dessert:</span> <span>₹200</span></div>`;

    const receipt = `
        <div class="receipt-row"><span>Service:</span> <span>${serviceName}</span></div>
        <div class="receipt-row"><span>Item:</span> <span>${thaliName} (₹${basePrice})</span></div>
        ${addonsHTML}
        <hr>
        <div class="receipt-row receipt-total"><span>Total Amount:</span> <span>₹${total}</span></div>
    `;

    // Start Payment flow
    const bookingDetails = {
        service: serviceName,
        details: thaliName,
        total: total
    };

    startPaymentFlow(bookingDetails, receipt, total);
});

// Favorites Logic
function toggleFavorite(roomName, imageSrc, typeVal) {
    const user = localStorage.getItem('user');
    if (!user) {
        Swal.fire({
            title: 'Login Required',
            text: 'Please login to save favorite rooms.',
            icon: 'info'
        });
        return;
    }
    const username = JSON.parse(user).username;
    let favorites = JSON.parse(localStorage.getItem('favorites_' + username)) || [];
    
    const existingIndex = favorites.findIndex(f => f.roomName === roomName);
    if (existingIndex > -1) {
        favorites.splice(existingIndex, 1);
        Swal.fire({
            title: 'Removed',
            text: `${roomName} removed from favorites.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
        });
    } else {
        favorites.push({ roomName, imageSrc, typeVal });
        Swal.fire({
            title: 'Saved!',
            text: `${roomName} added to favorites.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
        });
    }
    
    localStorage.setItem('favorites_' + username, JSON.stringify(favorites));
    
    // Refresh if favorites section is open
    if (!document.getElementById('favorites-section').classList.contains('hidden')) {
        renderFavorites();
    }
}

function applyDiscount() {
    updateLiveTotal();
    const discountCode = document.getElementById('room-discount-code') ? document.getElementById('room-discount-code').value.toUpperCase() : '';
    let msgEl = document.getElementById('discount-msg');
    if (!msgEl) return;
    
    if (discountCode === 'WELCOME10') {
        msgEl.innerText = '10% Discount Applied!'; msgEl.style.color = '#4ade80';
    } else if (discountCode === 'SUMMER20') {
        msgEl.innerText = '20% Discount Applied!'; msgEl.style.color = '#4ade80';
    } else if (discountCode === 'FLAT500') {
        msgEl.innerText = '₹500 Discount Applied!'; msgEl.style.color = '#4ade80';
    } else if (discountCode !== '') {
        msgEl.innerText = 'Invalid discount code.'; msgEl.style.color = '#ef4444';
    } else {
        msgEl.innerText = '';
    }
}

function showFavorites() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = "login.html";
        return;
    }
    
    // Hide all booking-related sections and landing sections
    closeBooking();
    const about = document.getElementById('about');
    const rooms = document.getElementById('rooms');
    const dining = document.getElementById('dining');
    const events = document.getElementById('events');
    const experiences = document.getElementById('experiences');
    const videoTour = document.getElementById('video-tour');
    
    [about, rooms, dining ? dining.parentElement : null, experiences, videoTour].forEach(el => {
        if(el) el.classList.add('hidden');
    });

    const favSec = document.getElementById('favorites-section');
    favSec.classList.remove('hidden');
    renderFavorites();
    favSec.scrollIntoView({ behavior: 'smooth' });
}

function renderFavorites() {
    const user = localStorage.getItem('user');
    if (!user) return;
    const username = JSON.parse(user).username;
    let favorites = JSON.parse(localStorage.getItem('favorites_' + username)) || [];
    
    const grid = document.getElementById('favorites-grid');
    const noMsg = document.getElementById('no-favorites-msg');
    
    grid.innerHTML = '';
    if (favorites.length === 0) {
        noMsg.style.display = 'block';
    } else {
        noMsg.style.display = 'none';
        favorites.forEach(fav => {
            grid.innerHTML += `
                <div class="room-card card-inner">
                    <img src="${fav.imageSrc}" alt="${fav.roomName}" class="card-img-top">
                    <div class="card-body">
                        <h3>${fav.roomName}</h3>
                        <div style="display: flex; gap: 10px; margin-top: 15px;">
                            <button class="btn-primary" style="flex: 1;" onclick="startBooking('room', ${fav.typeVal})">Book Now</button>
                            <button class="btn-outline" style="flex: 1; border-color: #ff4d4d; color: #ff4d4d; padding: 0.8rem;" onclick="toggleFavorite('${fav.roomName}', '${fav.imageSrc}', ${fav.typeVal})">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
}

// Auto-concierge greeting on first scroll
let greeted = false;
window.addEventListener('scroll', () => {
    if(!greeted && window.scrollY > 300) {
        const bubble = document.getElementById('concierge-bubble');
        if(bubble) {
            bubble.style.display = 'block';
            setTimeout(() => { bubble.style.display = 'none'; }, 8000);
            greeted = true;
        }
    }
});

// Reviews Logic
document.addEventListener('DOMContentLoaded', () => {
    renderReviews();
    
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('review-name').value;
            const rating = parseInt(document.getElementById('review-rating').value);
            const text = document.getElementById('review-text').value;
            
            try {
                const response = await fetch('http://localhost:3000/api/reviews', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, rating, text })
                });
                if (response.ok) {
                    Swal.fire({
                        title: 'Review Submitted!',
                        text: 'Thank you for your valuable feedback.',
                        icon: 'success',
                        confirmButtonColor: '#1A365D'
                    });
                    reviewForm.reset();
                    renderReviews();
                } else {
                    throw new Error('Failed to submit review');
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to submit review. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#1A365D'
                });
            }
        });
    }
});

async function renderReviews() {
    const list = document.getElementById('reviews-list');
    if (!list) return;
    
    try {
        const response = await fetch('http://localhost:3000/api/reviews');
        if (!response.ok) throw new Error('Failed to fetch reviews');
        const reviews = await response.json();
        
        if (reviews.length === 0) {
            list.innerHTML = `<p style="color: var(--text-muted);">No reviews yet. Be the first to leave one!</p>`;
            return;
        }
        
        list.innerHTML = reviews.map(r => `
            <div style="background: #fff; padding: 1.5rem; border: 1px solid var(--border); border-radius: 4px; box-shadow: var(--shadow-sm);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <strong style="color: var(--primary); font-size: 1.1rem;">${r.name}</strong>
                    <span style="color: #fbbf24; letter-spacing: 2px;">${'⭐'.repeat(r.rating)}</span>
                </div>
                <p style="color: var(--text-main); font-size: 0.95rem; margin-bottom: 1rem;">"${r.text}"</p>
                <span style="color: var(--text-muted); font-size: 0.8rem;">${new Date(r.date).toLocaleDateString()}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error fetching reviews:', error);
        list.innerHTML = `<p style="color: var(--text-muted);">Unable to load reviews at this time.</p>`;
    }
}

// EMI Calculator Logic
function calculateEMI() {
    const p = parseFloat(document.getElementById('emi-amount').value);
    const r = parseFloat(document.getElementById('emi-rate').value) / 12 / 100;
    const n = parseFloat(document.getElementById('emi-tenure').value);
    
    if (isNaN(p) || isNaN(r) || isNaN(n) || p <= 0 || r <= 0 || n <= 0) {
        Swal.fire({
            title: 'Invalid Input',
            text: 'Please enter valid numbers for amount, rate, and tenure.',
            icon: 'error',
            confirmButtonColor: '#1A365D'
        });
        return;
    }
    
    const emi = p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - p;
    
    document.getElementById('emi-result').innerText = '₹' + Math.round(emi).toLocaleString('en-IN');
    document.getElementById('emi-total-interest').innerText = '₹' + Math.round(totalInterest).toLocaleString('en-IN');
    document.getElementById('emi-total-payment').innerText = '₹' + Math.round(totalPayment).toLocaleString('en-IN');
}

// Call Staff Logic
function toggleConciergeBubble() {
    console.log("Staff Call Bubble Toggled");
    const bubble = document.getElementById('concierge-bubble');
    const btn = document.querySelector('.concierge-btn');
    if (!bubble) return;
    
    const isOpening = !bubble.classList.contains('active');
    bubble.classList.toggle('active');
    
    if (isOpening) {
        // Add "Bell Ring" Sound Effect
        try {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/1075/1075-preview.mp3');
            audio.volume = 0.4;
            audio.play().catch(e => {});
        } catch(e) {}
        
        // Add Shake Animation to Button
        if (btn) {
            btn.style.animation = 'none';
            btn.offsetHeight; // trigger reflow
            btn.style.animation = 'bellShake 0.5s ease-in-out';
        }
    }
}

// Close bubble when clicking outside
window.addEventListener('click', (e) => {
    const widget = document.getElementById('concierge-widget');
    const bubble = document.getElementById('concierge-bubble');
    if (widget && !widget.contains(e.target) && bubble && bubble.classList.contains('active')) {
        bubble.classList.remove('active');
    }
});

async function callStaff() {
    const serviceType = document.getElementById('staff-service-type');
    const staffSelect = document.getElementById('staff-member-select');
    const messageInput = document.getElementById('staff-call-message');
    
    if (!serviceType || !messageInput) return;
    
    const service = serviceType.value;
    const staff_id = staffSelect ? staffSelect.value : '';
    const message = messageInput.value.trim();
    
    if (!message) {
        Swal.fire({
            title: 'Message Required',
            text: 'Please type a request or question for the staff.',
            icon: 'warning',
            confirmButtonColor: '#1A365D'
        });
        return;
    }

    let customerName = customer.name;
    if (!customerName) {
        const userStr = localStorage.getItem('user');
        if (userStr) customerName = JSON.parse(userStr).username;
        else customerName = "Guest";
    }
    
    try {
        const res = await fetch('/api/staff-calls', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_id, customer_name: customerName, service, message })
        });
        const data = await res.json();
        
        if (data.id) {
            messageInput.value = '';
            
            Swal.fire({
                title: 'Request Sent!',
                html: `Waiting for staff to reply...<br><br><div style="font-size: 3rem; animation: pulse 1.5s infinite;">⏳</div>`,
                showConfirmButton: false,
                allowOutsideClick: false
            });
            
            pollForReply(data.id);
            
            const bubble = document.getElementById('concierge-bubble');
            if (bubble) bubble.style.display = 'none';
        }
    } catch(err) {
        console.error(err);
        Swal.fire('Error', 'Failed to send request.', 'error');
    }
}

function pollForReply(callId) {
    const pollInterval = setInterval(async () => {
        try {
            const res = await fetch(`/api/staff-calls/${callId}`);
            if (res.ok) {
                const callData = await res.json();
                if (callData && callData.status === 'replied') {
                    clearInterval(pollInterval);
                    Swal.fire({
                        title: 'Staff Replied',
                        html: `<strong>Their Message:</strong><br><p style="margin-top:10px; font-style:italic;">"${callData.reply}"</p>`,
                        icon: 'success',
                        confirmButtonText: 'Got it',
                        confirmButtonColor: '#1A365D'
                    });
                }
            }
        } catch(err) {
            console.error('Polling error', err);
        }
    }, 3000); // poll every 3 seconds
}

// Load staff list on startup
async function loadStaffList() {
    try {
        const response = await fetch('/api/staff');
        if (response.ok) {
            const staff = await response.json();
            const select = document.getElementById('staff-member-select');
            if (select) {
                select.innerHTML = '<option value="">Any Staff</option>' + 
                    staff.map(s => `<option value="${s.id}">${s.name} (${s.mobile})</option>`).join('');
            }
        }
    } catch (e) {
        console.error("Failed to load staff list:", e);
    }
}
document.addEventListener('DOMContentLoaded', loadStaffList);

// Quick Review Logic (Post-Payment)
document.addEventListener('DOMContentLoaded', () => {
    const quickReviewForm = document.getElementById('quick-review-form');
    if (quickReviewForm) {
        quickReviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rating = parseInt(document.getElementById('quick-review-rating').value);
            const text = document.getElementById('quick-review-text').value;
            // Get user name from either customer object or localStorage
            let name = customer.name;
            if (!name) {
                const user = localStorage.getItem('user');
                if (user) name = JSON.parse(user).username;
                else name = "Guest";
            }
            
            try {
                // Submit to backend
                await fetch('/api/reviews', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, rating, text })
                });
                // Render if main review list is open
                if (typeof renderReviews === 'function') {
                    renderReviews();
                }
            } catch (error) {
                console.error("Failed to submit quick review:", error);
            }
            
            // Show Thanks Message
            quickReviewForm.style.display = 'none';
            document.getElementById('quick-review-thanks').classList.remove('hidden');
        });
    }
});

// Concierge Tabs & Services Logic
function showConciergeTab(tab) {
    const callView = document.getElementById('concierge-call-view');
    const serviceView = document.getElementById('concierge-service-view');
    const tabCall = document.getElementById('tab-call');
    const tabService = document.getElementById('tab-service');

    if (tab === 'call') {
        callView.classList.remove('hidden');
        serviceView.classList.add('hidden');
        tabCall.style.background = 'var(--primary)';
        tabService.style.background = 'rgba(255,255,255,0.1)';
    } else {
        callView.classList.add('hidden');
        serviceView.classList.remove('hidden');
        tabCall.style.background = 'rgba(255,255,255,0.1)';
        tabService.style.background = 'var(--primary)';
        loadGuestServices();
    }
}

let availableServices = [];
async function loadGuestServices() {
    try {
        const res = await fetch('/api/services');
        availableServices = await res.json();
        const select = document.getElementById('guest-service-select');
        select.innerHTML = '<option value="" selected disabled>Choose a service...</option>' +
            availableServices.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            
        select.onchange = () => {
            const svc = availableServices.find(s => s.id == select.value);
            document.getElementById('service-price-display').innerText = svc ? `Price: ₹${svc.price}` : '';
        };
    } catch (e) { console.error(e); }
}

async function orderGuestService() {
    const serviceId = document.getElementById('guest-service-select').value;
    if (!serviceId) return Swal.fire('Error', 'Please select a service.', 'warning');

    // Need to find active booking
    const userStr = localStorage.getItem('user');
    if (!userStr) return Swal.fire('Login Required', 'Please login to order services.', 'info');
    
    // We use the mobile number or email from the logged-in user
    const user = JSON.parse(userStr);
    const contact = user.email; // Assuming contact in booking might match email or we need another way

    try {
        // Find booking by contact (might need adjustment if contact is phone)
        const bookingRes = await fetch(`/api/active-booking/${user.username}`); // Try username as fallback
        let booking = await bookingRes.json();
        
        if (!booking.id) {
            // Try searching by name/contact more broadly if needed
            return Swal.fire('No Active Booking', 'Could not find an active room reservation for you.', 'error');
        }

        const res = await fetch('/api/service-orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ booking_id: booking.id, service_id: serviceId, quantity: 1 })
        });

        if (res.ok) {
            Swal.fire({
                title: 'Order Placed!',
                text: 'The service charge has been added to your final bill.',
                icon: 'success',
                confirmButtonColor: '#4ade80'
            });
            toggleConciergeBubble();
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Failed to place order. Ensure you have an active booking.', 'error');
    }
}
