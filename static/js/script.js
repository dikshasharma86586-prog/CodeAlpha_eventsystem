const app = document.getElementById('app');
const authNav = document.getElementById('auth-nav');

function getToken() {
    return localStorage.getItem('accessToken');
}

function setAuthNav() {
    if (getToken()) {
        authNav.innerHTML = `
            <a class="btn btn-outline-light btn-sm" href="#" onclick="logout(event)">Logout</a>
        `;
    } else {
        authNav.innerHTML = `
            <a class="btn btn-outline-light btn-sm" href="#" onclick="showLogin(event)">Login</a>
            <a class="btn btn-light btn-sm" href="#" onclick="showRegister(event)">Register</a>
        `;
    }
}

function renderHome() {
    app.innerHTML = `
        <div class="hero p-5 mb-4">
            <h1 class="display-6 fw-bold">Manage events and registrations with ease</h1>
            <p class="lead">Create, discover, and join events in a secure and modern platform.</p>
            <button class="btn btn-light" onclick="loadEvents()">Browse Events</button>
        </div>
        <div class="row">
            <div class="col-md-6">
                <div class="card shadow-sm h-100">
                    <div class="card-body">
                        <h5 class="card-title">For Attendees</h5>
                        <p class="card-text">Register for events, manage your bookings, and keep track of your plans.</p>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card shadow-sm h-100">
                    <div class="card-body">
                        <h5 class="card-title">For Organizers</h5>
                        <p class="card-text">Create events, set capacities, and monitor registrations through the admin panel.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function buildEventCard(event) {
    return `
        <div class="col-md-4">
            <div class="card shadow-sm h-100">
                <div class="card-body">
                    <h5 class="card-title">${event.title}</h5>
                    <p class="card-text mb-1"><strong>Venue:</strong> ${event.venue}</p>
                    <p class="card-text mb-1"><strong>Date:</strong> ${event.event_date}</p>
                    <p class="card-text mb-1"><strong>Seats:</strong> ${event.available_seats}</p>
                    <button class="btn btn-primary mt-3" onclick="viewEvent(${event.id})">View Details</button>
                </div>
            </div>
        </div>
    `;
}

async function loadEvents() {
    const response = await fetch('/api/events/');
    const data = await response.json();
    app.innerHTML = `
        <h2 class="section-title">Events</h2>
        <div class="row g-4">
            ${data.map(buildEventCard).join('')}
        </div>
    `;
}

async function viewEvent(id) {
    const response = await fetch(`/api/events/${id}/`);
    const event = await response.json();
    app.innerHTML = `
        <div class="card shadow-sm p-4">
            <h2>${event.title}</h2>
            <p>${event.description}</p>
            <p><strong>Category:</strong> ${event.category}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Organizer:</strong> ${event.organizer}</p>
            <p><strong>Date:</strong> ${event.event_date}</p>
            <p><strong>Start:</strong> ${event.start_time}</p>
            <p><strong>End:</strong> ${event.end_time}</p>
            <p><strong>Seats Left:</strong> ${event.available_seats}</p>
            ${getToken() ? `<button class="btn btn-success" onclick="registerForEvent(${event.id})">Register</button>` : '<p class="text-muted">Please log in to register.</p>'}
        </div>
    `;
}

async function registerForEvent(id) {
    const response = await fetch('/api/register-event/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ event_id: id })
    });
    const data = await response.json();
    alert(data.message || data.detail || 'Done');
    if (response.ok) {
        await loadEvents();
    }
}

function showLogin(event) {
    event.preventDefault();
    app.innerHTML = `
        <div class="card shadow-sm p-4 mx-auto" style="max-width: 480px;">
            <h3>Login</h3>
            <form id="login-form">
                <div class="mb-3"><input class="form-control" name="username" placeholder="Username" required></div>
                <div class="mb-3"><input class="form-control" name="password" type="password" placeholder="Password" required></div>
                <button class="btn btn-primary w-100">Login</button>
            </form>
        </div>
    `;
    document.getElementById('login-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const response = await fetch('/api/login/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: formData.get('username'), password: formData.get('password') })
        });
        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('accessToken', data.access);
            setAuthNav();
            renderHome();
        } else {
            alert(data.detail || 'Login failed');
        }
    });
}

function showRegister(event) {
    event.preventDefault();
    app.innerHTML = `
        <div class="card shadow-sm p-4 mx-auto" style="max-width: 480px;">
            <h3>Register</h3>
            <form id="register-form">
                <div class="mb-3"><input class="form-control" name="username" placeholder="Username" required></div>
                <div class="mb-3"><input class="form-control" name="email" type="email" placeholder="Email" required></div>
                <div class="mb-3"><input class="form-control" name="password" type="password" placeholder="Password" required></div>
                <div class="mb-3"><input class="form-control" name="password2" type="password" placeholder="Confirm Password" required></div>
                <button class="btn btn-success w-100">Create Account</button>
            </form>
        </div>
    `;
    document.getElementById('register-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const response = await fetch('/api/register/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: formData.get('username'),
                email: formData.get('email'),
                password: formData.get('password'),
                password2: formData.get('password2')
            })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Account created. Please log in.');
            showLogin({ preventDefault() {} });
        } else {
            alert(data.detail || JSON.stringify(data));
        }
    });
}

async function logout(event) {
    event.preventDefault();
    const response = await fetch('/api/logout/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    if (response.ok) {
        localStorage.removeItem('accessToken');
        setAuthNav();
        renderHome();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    setAuthNav();
    renderHome();
});
