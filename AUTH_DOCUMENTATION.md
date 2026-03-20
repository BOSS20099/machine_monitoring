# Documentation - Authentification et Autorisation

## Vue d'ensemble

L'application inclut maintenant un système d'authentification complet avec fonctionnalités de login et register. Les mots de passe sont hachés de manière sécurisée avec BCrypt.

## Architecture

### Entités
- **User** : Entité JPA qui représente un utilisateur. Hibernate crée automatiquement la table `users` avec les champs:
  - `id` : Identifiant unique (BIGINT, clé primaire, auto-incrémentée)
  - `email` : Email unique (VARCHAR 100)
  - `username` : Nom d'utilisateur unique (VARCHAR 50)
  - `password` : Mot de passe haché (TEXT)
  - `first_name` : Prénom (VARCHAR 100)
  - `last_name` : Nom (VARCHAR 100)
  - `active` : Statut du compte (BOOLEAN, par défaut TRUE)
  - `created_at` : Date de création (TIMESTAMP)
  - `updated_at` : Date de modification (TIMESTAMP)

### Tables créées automatiquement par Hibernate

Lors du démarrage de l'application avec `spring.jpa.hibernate.ddl-auto=create-drop`, Hibernate crée automatiquement:
- Table `users` avec tous les champs nécessaires
- Index unique sur `email` et `username`

### Composants

1. **AuthService/AuthServiceImpl** : Service métier pour l'authentification
2. **AuthController** : Endpoints REST pour login et register
3. **UserRepository** : Repository JPA pour accéder à la base de données
4. **SecurityConfig** : Configuration Spring Security pour le hachage BCrypt des mots de passe

## Endpoints REST

### 1. Inscription (Register)
**URL**: `/api/auth/register`
**Méthode**: POST
**Content-Type**: application/json

**Corps de la requête** (RequestBody):
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Réponse (Succès - 201 Created)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "active": true,
  "createdAt": "2024-03-12T10:30:00"
}
```

**Réponses d'erreur**:
- **400 Bad Request** : Données manquantes ou invalides
  ```json
  {
    "message": "L'email est requis"
  }
  ```
- **400 Bad Request** : Email déjà utilisé
  ```json
  {
    "message": "Un utilisateur avec cet email existe déjà"
  }
  ```
- **400 Bad Request** : Username déjà utilisé
  ```json
  {
    "message": "Ce nom d'utilisateur est déjà pris"
  }
  ```
- **400 Bad Request** : Mot de passe trop court
  ```json
  {
    "message": "Le mot de passe doit contenir au moins 6 caractères"
  }
  ```

**Validations côté serveur**:
- Email: Requis, unique
- Username: Requis, unique
- Password: Minimum 6 caractères, haché en BCrypt
- FirstName: Requis
- LastName: Requis

### 2. Connexion (Login)
**URL**: `/api/auth/login`
**Méthode**: POST
**Content-Type**: application/json

**Corps de la requête**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Réponse (Succès - 200 OK)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "active": true,
  "createdAt": "2024-03-12T10:30:00"
}
```

**Réponses d'erreur**:
- **400 Bad Request** : Email ou mot de passe manquant
- **401 Unauthorized** : Email ou mot de passe incorrect
  ```json
  {
    "message": "Email ou mot de passe incorrect"
  }
  ```
- **401 Unauthorized** : Compte désactivé
  ```json
  {
    "message": "Ce compte est désactivé"
  }
  ```

### 3. Récupérer les infos utilisateur
**URL**: `/api/auth/user/{id}`
**Méthode**: GET

**Réponse (Succès - 200 OK)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "active": true,
  "createdAt": "2024-03-12T10:30:00"
}
```

**Réponse d'erreur**:
- **404 Not Found** : Utilisateur non trouvé

## Utilisateurs par défaut créés au démarrage

L'application crée automatiquement deux utilisateurs de test au premier démarrage:

### Utilisateur Administrateur
- **Email**: admin@monitoring.com
- **Username**: admin
- **Password**: admin123456
- **Prénom**: Administrateur
- **Nom**: Système

### Utilisateur Test
- **Email**: test@monitoring.com
- **Username**: testuser
- **Password**: test123456
- **Prénom**: Test
- **Nom**: User

## Configuration Hibernate

La configuration automatique est activée dans `application.properties`:
```properties
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

Cette configuration:
- `create-drop` : Crée les tables au démarrage et les supprime à l'arrêt (développement)
- `show-sql` : Affiche les requêtes SQL dans les logs
- `dialect` : Utilise le dialecte MySQL 8

## Sécurité

### Hachage des mots de passe
- Tous les mots de passe sont hachés avec **BCrypt** avant stockage
- Impossible de récupérer le mot de passe original quand mot de passe oublié
- Recommandation: Implémenter un système de réinitialisation de mot de passe via email

### Validations
- Les emails et usernames sont uniques
- Les emails sont validés (format)
- Les mots de passe minimum 6 caractères
- Le compte peut être désactivé (`active = false`)

## Exemples d'utilisation

### Avec cURL

**Inscription**:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "username": "john",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Connexion**:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Récupérer utilisateur**:
```bash
curl -X GET http://localhost:8080/api/auth/user/1
```

### Avec JavaScript/Fetch

```javascript
// Inscription
async function register() {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'john@example.com',
      username: 'john',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe'
    })
  });
  const user = await response.json();
  console.log(user);
}

// Connexion
async function login() {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'john@example.com',
      password: 'password123'
    })
  });
  const user = await response.json();
  console.log(user);
  // Stocker l'ID utilisateur dans sessionStorage pour les requêtes futures
  sessionStorage.setItem('userId', user.id);
}
```

## Améliorations futures recommandées

1. **JWT Tokens**: Implémenter JWT pour les sessions stateless
2. **Email Verification**: Envoyer un email de confirmation lors de l'inscription
3. **Password Reset**: Ajouter une fonctionnalité "Mot de passe oublié"
4. **Rate Limiting**: Limiter le nombre de tentatives de login
5. **Two-Factor Authentication**: Implémenter l'authentification à deux facteurs
6. **Session Management**: Tracker les sessions actives de l'utilisateur
7. **Audit Logging**: Logger toutes les opérations d'authentification
8. **HTTPS**: S'assurer que l'application fonctionne en HTTPS en production

## Dépannage

### Erreur "Utilisateur déjà existant"
- Vérifiez que l'email n'existe pas (case-insensitive)
- Ou utilisez un nouvel email pour l'inscription

### Erreur "Mot de passe incorrect"
- Vérifiez que le mot de passe est correct (sensible à la casse)
- Les espaces au début/fin ne sont pas supprimés

### Pas de table "users" créée
- Vérifiez que `spring.jpa.hibernate.ddl-auto` est défini à `create-drop` ou `create` ou `update`
- Consultez les logs pour les erreurs Hibernate

## Références

- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [Spring Data JPA Documentation](https://spring.io/projects/spring-data-jpa)
- [BCrypt Algorithm](https://en.wikipedia.org/wiki/Bcrypt)
- [Jakarta Persistence API](https://jakarta.ee/specifications/persistence/)
