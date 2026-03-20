// Gestion du profil utilisateur et du sidebar

document.addEventListener('DOMContentLoaded', () => {
    // Vérifier si l'utilisateur est connecté
    const currentUser = sessionStorage.getItem('currentUser');
    
    if (!currentUser) {
        // Rediriger vers auth.html si pas connecté
        window.location.href = '/auth.html';
        return;
    }
    
    const user = JSON.parse(currentUser);
    initializeUserProfile(user);
});

function initializeUserProfile(user) {
    // Créer le profil rond en haut à droite
    const profileHTML = `
        <div class="user-profile-container">
            <button class="profile-button" id="profileBtn" title="Profil utilisateur">
                ${user.firstName[0]}${user.lastName[0]}
            </button>
        </div>
    `;
    
    // Insérer après le header de la page
    const header = document.querySelector('h1') || document.querySelector('.dashboard-header');
    if (header) {
        const profileDiv = document.createElement('div');
        profileDiv.innerHTML = profileHTML;
        header.parentElement.insertBefore(profileDiv, header.nextSibling);
    }
    
    // Créer l'overlay
    const overlayHTML = `
        <div class="sidebar-overlay" id="sidebarOverlay"></div>
    `;
    
    // Créer le sidebar
    const sidebarHTML = `
        <div class="user-sidebar" id="userSidebar">
            <div class="sidebar-header">
                <div class="sidebar-avatar">${user.firstName[0]}${user.lastName[0]}</div>
                <div class="sidebar-user-info">
                    <div class="sidebar-user-name">${user.firstName} ${user.lastName}</div>
                    <div class="sidebar-user-email">${user.email}</div>
                </div>
                <button class="sidebar-close" id="closeSidebar">✕</button>
            </div>
            
            <div class="sidebar-content">
                <div class="profile-details">
                    <div class="detail-row">
                        <span class="detail-label">Nom d'utilisateur:</span>
                        <span class="detail-value">${user.username}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Statut:</span>
                        <span class="detail-value">${user.active ? '✅ Actif' : '❌ Désactivé'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">ID:</span>
                        <span class="detail-value">${user.id}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Depuis:</span>
                        <span class="detail-value">${new Date(user.createdAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
            </div>
            
            <div class="sidebar-footer">
                <button class="btn-edit" id="editProfileBtn">✏️ Modifier</button>
                <button class="btn-delete" id="deleteAccountBtn">🗑️ Supprimer</button>
                <button class="btn-logout" id="logoutBtn">🚪 Déconnexion</button>
            </div>
        </div>
    `;
    
    // Ajouter une modale pour éditer le profil
    const modalHTML = `
        <div class="edit-profile-modal" id="editProfileModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Modifier le profil</h2>
                    <button class="modal-close" id="closeEditModal">✕</button>
                </div>
                <form id="editProfileForm" class="modal-form">
                    <div class="form-group">
                        <label for="editFirstName">Prénom:</label>
                        <input type="text" id="editFirstName" name="firstName" required>
                    </div>
                    <div class="form-group">
                        <label for="editLastName">Nom:</label>
                        <input type="text" id="editLastName" name="lastName" required>
                    </div>
                    <div class="form-group">
                        <label for="editEmail">Email:</label>
                        <input type="email" id="editEmail" name="email" required>
                    </div>
                    <div class="modal-message" id="editMessage"></div>
                    <div class="modal-buttons">
                        <button type="submit" class="btn-save">💾 Enregistrer</button>
                        <button type="button" class="btn-cancel" id="cancelEditModal">Annuler</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    // Insérer la modale dans le body
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.insertBefore(modalDiv.firstElementChild, document.body.firstChild);
    
    // Insérer l'overlay et le sidebar
    const overlayDiv = document.createElement('div');
    overlayDiv.innerHTML = overlayHTML;
    document.body.insertBefore(overlayDiv.firstElementChild, document.body.firstChild);
    
    const sidebarDiv = document.createElement('div');
    sidebarDiv.innerHTML = sidebarHTML;
    document.body.insertBefore(sidebarDiv.firstElementChild, document.body.firstChild);
    
    // Ajouter les event listeners
    const profileBtn = document.getElementById('profileBtn');
    const closeSidebarBtn = document.getElementById('closeSidebar');
    const logoutBtn = document.getElementById('logoutBtn');
    const editProfileBtn = document.getElementById('editProfileBtn');
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    const sidebar = document.getElementById('userSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const editModal = document.getElementById('editProfileModal');
    const closeEditModalBtn = document.getElementById('closeEditModal');
    const cancelEditModalBtn = document.getElementById('cancelEditModal');
    const editProfileForm = document.getElementById('editProfileForm');
    
    // Afficher le sidebar au clic sur le profil
    profileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    });
    
    // Fermer le sidebar
    closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });
    
    // Fermer le sidebar en cliquant sur l'overlay
    overlay.addEventListener('click', () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });
    
    // Fermer le sidebar quand on clique en dehors (sur le fond)
    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !profileBtn.contains(e.target)) {
            if (sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
            }
        }
    });
    
    // Bouton Modifier le profil
    editProfileBtn.addEventListener('click', () => {
        // Pré-remplir le formulaire
        document.getElementById('editFirstName').value = user.firstName;
        document.getElementById('editLastName').value = user.lastName;
        document.getElementById('editEmail').value = user.email;
        
        // Afficher la modale
        editModal.classList.add('active');
    });
    
    // Fermer la modale
    closeEditModalBtn.addEventListener('click', () => {
        editModal.classList.remove('active');
    });
    
    cancelEditModalBtn.addEventListener('click', () => {
        editModal.classList.remove('active');
    });
    
    // Soumettre le formulaire de modification
    editProfileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const updateData = {
            firstName: document.getElementById('editFirstName').value,
            lastName: document.getElementById('editLastName').value,
            email: document.getElementById('editEmail').value
        };
        
        try {
            const response = await fetch(`/api/auth/user/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
            
            const messageDiv = document.getElementById('editMessage');
            
            if (response.ok) {
                const updatedUser = await response.json();
                
                // Mettre à jour les données en sessionStorage
                sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
                user = updatedUser;
                
                messageDiv.className = 'modal-message success';
                messageDiv.textContent = 'Profil mis à jour avec succès!';
                
                // Fermer la modale et mettre à jour l'affichage
                setTimeout(() => {
                    editModal.classList.remove('active');
                    // Recharger la page pour mettre à jour l'affichage
                    location.reload();
                }, 1500);
            } else {
                const error = await response.json();
                messageDiv.className = 'modal-message error';
                messageDiv.textContent = error.message || 'Erreur lors de la mise à jour';
            }
        } catch (error) {
            const messageDiv = document.getElementById('editMessage');
            messageDiv.className = 'modal-message error';
            messageDiv.textContent = 'Erreur de connexion au serveur';
            console.error('Erreur:', error);
        }
    });
    
    // Bouton Supprimer le compte
    deleteAccountBtn.addEventListener('click', () => {
        if (confirm('⚠️ Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
            if (confirm('Confirmation finale: Votre compte et toutes vos données seront supprimés définitivement.')) {
                deleteUserAccount();
            }
        }
    });
    
    // Déconnexion
    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('currentUser');
        window.location.href = '/auth.html';
    });
    
    // Fonction de suppression du compte
    async function deleteUserAccount() {
        try {
            const response = await fetch(`/api/auth/user/${user.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });
            
            if (response.ok) {
                sessionStorage.removeItem('currentUser');
                alert('Votre compte a été supprimé avec succès.');
                window.location.href = '/auth.html';
            } else {
                const error = await response.json();
                alert('Erreur: ' + (error.message || 'Impossible de supprimer le compte'));
            }
        } catch (error) {
            alert('Erreur de connexion au serveur');
            console.error('Erreur:', error);
        }
    }
}
