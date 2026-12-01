
# ShopSphere – Role-Based E-Commerce Platform

ShopSphere is a role-based e-commerce application developed as part of a Full Stack Developer Internship assessment.

## Technology Stack

- **Frontend:** React, Vite, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** JWT, bcrypt
- **Image Uploads:** Cloudinary
- **Payments:** Razorpay
- **Deployment:** Vercel (Frontend), Render (Backend)

## User Roles

- **Admin:** Manage users, products, orders, and sales statistics.
- **Sales Person:** Manage their own products and view related orders.
- **User:** Browse products, manage wishlist and cart, and view order history.

## Project Structure

```text
shopsphere/
├── client/          # React frontend
├── server/          # Express backend
├── .env.example     # Environment variable template
├── .gitignore
└── README.md
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/nikharendra/shopsphere.git
cd shopsphere
```

### 2. Backend setup

```bash
cd server
npm install
npm run dev
```

Create `server/.env` using the variables listed in the root `.env.example`.

Backend URL: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Create `client/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

Frontend URL: `http://localhost:5173`

## Environment Variables

Refer to `.env.example` for the required configuration:

- MongoDB connection string
- JWT secret and expiration
- Frontend URL
- Cloudinary credentials
- Razorpay credentials
- Frontend API URL

Never commit actual `.env` files or secret credentials.

## Implementation Status

- [x] Initial project structure
- [x] React + Vite frontend setup
- [x] Express backend setup
- [x] Backend health-check endpoint
- [x] Frontend-to-backend connection
- [ ] Database models and relationships
- [ ] Authentication and role-based authorization
- [ ] Product CRUD and Cloudinary uploads
- [ ] Product listing, search, and filters
- [ ] Wishlist and shopping cart
- [ ] Razorpay payment integration
- [ ] Order history and dashboards
- [ ] Deployment and final testing

## Assessment Deliverables

- GitHub repository
- Live frontend and backend URLs
- README documentation
- Implementation report
