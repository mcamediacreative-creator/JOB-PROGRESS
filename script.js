const firebaseConfig = {
  apiKey: "AIzaSyDW-pFGgkn4v7gtrNf1n1GDsOyav_kZMP4",
  authDomain: "job-progress-6ec66.firebaseapp.com",
  projectId: "job-progress-6ec66",
  storageBucket: "job-progress-6ec66.firebasestorage.app",
  messagingSenderId: "125750231891",
  appId: "1:125750231891:web:a03db57aa0b5fe226d97a6",
  measurementId: "G-V9DGF3C782"
};

// 3. Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- AUTHENTICATION LOGIC ---a

// Monitor if a staff member is logged in or out
onAuthStateChanged(auth, (user) => {
    const staffPortal = document.getElementById('staff-portal');
    const loginSection = document.getElementById('login-section');

    if (user) {
        staffPortal.classList.remove('hidden');
        loginSection.classList.add('hidden');
        loadAllJobs(); // Load data once logged in
    } else {
        staffPortal.classList.add('hidden');
        loginSection.classList.remove('hidden');
    }
});

window.login = async function() {
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;
    try {
        await signInWithEmailAndPassword(auth, email, pass);
        console.log("Logged in!");
    } catch (error) {
        alert("Login Failed: " + error.message);
    }
}

window.logout = function() {
    signOut(auth);
}

// --- STAFF DASHBOARD LOGIC ---

window.addOrUpdateJob = async function() {
    const name = document.getElementById('job-name').value;
    const phone = document.getElementById('cust-phone').value;
    const date = document.getElementById('exp-date').value;
    const status = document.getElementById('job-status').value;

    if(!name || !phone) return alert("Missing Info");

    try {
        await setDoc(doc(db, "jobs", phone), {
            name, phone, date, status,
            updatedAt: new Date()
        });
        alert("Progress Updated!");
        loadAllJobs();
    } catch (e) { alert("Error: " + e.message); }
}

async function loadAllJobs() {
    const querySnapshot = await getDocs(collection(db, "jobs"));
    const tbody = document.getElementById('job-list-body');
    tbody.innerHTML = '';
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        tbody.innerHTML += `
            <tr>
                <td>${data.phone}</td>
                <td>${data.name}</td>
                <td><b>${data.status}</b></td>
                <td>${data.date}</td>
                <td><button onclick="deleteJob('${data.phone}')">Delete</button></td>
            </tr>`;
    });
}

window.deleteJob = async function(phone) {
    if(confirm("Delete this job?")) {
        await deleteDoc(doc(db, "jobs", phone));
        loadAllJobs();
    }
}

// --- CUSTOMER PORTAL LOGIC ---

window.checkProgress = async function() {
    const searchPhone = document.getElementById('cust-phone-input').value;
    const docRef = doc(db, "jobs", searchPhone);
    const docSnap = await getDoc(docRef);
    const display = document.getElementById('status-display');

    if (docSnap.exists()) {
        const data = docSnap.data();
        display.classList.remove('hidden');
        document.getElementById('display-job-name').innerText = data.name;
        document.getElementById('display-status').innerText = data.status;
        document.getElementById('display-date').innerText = data.date;
    } else {
        alert("No job found for that number.");
    }
}