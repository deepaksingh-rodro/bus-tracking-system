# Complete Project Prompt

## Project Title

**College Bus Live Tracking System**

---

# 1. Project Overview

Build a **web-based live college bus tracking system** that allows students to see the **current location of the college bus in real time on a map**.

The system will use:

* **Frontend:** React.js (JavaScript)
* **Backend:** Node.js + Express
* **Database:** MongoDB
* **Maps:** Leaflet
* **Location Updates:** Polling (not WebSockets)

The goal is to allow:

* Drivers to send live GPS location of buses
* Students to view bus location without logging in
* Admin to manage drivers and buses

---

# 2. User Roles

The system has **two roles with authentication**.

## 1. Admin

The admin manages the system.

Admin capabilities:

* Login to admin dashboard
* Add drivers
* Assign buses to drivers
* View all buses and their locations
* Manage driver credentials

---

## 2. Driver

Drivers will update the location of the bus.

Driver capabilities:

* Login using credentials created by admin
* Start location sharing
* Send GPS location every few seconds

---

## 3. Public User (Students)

Students **do not need login**.

They can:

* Open the application
* See the live bus location on the map
* Track bus movement

---

# 3. System Architecture

High level architecture:

```
Driver Device
   |
   | GPS coordinates
   |
   v
Backend API (Node.js + Express)
   |
   | Store latest location
   |
   v
MongoDB Database
   |
   | Fetch every few seconds
   |
   v
React Frontend (Polling)
   |
   v
Map shows live bus location
```

---

# 4. Technology Stack

## Frontend

* React.js
* Axios
* React Router
* Leaflet 
* Tailwind CSS (optional)

---

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT authentication
* CORS
* dotenv

---

## Database

MongoDB will store:

* Users
* Drivers
* Buses
* Location data

---

# 5. Authentication Flow

The application will have a **login screen with role selection**.

User will select:

```
Login As:
1. Admin
2. Driver
```

Flow:

```
Login Page
   |
   | select role
   |
Enter username & password
   |
Backend verifies credentials
   |
JWT token generated
   |
Redirect to dashboard
```

---

# 6. Application Pages

## Public Pages (No Login Required)

### Home Page

Shows:

* Map
* Bus marker
* Bus information

Students can track bus in real time.

---

## Login Page

Features:

* Role selection
* Username field
* Password field
* Login button

---

## Admin Dashboard

Admin can:

* Add driver
* View drivers
* Assign bus
* Monitor buses on map

---

## Driver Dashboard

Driver can:

* Start tracking
* Share location
* Stop tracking

---

# 7. Database Design

## Users Collection

```
{
  _id
  username
  password
  role (admin / driver)
}
```

---

## Drivers Collection

```
{
  _id
  name
  username
  password
  assignedBus
}
```

---

## Buses Collection

```
{
  _id
  busNumber
  driverId
  latitude
  longitude
  lastUpdated
}
```

---

# 8. Backend API Design

## Authentication APIs

### Admin Login

```
POST /api/auth/admin-login
```

Body:

```
{
 "username": "",
 "password": ""
}
```

---

### Driver Login

```
POST /api/auth/driver-login
```

---

# Admin APIs

### Add Driver

```
POST /api/admin/add-driver
```

Body:

```
{
 name,
 username,
 password,
 busNumber
}
```

---

### Get All Drivers

```
GET /api/admin/drivers
```

---

### Get All Buses

```
GET /api/admin/buses
```

---

# Driver APIs

### Update Bus Location

Driver app will send location every **5 seconds**.

```
POST /api/driver/update-location
```

Body:

```
{
 busId,
 latitude,
 longitude
}
```

Backend updates bus location.

---

# Public APIs

Students will fetch bus location.

### Get Bus Location

```
GET /api/bus/location
```

Response:

```
{
 busNumber
 latitude
 longitude
 updatedAt
}
```

---

# 9. Polling Mechanism

Instead of WebSockets, the frontend will use **polling**.

React will request the backend every **5 seconds**.

Example:

```
setInterval(() => {
 fetchBusLocation();
}, 5000);
```

Flow:

```
React app
   |
   | GET request every 5 seconds
   |
Backend API
   |
   | returns latest location
   |
React updates marker on map
```

---

# 10. Map Integration

Map will show:

* Bus marker
* College location
* Bus movement

Libraries:

```
Leaflet + OpenStreetMap
```


# 11. Driver Location Collection

Driver device uses:

```
navigator.geolocation.getCurrentPosition()
```

Example:

```
navigator.geolocation.watchPosition(position => {
   sendLocation(position.coords.latitude, position.coords.longitude);
});
```

Location is sent to backend.

---

# 12. Folder Structure

## Backend

```
backend
│
├── controllers
├── models
├── routes
├── middleware
├── config
│
├── server.js
```

---

## Frontend

```
frontend
│
├── components
├── pages
│   ├── Home
│   ├── Login
│   ├── AdminDashboard
│   ├── DriverDashboard
│
├── services
├── App.js
```

---

# 13. Implementation Steps

## Step 1

Setup backend project

```
npm init
npm install express mongoose cors dotenv jsonwebtoken
```

---

## Step 2

Create MongoDB models

* User
* Driver
* Bus

---

## Step 3

Create authentication APIs

* Admin login
* Driver login

---

## Step 4

Create admin APIs

* Add driver
* Assign bus

---

## Step 5

Create driver APIs

* Update location

---

## Step 6

Create React frontend

Pages:

* Home
* Login
* Admin dashboard
* Driver dashboard

---

## Step 7

Integrate map

* Display bus marker
* Update location

---

## Step 8

Implement polling

```
setInterval(fetchBusLocation, 5000)
```

---

## Step 9

Test location updates

Driver moves → map updates.

---

# 14. Additional Features (Optional)

You can add:

* Estimated arrival time
* Multiple buses
* Bus stop markers
* Notifications when bus is near
* Route tracking

---

# 15. Security

* Password hashing using bcrypt
* JWT authentication
* Protected admin routes

---

# 16. Expected Output

Students can open the website and see:

* Bus moving on map
* Current bus location
* Last updated time

Admin can:

* Manage drivers
* Monitor buses

Drivers can:

* Share live location

---

# 17. Goal of the Project

This project demonstrates:

* Full stack development
* Real time data systems
* GPS location tracking
* REST API design
* Role based authentication

---

If you want, I can also give you **three extremely useful things for this project**:

1️⃣ **Full System Design Diagram (for judges presentation)**
2️⃣ **Exact MongoDB schema + backend code starter**
3️⃣ **Complete React frontend architecture**

These will make your project **look like a professional SDE-level system.**
