# E-commerce Architecture Diagrams

## 1. High-Level System Architecture
```mermaid
graph TB
    Client[Browser Client]
    Server[Express Server]
    Auth[Auth Service]
    Products[Product Service]
    Cart[Cart Service]
    Storage[(File Storage)]

    Client --1. HTTP Requests--> Server
    Server --2. Route--> Auth
    Server --3. Route--> Products
    Server --4. Route--> Cart
    Auth --5. Read/Write--> Storage
    Cart --6. Read/Write--> Storage
    
    subgraph Frontend
        Client
    end
    
    subgraph Backend Services
        Server
        Auth
        Products
        Cart
    end
    
    subgraph Persistence
        Storage
    end
```

## 2. Authentication Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant A as Auth Service
    participant D as Storage

    C->>S: POST /api/register
    S->>A: Validate & Hash Password
    A->>D: Save User
    D-->>A: Confirm Save
    A->>S: Generate JWT
    S-->>C: Return Token & User Info

    Note over C,S: Login Flow
    C->>S: POST /api/login
    S->>A: Validate Credentials
    A->>D: Fetch User
    D-->>A: User Data
    A->>S: Generate JWT
    S-->>C: Return Token & User Info
```

## 3. Shopping Cart Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant A as Auth Middleware
    participant Cart as Cart Service
    participant D as Storage

    Note over C,S: Authenticated Cart Flow
    C->>S: GET /api/cart
    S->>A: Validate Token
    A->>Cart: Get User Cart
    Cart->>D: Read Cart Data
    D-->>Cart: Cart Items
    Cart-->>S: Cart Data
    S-->>C: User's Cart

    Note over C,S: Add to Cart
    C->>S: POST /api/cart/add
    S->>A: Validate Token
    A->>Cart: Add Item
    Cart->>D: Update Cart
    D-->>Cart: Confirm
    Cart-->>S: Updated Cart
    S-->>C: New Cart State
```

## 4. Component Architecture
```
+------------------------+
|      Client Browser    |
+------------------------+
| - index.html          |
| - app.js             |
| - styles.css         |
+------------------------+
           ↕
           HTTP
           ↕
+------------------------+
|     Express Server     |
+------------------------+
|                        |
|   +----------------+   |
|   | Auth Service   |   |
|   +----------------+   |
|                        |
|   +----------------+   |
|   |Product Service |   |
|   +----------------+   |
|                        |
|   +----------------+   |
|   | Cart Service   |   |
|   +----------------+   |
|                        |
+------------------------+
           ↕
           I/O
           ↕
+------------------------+
|    File Storage        |
| +------------------+   |
| |   users.json     |   |
| +------------------+   |
| |   carts.json     |   |
| +------------------+   |
+------------------------+
```

## 5. Data Flow Diagram
```mermaid
graph TD
    User[User/Browser]
    FE[Frontend App]
    API[API Layer]
    Auth[Auth Service]
    Cart[Cart Service]
    Prod[Product Service]
    Store[(File Storage)]

    User --> |1. User Action| FE
    FE --> |2. API Call| API
    API --> |3a. Verify Token| Auth
    API --> |3b. Get Products| Prod
    API --> |3c. Manage Cart| Cart
    Auth --> |4a. Read/Write| Store
    Cart --> |4b. Read/Write| Store
    Store --> |5. Data| API
    API --> |6. Response| FE
    FE --> |7. Update UI| User

    classDef frontend fill:#f9f,stroke:#333,stroke-width:2px
    classDef backend fill:#bbf,stroke:#333,stroke-width:2px
    classDef storage fill:#bfb,stroke:#333,stroke-width:2px
    
    class User,FE frontend
    class API,Auth,Cart,Prod backend
    class Store storage
```

## 6. State Management
```mermaid
stateDiagram-v2
    [*] --> Guest
    Guest --> LoggedIn: Login/Register
    LoggedIn --> Guest: Logout
    
    state Guest {
        [*] --> BrowsingGuest
        BrowsingGuest --> GuestCart: Add to Cart
        GuestCart --> GuestCheckout: Checkout
        GuestCheckout --> [*]: Complete Order
    }
    
    state LoggedIn {
        [*] --> BrowsingAuth
        BrowsingAuth --> ServerCart: Add to Cart
        ServerCart --> AuthCheckout: Checkout
        AuthCheckout --> [*]: Complete Order
    }
```

Note: These diagrams are in Mermaid format and can be viewed in GitHub or any Mermaid-compatible Markdown viewer. They provide visual representations of:
1. High-level system architecture
2. Authentication flow
3. Shopping cart interactions
4. Component architecture
5. Data flow through the system
6. State management

The diagrams help visualize:
- System components and their interactions
- Data flow between frontend and backend
- Authentication and authorization processes
- Cart management flows
- State transitions in the application