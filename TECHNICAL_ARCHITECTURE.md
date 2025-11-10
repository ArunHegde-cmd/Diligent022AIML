# E-commerce Website Technical Architecture Documentation

## System Overview
This document outlines the technical architecture of the lightweight e-commerce demonstration application. The application implements core e-commerce functionalities including product browsing, search, cart management, and user authentication.

## Technology Stack
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Node.js with Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **Data Storage**: File-based JSON storage
- **Password Security**: bcrypt for password hashing
- **Development Tools**: npm for package management

## Architecture Components

### 1. Frontend Architecture
- **Single Page Application (SPA)**
  - Pure JavaScript implementation without frameworks
  - Client-side routing and state management
  - Responsive design using CSS Grid and Flexbox

#### Key Frontend Components:
- Product Grid (`products` section)
- Search Bar (real-time filtering)
- Shopping Cart (slide-in panel)
- Product Details Modal
- Authentication Modal (login/register)

#### State Management:
- Local Storage for:
  - JWT tokens
  - User information
  - Guest cart data
- Runtime State:
  - Product catalog
  - Active user session
  - Cart contents

### 2. Backend Architecture
- **RESTful API Structure**
- **Stateless Authentication**
- **File-based Persistence**

#### API Endpoints:
1. Products:
   ```
   GET /api/products
   GET /api/products/:id
   ```

2. Authentication:
   ```
   POST /api/register
   POST /api/login
   ```

3. Cart Operations:
   ```
   GET /api/cart
   POST /api/cart
   POST /api/cart/add
   POST /api/cart/update
   POST /api/cart/remove
   ```

4. Checkout:
   ```
   POST /api/checkout
   POST /api/guest-checkout
   ```

### 3. Data Storage
- **Users**: `data/users.json`
  - Schema: `{ id, username, passwordHash }`
  - Passwords hashed using bcrypt

- **Carts**: `data/carts.json`
  - Schema: `{ userId: [{ id, name, price, image, qty }] }`
  - Per-user cart persistence

- **Products**: In-memory array
  - Schema: `{ id, name, price, description, image }`

### 4. Security Implementation
1. **Authentication**:
   - JWT-based token system
   - 7-day token expiration
   - Secure password hashing with bcrypt

2. **Authorization**:
   - Protected routes using middleware
   - Bearer token validation
   - Per-user cart isolation

3. **Data Protection**:
   - Password hashing
   - Token-based session management
   - Server-side cart validation

### 5. File Structure
```
/
├── data/
│   ├── users.json
│   └── carts.json
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── server.js
├── package.json
└── README.md
```

## Key Features
1. **Responsive Design**
   - Mobile-first approach
   - Fluid grid layouts
   - Touch-friendly interactions

2. **Real-time Search**
   - Client-side filtering
   - Instant results
   - Product name and description search

3. **Cart Management**
   - Guest cart (localStorage)
   - Authenticated cart (server-side)
   - Quantity management
   - Persistent storage

4. **User Authentication**
   - Registration with validation
   - Secure login
   - Token persistence
   - Session management

## Performance Considerations
1. **Frontend**:
   - Minimal dependencies
   - CSS optimization
   - Event delegation
   - Local storage caching

2. **Backend**:
   - Stateless architecture
   - File-based storage for simplicity
   - In-memory product catalog
   - Async operations

## Scalability Notes
The current implementation uses file-based storage which is suitable for demonstration purposes. For production:

1. **Recommended Upgrades**:
   - Replace file storage with a proper database (e.g., PostgreSQL)
   - Add proper error handling and logging
   - Implement rate limiting
   - Add input validation middleware
   - Set up proper CORS policies

2. **Security Enhancements**:
   - Implement HTTPS
   - Add CSP headers
   - Rate limit auth attempts
   - Add request validation
   - Implement proper session management

## Development and Deployment
1. **Local Development**:
   ```bash
   npm install
   node server.js
   ```

2. **Environment Requirements**:
   - Node.js 14+
   - npm 6+
   - Available port 3000

## Maintenance and Monitoring
Current monitoring capabilities:
- Console logging for checkouts
- Basic error reporting

Recommended additions for production:
- Error tracking service
- Performance monitoring
- User analytics
- Server health checks

## Future Improvements
1. **Technical Improvements**:
   - Database integration
   - User profiles
   - Order history
   - Product categories
   - Admin panel

2. **Feature Enhancements**:
   - Payment processing
   - Email notifications
   - Product reviews
   - Wish lists
   - Social sharing

## Version Information
- Current Version: 1.0.0
- Last Updated: November 10, 2025
- Status: Development/Demo