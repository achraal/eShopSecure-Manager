# eShopSecure-Manager

Application e-commerce distribuée basée sur une architecture microservices (**Spring Boot 4 / Spring Cloud** & **Angular 22**) sécurisée de bout en bout avec **Keycloak** (**OAuth2 / OpenID Connect**).

---

## Architecture du Projet

| Composant | Technologie | Port | Rôle |
| :--- | :--- | :---: | :--- |
| **Keycloak** | Keycloak IAM (Realm `emsi-realm`) | `8080` | Serveur d'autorisation & d'identité (OAuth2 / OIDC, JWT, RBAC, OTP) |
| **inventory-service** | Spring Boot 4.2, Spring Security Resource Server, H2 | `8087` | Microservice de gestion du catalogue produits (`/api/products`) |
| **order-service** | Spring Boot 4.2, OpenFeign, Springdoc OpenAPI, H2 | `8088` | Microservice de gestion des commandes (`/api/orders`) avec propagation JWT |
| **eShopSecure-Manager-Angular** | Angular 22, `keycloak-angular`, `keycloak-js`, Bootstrap 5 | `4200` | Interface web SPA avec authentification PKCE (`S256`) et contrôle d'accès par rôles |

### Fonctionnalités principales de sécurité
- **Authentification OAuth2 / OIDC** avec **PKCE (`S256`)** côté Angular et **Resource Server JWT** côté microservices.
- **Mapping personnalisé des rôles (`JwtAuthConverter`)** : extraction des autorités depuis `realm_access.roles` du JWT Keycloak.
- **Contrôle d'accès basé sur les rôles (RBAC)** :
  - `ADMIN` : accès aux produits (`products`).
  - `USER` : accès aux clients (`customers`), commandes (`orders`) et détails de commande (`order-details/:id`).
- **Propagation du token JWT inter-services** via `FeignInterceptor` entre `order-service` et `inventory-service`.
- **Authentification multi-facteurs (OTP)** et gestion de session (auto-refresh token & inactivité).

---

## Démarrage Rapide

### 1. Prérequis
- **Java 21+** & **Maven**
- **Node.js** & **npm**
- **Keycloak** démarré sur `http://localhost:8080` avec le realm `emsi-realm` (clients, rôles `USER`/`ADMIN`, utilisateurs configurés).

### 2. Lancer les microservices
```bash
# Terminal 1 - inventory-service (port 8087)
cd inventory-service
./mvnw spring-boot:run

# Terminal 2 - order-service (port 8088)
cd order-service
./mvnw spring-boot:run
```

### 3. Lancer le frontend Angular
```bash
# Terminal 3 - Angular (port 4200)
cd eShopSecure-Manager-Angular
npm install
npm start
```

---

## Partie 1 : Découverte & Tests Keycloak (`Keycloak-Test`)

Cette première partie couvre la prise en main de Keycloak : création de realm, configuration de client, gestion des rôles/utilisateurs, activation OTP, inspection des endpoints OpenID et tests des différents flux OAuth2 (`password`, `refresh_token`, `client_credentials`) sous Postman.

<details>
<summary>Afficher les captures d'écran de la Partie 1 (15 captures)</summary>

| Étape | Aperçu |
| :--- | :--- |
| **1. Console d'administration Keycloak** | ![Landing Keycloak](Keycloak-Test/screens/landing%20keycloak.png) |
| **2. Création d'un nouveau Realm** | ![New Realm Created](Keycloak-Test/screens/new%20realm%20created.png) |
| **3. Création d'un Client OIDC** | ![New Client](Keycloak-Test/screens/new%20client.png) |
| **4. Activation de l'autorisation sur le Client** | ![Adding Client Authorization](Keycloak-Test/screens/adding%20client%20authorization.png) |
| **5. Paramètres de connexion (Login Settings)** | ![Login Settings](Keycloak-Test/screens/login%20settings.png) |
| **6. Création des Rôles** | ![New Roles Created](Keycloak-Test/screens/new%20roles%20created.png) |
| **7. Création des Utilisateurs** | ![New Users](Keycloak-Test/screens/new%20users.png) |
| **8. Attribution des Rôles aux Utilisateurs** | ![Roles Assignments](Keycloak-Test/screens/roles%20assignements.png) |
| **9. Configuration OTP (2FA)** | ![OTP](Keycloak-Test/screens/OTP.png) |
| **10. Endpoint OpenID Connect** | ![OpenID Endpoint](Keycloak-Test/screens/openid%20endpoint.png) |
| **11. Test Postman — `grant_type=password`** | ![Postman Password](Keycloak-Test/screens/test%20postman%20grant_type%20password.png) |
| **12. Test Postman — `grant_type=refresh_token`** | ![Postman Refresh Token](Keycloak-Test/screens/test%20postman%20grant_type%20refresh_token.png) |
| **13. Test Postman — `grant_type=client_credentials`** | ![Postman Client Credentials](Keycloak-Test/screens/test%20postman%20grant_type%20client_credentials.png) |
| **14. Access Token JWT décodé** | ![Decoded Access Token](Keycloak-Test/screens/decoded%20access%20token.png) |
| **15. Refresh Token JWT décodé** | ![Refresh Token Decoded](Keycloak-Test/screens/refresh%20token%20decoded.png) |

</details>

---

## Partie 2 : Projet `eShopSecure-Manager` (`screens`)

Cette seconde partie présente la mise en œuvre complète du projet distribué : sécurisation des microservices Spring Boot, résolution des problèmes CORS / H2 / autorités JWT, communication inter-services via OpenFeign, documentation Swagger et intégration avec le frontend Angular.

### 2.1 Architecture, Keycloak & Base de données
<details>
<summary>Afficher les captures (12 captures)</summary>

| Étape | Aperçu |
| :--- | :--- |
| **Architecture de sécurité des microservices** | ![MS Auth](screens/ms%20auth.jpeg) |
| **Test initial `/api/products` sans sécurité** | ![No Security FindAll Products](screens/no%20security%20findAll%20products.png) |
| **Problème d'iframes sur la console H2** | ![H2 Iframes Rejection](screens/h2%20iframes%20rejection.png) |
| **Certificats JWK Keycloak (`emsi-realm`)** | ![Keycloak Certificates](screens/keycloak%20certificates.png) |
| **Création du Client dans Keycloak** | ![Client Creation Keycloak](screens/client%20creation%20keycloak.png) |
| **Création des Rôles (`ADMIN`, `USER`)** | ![Roles Creation](screens/roles%20creation.png) |
| **Création des Utilisateurs** | ![Users Creation](screens/users%20creation.png) |
| **Mapping de rôle — `user1`** | ![User1 Rolemapping](screens/user1%20rolemapping.png) |
| **Mapping de rôle — `user2`** | ![User2 Rolemapping](screens/user2%20rolemapping.png) |
| **Attribution du rôle `USER` par défaut** | ![Assigning User Role Default](screens/assigning%20user%20role%20default.png) |
| **Inscription d'un utilisateur** | ![User Register](screens/user%20register.png) |
| **Ajout de la double authentification (OTP)** | ![Adding OTP](screens/adding%20OTP.png) |

</details>

### 2.2 Sécurisation Spring Security, JWT & Tests Postman
<details>
<summary>Afficher les captures (12 captures)</summary>

| Étape | Aperçu |
| :--- | :--- |
| **Test Postman — `grant_type=password`** | ![Grant Type Password Postman](screens/grant_type%20password%20postman%20test.png) |
| **Test Postman — `grant_type=refresh_token`** | ![Grant Type Refresh Token Postman](screens/grant_type%20refresh_token%20postman%20test.png) |
| **Test Postman — `grant_type=client_credentials`** | ![Grant Type Client Credentials Postman](screens/grant_type%20client_credentials%20postman%20test.png) |
| **Requête HTTP Client (`grant_type=password`)** | ![HTTP Client Password](screens/http%20client%20grant_type%20password.png) |
| **Test d'authentification par Bearer Token** | ![Bearer Token Auth Test](screens/bearer%20token%20auth%20test.png) |
| **Endpoint `/api/auth` (`Authentication`)** | ![API Auth GetMapping](screens/api%20auth%20getmapping.png) |
| **Erreur 403 : décalage du mapping des autorités** | ![Authority Decalage 403](screens/authority%20decalage%20403%20problem%20.png) |
| **Solution : `JwtAuthConverter` pour les autorités** | ![JwtAuthConverter Solution](screens/jwtauthconverter%20solution%20for%20authorities.png) |
| **Test `@PreAuthorize` avec le rôle `ADMIN`** | ![PreAuthorize Admin](screens/pre%20authorize%20test%20admin.png) |
| **Test `@PreAuthorize` avec le rôle `USER`** | ![PreAuthorize User](screens/pre%20authorize%20role%20user%20test.png) |
| **Rejet `403` pour `user1` sur les produits** | ![User1 Rejection 403](screens/user1%20rejection%20403%20to%20prouducts.png) |
| **Accès autorisé aux produits pour `user2` (`ADMIN`)** | ![User2 Admin Access](screens/user2%20admin%20role%20access%20to%20products.png) |

</details>

### 2.3 Microservice `order-service`, OpenFeign & Swagger
<details>
<summary>Afficher les captures (9 captures)</summary>

| Étape | Aperçu |
| :--- | :--- |
| **Client OpenFeign `InventoryRestClient`** | ![InventoryRestClient OpenFeign](screens/inventoryRestClient%20get%20products%20with%20openfeign.png) |
| **Intercepteur JWT pour OpenFeign (`FeignInterceptor`)** | ![JWT Interceptor OpenFeign](screens/jwt%20interceptor%20in%20openfeign.png) |
| **Gestion des commandes (`Order`)** | ![Orders](screens/orders.png) |
| **Articles de commande (`ProductItem`)** | ![ProductItem](screens/productItem.png) |
| **Détails d'une commande (`OrderDetail`)** | ![OrderDetail](screens/orderDetail.png) |
| **Mises à jour & sérialisation `OrderDetails`** | ![Updates Serialization OrderDetails](screens/updates%20%2B%20serialization%20orderDetails.png) |
| **API REST `/api/orders`** | ![Orders REST API](screens/orders%20restapi.png) |
| **API REST `/api/orders/{id}`** | ![Order ID REST API](screens/order%20id%20restapi.png) |
| **Documentation Swagger / OpenAPI (`order-service`)** | ![Swagger Orders](screens/swagger%20orders.png) |

</details>

### 2.4 Frontend Angular & Intégration End-to-End
<details>
<summary>Afficher les captures (8 captures)</summary>

| Étape | Aperçu |
| :--- | :--- |
| **Affichage des produits avec CORS activé** | ![Products CORS Enabled](screens/products%20with%20cors%20enabled.png) |
| **Redirection Angular vers Keycloak** | ![Angular Redirection Keycloak](screens/angular%20redirection%20keycloack%20.png) |
| **Navbar : utilisateur connecté, Login & Logout** | ![Username Logged Login Logout](screens/adding%20userame%20logged%20%2B%20login%20%2B%20logout.png) |
| **Contexte `user1` : masquage des produits (`ADMIN`)** | ![Context User1 Dont See Products](screens/adding%20context%20user%201%20dont%20see%20products.png) |
| **En-têtes Bearer Keycloak & liste des produits** | ![Keycloak Headers and Products](screens/keycloack%20headers%20and%20products.png) |
| **Vue des commandes dans Angular** | ![Orders Angular](screens/orders%20angular.png) |
| **Consultation des commandes via Keycloak** | ![Orders Consulting via Keycloak](screens/orders%20consulting%20via%20keycloak.png) |
| **Politiques et règles d'autorisation** | ![Policies Auth](screens/policies%20auth.png) |

</details>
