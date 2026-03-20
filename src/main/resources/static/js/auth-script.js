// Gestion des onglets
function switchTab(tabName) {
    // Masquer tous les tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Afficher le tab sélectionné
    document.getElementById(tabName + 'Tab').classList.add('active');
    document.getElementById(tabName + 'Btn').classList.add('active');
}

// Gestion du login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const messageDiv = document.getElementById('loginMessage');
        
        if (response.ok) {
            const user = await response.json();
            
            // Stocker l'utilisateur dans sessionStorage
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            
            // Afficher le message de succès
            messageDiv.className = 'message success';
            messageDiv.textContent = 'Connexion réussie! Redirection...';
            
            // Réinitialiser le formulaire
            document.getElementById('loginForm').reset();
            
            // Rediriger vers index.html après 500ms
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 500);
        } else {
            const error = await response.json();
            messageDiv.className = 'message error';
            messageDiv.textContent = error.message || 'Erreur lors de la connexion';
        }
    } catch (error) {
        const messageDiv = document.getElementById('loginMessage');
        messageDiv.className = 'message error';
        messageDiv.textContent = 'Erreur de connexion au serveur';
        console.error('Erreur:', error);
    }
});

// Gestion du register
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        email: document.getElementById('registerEmail').value,
        username: document.getElementById('registerUsername').value,
        password: document.getElementById('registerPassword').value,
        firstName: document.getElementById('registerFirstName').value,
        lastName: document.getElementById('registerLastName').value
    };
    
    // Validation côté client
    if (formData.password.length < 6) {
        const messageDiv = document.getElementById('registerMessage');
        messageDiv.className = 'message error';
        messageDiv.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
        return;
    }
    
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const messageDiv = document.getElementById('registerMessage');
        
        if (response.status === 201 || response.ok) {
            const user = await response.json();
            
            messageDiv.className = 'message success';
            messageDiv.textContent = 'Inscription réussie! Vous pouvez maintenant vous connecter.';
            
            // Réinitialiser le formulaire
            document.getElementById('registerForm').reset();
            
            // Retourner à l'onglet de connexion après 2 secondes
            setTimeout(() => {
                switchTab('login');
                document.getElementById('loginEmail').value = formData.email;
            }, 2000);
        } else {
            const error = await response.json();
            messageDiv.className = 'message error';
            messageDiv.textContent = error.message || 'Erreur lors de l\'inscription';
        }
    } catch (error) {
        const messageDiv = document.getElementById('registerMessage');
        messageDiv.className = 'message error';
        messageDiv.textContent = 'Erreur de connexion au serveur';
        console.error('Erreur:', error);
    }
});

// Afficher les infos utilisateur
function displayUserInfo(user) {
    const userInfo = document.getElementById('userInfo');
    userInfo.innerHTML = `
        <p><strong>ID:</strong> ${user.id}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Nom d'utilisateur:</strong> ${user.username}</p>
        <p><strong>Prénom:</strong> ${user.firstName}</p>
        <p><strong>Nom:</strong> ${user.lastName}</p>
        <p><strong>Statut:</strong> ${user.active ? 'Actif' : 'Désactivé'}</p>
        <p><strong>Date de création:</strong> ${new Date(user.createdAt).toLocaleString('fr-FR')}</p>
    `;
}

// Déconnexion
function logout() {
    sessionStorage.removeItem('currentUser');
    
    // Réafficher les tabs et réinitialiser
    document.querySelector('.tabs').style.display = 'flex';
    document.getElementById('loginTab').style.display = 'block';
    document.getElementById('registerTab').style.display = 'none';
    document.getElementById('userSection').style.display = 'none';
    
    // Réinitialiser les formulaires
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    
    // Retourner à l'onglet de connexion
    switchTab('login');
    
    // Afficher un message de déconnexion
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.className = 'message success';
    messageDiv.textContent = 'Déconnexion réussie';
    setTimeout(() => {
        messageDiv.className = 'message';
        messageDiv.textContent = '';
    }, 3000);
}

// Vérifier s'il y a un utilisateur connecté lors du chargement de la page
window.addEventListener('load', () => {
    const user = sessionStorage.getItem('currentUser');
    if (user) {
        const userData = JSON.parse(user);
        document.querySelector('.tabs').style.display = 'none';
        document.getElementById('loginTab').style.display = 'none';
        document.getElementById('registerTab').style.display = 'none';
        document.getElementById('userSection').style.display = 'block';
        displayUserInfo(userData);
    }
});
