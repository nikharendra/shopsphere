# ShopSphere – Role-Based E-Commerce Platform

ShopSphere is a full-stack, role-based e-commerce platform developed as part of a Full Stack Developer Internship assessment.

It supports product management, user authentication, role-based access, product search, wishlist, shopping cart, checkout integration, and order management.

## Live Deployment

- **Frontend:** https://shopsphere-indol-gamma.vercel.app
- **Backend:** https://shopsphere-backend-gfhn.onrender.com
- **Backend Health Check:** https://shopsphere-backend-gfhn.onrender.com/api/health
- **GitHub Repository:** https://github.com/nikharendra/shopsphere

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Image Uploads | Cloudinary |
| Payments | Razorpay Test Mode |
| Deployment | Vercel, Render |

## User Roles and Features

### Admin
- Manage products across the platform.
- Manage users and orders.
- View dashboard statistics and sales information.

### Sales Person
- Create and manage their own products.
- View orders containing their products.

### User
- Register and log in.
- Browse and search products.
- View product details.
- Add and remove wishlist items.
- Add and manage cart items.
- Access personal order history.

## Main Features

- JWT-based authentication and password hashing with bcrypt.
- Role-based authorization on backend routes.
- Product CRUD operations.
- Cloudinary image uploads.
- Product listing, search, and filtering.
- Wishlist and shopping cart.
- Razorpay payment integration.
- Payment signature verification.
- Order history and role-based dashboards.
- MongoDB-backed order and product data.

## Project Structure

```text
shopsphere/
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   └── server.js
├── .env.example
├── .gitignore
└── README.md
```
## Screenshots

### Product Listing
![Product Listing](docs/screenshots/01-product-listing.png)

### Cart and Wishlist
![Cart and Wishlist](docs/screenshots/02-cart-wishlist.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/03-admin-dashboard.png)

## Local Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or accessible MongoDB database
- Cloudinary account
- Razorpay Test Mode credentials (for payment testing)

### 1. Clone the repository

```bash
git clone https://github.com/nikharendra/shopsphere.git
cd shopsphere
```

### 2. Configure the backend

```powershell
cd server
npm install
```

Create `server/.env` using the root `.env.example` as a reference and provide your own credentials.

Start the backend:

```powershell
npm run dev
```

Backend local URL: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### 3. Configure the frontend

Open another terminal:

```powershell
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm run dev
```

Frontend local URL: `http://localhost:5173`

### 4. Production build

From the `client` directory:

```powershell
npm run build
```

## Environment Variables

Refer to the root `.env.example` for the required backend configuration.

The application uses environment variables for:

- MongoDB connection.
- JWT authentication and expiration.
- Frontend origin.
- Cloudinary credentials.
- Razorpay Test Mode credentials.

The frontend uses:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit actual `.env` files, API secrets, or database credentials.

## Testing and Verification

The following functionality has been manually verified:

- User registration and login.
- Product listing, search, filters, and details.
- Add to cart and add to wishlist.
- Cart and wishlist persistence after refresh.
- Order history and order details.
- Dashboard statistics.
- Local Razorpay Test Mode payment flow.
- Backend health-check endpoint.
- Frontend production build.

## Payment Integration Status

Razorpay Test Mode integration is implemented, including backend order creation, payment signature verification, order persistence, and cart clearing after successful payment.

The local Test Mode payment flow was verified successfully.

**Known deployment limitation:** The deployed checkout currently receives an `Access Denied` response from the Razorpay API. This issue remains under investigation. The deployed payment flow should therefore not be considered fully verified.

## Implementation Status

- [x] Project setup and GitHub repository.
- [x] Database models and relationships.
- [x] Authentication and role-based authorization.
- [x] Product CRUD and Cloudinary integration.
- [x] Product listing, search, and filtering.
- [x] Wishlist and shopping cart.
- [x] Razorpay integration and local Test Mode verification.
- [x] Order history and role-based dashboards.
- [x] Git branches, commits, and pull requests.
- [x] Frontend and backend deployment.
- [ ] Resolve deployed Razorpay checkout limitation.
- [x] Final submission screenshots and documentation.

## Assessment Deliverables

- GitHub source code repository.
- Live frontend and backend deployments.
- Project documentation.
- Implementation and testing details.
- Screenshots of completed application features.
## Assessment Test Accounts
Dedicated Admin, Sales Person, and User assessment accounts have not been created.
Therefore, test login credentials are currently unavailable.
