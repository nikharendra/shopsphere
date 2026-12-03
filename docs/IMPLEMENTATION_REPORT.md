# ShopSphere – Full Stack E-Commerce Platform
## Implementation Report

**Developer:** Harendra Singh Yadav  
**GitHub Repository:** https://github.com/nikharendra/shopsphere  
**Live Frontend:** https://shopsphere-indol-gamma.vercel.app  
**Live Backend:** https://shopsphere-backend-gfhn.onrender.com  
**Backend Health Check:** https://shopsphere-backend-gfhn.onrender.com/api/health

---

## 1. Project Overview

ShopSphere is a full-stack e-commerce platform developed as part of a Full Stack Developer technical assessment.

The application provides product browsing, searching, filtering, user authentication, role-based access control, shopping cart, wishlist, order management, dashboards, product image uploads, and Razorpay payment integration.

The platform supports three roles:

- **Admin:** Manages platform products and views order information and dashboard statistics.
- **Sales Person:** Manages their own products and accesses relevant order information.
- **User:** Browses products, manages a cart and wishlist, and views personal orders.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay Test Mode |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

## 3. Features Implemented

### 3.1 Authentication and Role-Based Access Control

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization on protected backend routes.
- Access restrictions based on Admin, Sales Person, and User roles.

### 3.2 Product Management

- Product creation, updating, and deletion.
- Product image uploads using Cloudinary.
- Public product listing.
- Product search and filtering.
- Product details.
- Admin and Sales Person product ownership restrictions.

### 3.3 Product Browsing

- Product cards displaying images, names, prices, and descriptions.
- Search functionality.
- Category and other available filters.
- Individual product details.
- Responsive frontend interface.

### 3.4 Cart and Wishlist

- Add and remove products from the cart.
- Update cart quantities.
- Add and remove wishlist products.
- Retrieve cart and wishlist data after page refresh.
- Backend persistence for authenticated users.

### 3.5 Payment and Order Management

- Razorpay Test Mode integration.
- Backend checkout order creation.
- Payment signature verification.
- Order persistence after successful payment.
- Cart clearing after successful checkout.
- Order history and order detail endpoints.

**Payment limitation:** The Razorpay payment flow was successfully tested locally in Test Mode. However, the deployed Render checkout endpoint currently returns an `Access Denied` response from Razorpay. Therefore, the deployed checkout flow is not fully verified and requires further investigation.

### 3.6 Order History and Dashboards

- Order history for users.
- Order details.
- Admin order management view.
- Dashboard statistics including total orders, paid orders, pending orders, and revenue.
- Order status and payment status display.

## 4. Implementation Approach

The application was developed in separate frontend and backend directories.

The React frontend communicates with the Express backend through API requests. Express routes connect to controllers, which handle business logic and interact with MongoDB through Mongoose models.

JWT authentication protects private routes. Backend authorization middleware checks user roles and permissions before allowing restricted operations.

Cloudinary is used for product image storage. The database stores image URLs rather than image files.

The checkout implementation creates Razorpay orders from the backend and verifies payment signatures before recording successful payments.

## 5. Challenges Faced and Solutions

### 5.1 Authentication and Role Permissions

**Challenge:** Different user roles require different permissions.

**Solution:** Implemented JWT authentication and backend role-based middleware to restrict protected operations.

### 5.2 Product Image Management

**Challenge:** Product images need to be stored and accessed reliably.

**Solution:** Integrated Cloudinary for image uploads and stored the resulting image URLs in MongoDB.

### 5.3 Cart and Wishlist Persistence

**Challenge:** Shopping data should remain available after page refresh.

**Solution:** Connected frontend cart and wishlist functionality to authenticated backend APIs and persisted the data in MongoDB.

### 5.4 Payment Integration

**Challenge:** Payment processing requires backend order creation and payment verification.

**Solution:** Integrated Razorpay Test Mode, implemented backend checkout order creation and signature verification, and verified a successful local test payment.

**Remaining issue:** The deployed Razorpay checkout currently returns `Access Denied` from the payment provider.

### 5.5 Deployment

**Challenge:** The frontend and backend run on separate hosting platforms and require correct API and CORS configuration.

**Solution:** Deployed the frontend on Vercel and backend on Render, configured the frontend API URL and backend CORS origin, and verified the deployed application.

## 6. Testing and Verification

The following functionality was tested:

- User registration and login.
- Cart and wishlist persistence after refresh.
- Product listing and image display.
- Product search and filters.
- Product detail views.
- Add to cart and add to wishlist.
- Local Razorpay Test Mode payment.
- Cart clearing after successful local payment.
- Order persistence and payment status.
- Order history and order detail APIs.
- Dashboard statistics API.
- Deployed frontend and backend health check.

The deployed Razorpay checkout remains an outstanding verification item.

## 7. Pending Features and Known Limitations

1. Deployed Razorpay checkout requires further investigation because the provider currently returns `Access Denied`.
2. Dedicated Admin, Sales Person, and User assessment test accounts have not yet been created.
3. Test login credentials are therefore not included in this report.
4. Final end-to-end payment verification on the deployed application is pending.

## 8. Test Credentials

Dedicated assessment test accounts have not yet been created.

| Role | Test Account |
|---|---|
| Admin | Not created |
| Sales Person | Not created |
| User | Not created |

No credentials are provided because no dedicated test accounts have been prepared.

## 9. Deployment Links

- **Frontend:** https://shopsphere-indol-gamma.vercel.app
- **Backend:** https://shopsphere-backend-gfhn.onrender.com
- **Backend Health Check:** https://shopsphere-backend-gfhn.onrender.com/api/health
- **GitHub Repository:** https://github.com/nikharendra/shopsphere

## 10. Conclusion

ShopSphere implements the core functionality of a role-based full-stack e-commerce application. Authentication, product management, Cloudinary integration, product browsing, cart, wishlist, order management, dashboards, and local Razorpay Test Mode payment have been implemented and tested.

The frontend and backend are deployed successfully. The remaining work is to prepare dedicated assessment test accounts and resolve and verify the deployed Razorpay checkout limitation.
