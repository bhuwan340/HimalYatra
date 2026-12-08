# HimalYatra 🇳🇵

**Explore Nepal. Discover More. Travel Smarter.**

HimalYatra is a web-based travel and tourism platform designed to make exploring Nepal easier. It helps users discover destinations, explore hotels and bus stops, view interactive maps, and plan personalized trips.

## Features

- Explore tourist destinations across Nepal.
- Discover hotels and bus stops.
- Interactive maps with location markers and navigation.
- User registration and authentication.
- User and admin dashboards.
- Reviews and ratings.
- Personalized trip planning.
- Search and filtering functionality.
- Password recovery through email OTP.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5 and CSS3
- Axios
- React Router
- Leaflet and OpenStreetMap

### Backend
- Node.js
- Express.js
- MySQL
- JWT Authentication
- REST API

## Project Structure

```text
HimalYatra/
├── Frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── Backend/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── package.json
│
├── HimalYatra.sql
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/bhuwan340/HimalYatra.git
cd HimalYatra
```

### 2. Set up the database

- Create a MySQL database named `HimalYatra`.
- Import `HimalYatra.sql` into the database.
- Configure your database connection settings in the backend environment file.

### 3. Set up the backend

```bash
cd Backend
npm install
npm start
```

Check the backend `package.json` for the available scripts and required environment variables.

### 4. Set up the frontend

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Environment Variables

Configure the required environment variables for both frontend and backend.

Do not commit actual credentials, API keys, JWT secrets, or private configuration files.

## Authentication and Roles

- **User:** Access travel discovery, maps, reviews, and trip-planning features.
- **Admin:** Manage platform resources through the administration dashboard.

## Future Improvements

- Enhanced trip recommendations.
- More tourism destinations and travel information.
- Improved mobile responsiveness.
- Additional travel-planning features.

## Author

**Bhuwan K.C.**

GitHub: [@bhuwan340](https://github.com/bhuwan340)

---

*Built as an engineering project focused on making travel planning across Nepal smarter and more accessible.*