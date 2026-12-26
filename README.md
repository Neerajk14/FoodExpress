# 🍔 FoodExpress – Food Delivery Platform

FoodExpress is a full-stack food delivery platform that connects customers, restaurants, and delivery partners. It provides a seamless experience for ordering food, managing restaurants, processing orders, and handling deliveries.

## 🚀 Features

### 👤 Customer
- User registration and login with JWT authentication.
- Browse restaurants and explore food menus.
- Search restaurants and food items.
- Add items to cart and place orders.
- Manage delivery addresses.
- View order history and order details.
- Manage wishlist.

### 🏪 Restaurant Owner
- Restaurant dashboard.
- Manage food categories.
- Add, update, and delete food items.
- Manage incoming customer orders.
- Update order status.
- Manage restaurant availability.

### 🛵 Delivery Partner
- Delivery partner dashboard.
- View available delivery requests.
- Accept delivery requests.
- Manage active deliveries.
- View delivery history.
- Location-based delivery support.

### 🛡️ Admin
- Admin dashboard.
- View pending restaurant registrations.
- Approve restaurants.
- View pending delivery partners.
- Verify delivery partners.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- Context API
- Lucide React
- Shadcn UI

### Backend
- ASP.NET Core Web API
- C#
- Entity Framework Core
- REST APIs
- JWT Authentication
- Role-Based Authorization

### Database
- PostgreSQL

### Tools
- Git & GitHub
- Postman
- Visual Studio Code
- Render

## 📁 Project Structure

```text
FoodExpress/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── restaurant/
│   │   │   ├── delivery/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Model/
│   ├── data/
│   ├── Program.cs
│   └── backend.csproj
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_REPOSITORY_URL
cd FoodExpress
```

### 2. Backend Setup

Navigate to backend:

```bash
cd backend
```

Restore dependencies:

```bash
dotnet restore
```

Configure your database connection and JWT settings.

Apply database migrations:

```bash
dotnet ef database update
```

Run backend:

```bash
dotnet run
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_BASE_URL=http://localhost:5000/api
```

Replace the URL with your actual backend API URL.

Start frontend:

```bash
npm run dev
```

## 🔐 Environment Configuration

Configure the following settings securely:

**Backend**
- PostgreSQL connection string
- JWT Secret Key
- JWT Issuer and Audience
- Cloudinary credentials (if configured)

**Frontend**

```env
VITE_BASE_URL=YOUR_BACKEND_API_URL
```

Never commit actual passwords, API keys, or secret credentials to GitHub.

## 🔑 Authentication & Authorization

FoodExpress uses JWT-based authentication and role-based authorization.

Supported roles:

- Customer
- RestaurantOwner
- DeliveryPartner
- Admin

Protected API endpoints ensure that users can access only the resources permitted for their roles.

## 🌐 Deployment

Deployment configuration:

- Frontend: Vercel / Render
- Backend: Render Web Service
- Database: PostgreSQL

Set production environment variables and configure CORS to allow requests from the deployed frontend.

## 🔮 Future Enhancements

- Online payment gateway integration.
- Real-time order tracking.
- Push notifications.
- Order analytics and revenue reports.
- Customer reviews and ratings.
- Advanced admin analytics dashboard.

## 👨‍💻 Author

**Neeraj Patel**

B.Tech Computer Science Student

---

⭐ If you find this project useful, consider giving it a star!
