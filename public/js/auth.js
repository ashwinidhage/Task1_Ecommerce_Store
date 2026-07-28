// Auth Page Handlers
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (data.success) {
      localStorage.setItem('alpha_user', JSON.stringify(data.user));
      alert("Welcome back, " + data.user.name + "!");
      window.location.href = 'index.html';
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert("Connection error. Ensure your Node server is running.");
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    if (data.success) {
      alert(data.message);
      window.location.href = 'login.html';
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert("Connection error. Ensure your Node server is running.");
  }
}
