# Guide de démarrage - Machine Monitoring avec Authentification

## Prérequis

- **MySQL 8.0+** : Base de données
- **Java 17+** : JDK installé
- **Maven 3.6+** : Outil de build
- **Git** : Contrôle de version (optionnel)

## Configuration de la base de données

### 1. Créer la base de données MySQL

```bash
mysql -u root -p
```

```sql
-- Créer la base de données
CREATE DATABASE monitoring CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Vérifier que la base est créée
SHOW DATABASES;
```

### 2. Vérifier la configuration dans `application.properties`

Le fichier `src/main/resources/application.properties` contient:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/monitoring?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
```

Ajustez le nom d'utilisateur et le mot de passe si nécessaire.

## Démarrage de l'application

### Avec Maven

```bash
# À partir du répertoire du projet
mvn spring-boot:run
```

L'application démarre sur `http://localhost:8080`

### Avec l'IDE (Spring Tool Suite)

1. Cliquez droit sur le projet
2. Sélectionnez `Run As` > `Spring Boot App`

### Construction d'un JAR

```bash
mvn clean package
java -jar target/machine-monitoring-1.0.0.jar
```

## Accès à l'application

### Interface web
- **Page principale**: http://localhost:8080/
- **Authentification**: http://localhost:8080/auth.html
- **Dashboard**: http://localhost:8080/dashboard.html

### API REST

#### Endpoints d'authentification

**Inscription**:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "user",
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
    "email": "admin@monitoring.com",
    "password": "admin123456"
  }'
```

**Récupérer utilisateur**:
```bash
curl http://localhost:8080/api/auth/user/1
```

### Utilisateurs par défaut

L'application crée automatiquement deux utilisateurs au démarrage:

| Email | Mot de passe | Rôle |
|-------|-----------|------|
| admin@monitoring.com | admin123456 | Administrateur |
| test@monitoring.com | test123456 | Utilisateur Test |

## Fichiers créés/modifiés

### Nouveaux fichiers

**Entités**:
- `src/main/java/com/example/monitoring/model/User.java` - Entité utilisateur

**Repositories**:
- `src/main/java/com/example/monitoring/repository/UserRepository.java` - Repository pour User

**Services**:
- `src/main/java/com/example/monitoring/service/AuthService.java` - Interface de service
- `src/main/java/com/example/monitoring/service/AuthServiceImpl.java` - Implémentation du service

**Controllers**:
- `src/main/java/com/example/monitoring/controller/AuthController.java` - Endpoints REST

**DTOs**:
- `src/main/java/com/example/monitoring/dto/LoginDTO.java`
- `src/main/java/com/example/monitoring/dto/RegisterDTO.java`
- `src/main/java/com/example/monitoring/dto/UserResponseDTO.java`

**Configuration**:
- `src/main/java/com/example/monitoring/config/SecurityConfig.java` - Configuration Spring Security

**Pages HTML**:
- `src/main/resources/static/auth.html` - Interface d'authentification

**Styles CSS**:
- `src/main/resources/static/css/auth-style.css` - Styles pour l'auth

**JavaScript**:
- `src/main/resources/static/js/auth-script.js` - Logique de l'interface auth

**Documentation**:
- `AUTH_DOCUMENTATION.md` - Documentation complète des endpoints
- `SETUP.md` - Ce fichier

### Fichiers modifiés

**Maven**:
- `pom.xml` - Ajout de la dépendance Spring Security

**DataInitializer**:
- `src/main/java/com/example/monitoring/DataInitializer.java` - Ajout des utilisateurs par défaut

## Structure de la base de données

### Table `users` (créée automatiquement par Hibernate)

```sql
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Dépannage

### Erreur: "Access denied for user 'root'@'localhost'"
```
Solution: Vérifier le mot de passe MySQL dans application.properties
```

### Erreur: "Unknown database 'monitoring'"
```sql
-- Créer la base manuellement:
CREATE DATABASE monitoring;
```

### Les utilisateurs par défaut ne sont pas créés
- Vérifier les logs au démarrage
- S'assurer que la base de données est accessible
- Vérifier que `spring.jpa.hibernate.ddl-auto=create-drop` est configuré

### Erreur 401 lors du login
- Vérifier que l'email est correct
- Vérifier que le mot de passe est correct (case-sensitive)
- Vérifier que l'utilisateur existe avec: `SELECT * FROM users;`

### Erreur CORS
- Les headers CORS sont automatiquement configurés
- Si le problème persiste, vérifier `SecurityConfig.java`

## Améliorations futures proposées

1. **JWT Tokens**: Implémenter les JWT pour les sessions stateless
2. **Email Verification**: Ajouter la vérification d'email lors de l'inscription
3. **Password Reset**: Fonctionnalité "Mot de passe oublié"
4. **Rate Limiting**: Limiter les tentatives de login
5. **Two-Factor Auth**: Authentification à deux facteurs
6. **Audit Logging**: Logger les actions de connexion/déconnexion
7. **User Roles**: Ajouter un système de rôles (Admin, User, etc.)
8. **Session Management**: Tracker les sessions actives

## Documentation complète

Consultez [AUTH_DOCUMENTATION.md](AUTH_DOCUMENTATION.md) pour:
- La documentation détaillée de l'API
- Tous les codes d'erreur
- Des exemples avec cURL et JavaScript
- Les configurations Hibernate

## Logs utiles

Pour voir les logs Hibernate et SQL:
```properties
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

## Contacts et support

Pour toute question sur l'authentification, consultez les commentaires dans le code ou la documentation API.
