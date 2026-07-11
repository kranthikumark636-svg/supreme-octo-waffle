// REPLACE WITH YOUR FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Global State
let students = [];

// DOM Elements
const loader = document.getElementById('loader');
const dashboard = document.getElementById('dashboard');
const hero = document.getElementById('home');

// Hide Loader on Page Load
window.addEventListener('load', () => {
    setTimeout(() => {
        loader.style.display = 'none';
    }, 1000);
});

// Authentication Mockup (For Demo)
function login(email, pass) {
    auth.signInWithEmailAndPassword(email, pass)
    .then(() => {
        hero.classList.add('d-none');
        dashboard.classList.remove('d-none');
        loadDashboardData();
    })
    .catch(err => alert(err.message));
}

// Load Statistics and Table
async function loadDashboardData() {
    const snapshot = await db.collection('receipts').orderBy('timestamp', 'desc').get();
    let totalCollected = 0;
    let tableHTML = '';

    snapshot.forEach(doc => {
        const data = doc.data();
        totalCollected += parseFloat(data.amount);
        
        tableHTML += `
            <tr>
                <td class="fw-bold">#${data.receiptNo}</td>
                <td>${data.studentName}</td>
                <td>${data.roomNo}</td>
                <td>₹${data.amount}</td>
                <td>${data.date}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="viewReceipt('${doc.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById('receiptTableBody').innerHTML = tableHTML;
    document.getElementById('totalFees').innerText = `₹${totalCollected}`;
    document.getElementById('totalStudents').innerText = snapshot.size;
    
    renderChart();
}

// Generate Unique Receipt Number
function generateReceiptID() {
    return 'MH' + Math.floor(100000 + Math.random() * 900000);
}

// Generate Receipt Logic
async function generateReceipt(data) {
    const receiptNo = generateReceiptID();
    const now = new Date();
    
    const receiptData = {
        receiptNo: receiptNo,
        studentName: data.name,
        roomNo: data.room,
        amount: data.amount,
        category: data.category,
        mode: data.mode,
        refId: data.refId,
        date: now.toLocaleDateString(),
        time: now.toLocaleTimeString(),
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    };

    await db.collection('receipts').add(receiptData);
    showReceiptModal(receiptData);
}

// Show Modal & QR
function showReceiptModal(data) {
    document.getElementById('rNum').innerText = data.receiptNo;
    document.getElementById('rName').innerText = data.studentName;
    document.getElementById('rRoom').innerText = data.roomNo;
    document.getElementById('rAmount').innerText = data.amount;
    document.getElementById('rDate').innerText = data.date;
    document.getElementById('rTime').innerText = data.time;
    document.getElementById('rCategory').innerText = data.category;
    document.getElementById('rMode').innerText = data.mode;
    document.getElementById('rRef').innerText = data.refId;

    // QR Code
    document.getElementById('qrcode').innerHTML = "";
    new QRCode(document.getElementById("qrcode"), {
        text: `Receipt:${data.receiptNo}|Student:${data.studentName}|Amt:${data.amount}`,
        width: 80,
        height: 80
    });

    new bootstrap.Modal(document.getElementById('receiptModal')).show();
}

// Download PDF
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const elementHTML = document.querySelector("#printableReceipt");

    doc.html(elementHTML, {
        callback: function(doc) {
            doc.save(`Madina_Receipt_${document.getElementById('rNum').innerText}.pdf`);
        },
        x: 15,
        y: 15,
        width: 170,
        windowWidth: 650
    });
}

// Revenue Chart
function renderChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Fee Collection (₹)',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
                borderColor: '#1a237e',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(26, 35, 126, 0.1)'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });
}
