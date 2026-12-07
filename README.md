# DropOfHope 

A centralized administration dashboard for managing the DropOfHope blood donation platform.

DropOfHope connects blood donors, patients, volunteers, organizations, doctors, and people who want to contribute to blood donation initiatives. The Admin Panel provides a centralized interface to manage these activities and their submitted applications.

---

![Admin](screenshot/admin/screencapture-localhost-5174-blood-requests-2026-12-04-20_31_07.png)
![Admin](screenshot/admin/screencapture-localhost-5174-camps-2026-12-04-20_31_20.png)
![Admin](screenshot/admin/screencapture-localhost-5174-dashboard-2026-12-04-20_30_52.png)
![Admin](screenshot/admin/screencapture-localhost-5174-doctors-2026-12-04-20_31_37.png)

![Admin](screenshot/admin/screencapture-localhost-5174-donations-2026-12-04-20_31_46.png)
![Admin](screenshot/admin/screencapture-localhost-5174-donors-2026-12-04-20_30_07.png)
![Admin](screenshot/admin/screencapture-localhost-5174-login-2026-12-04-20_32_57.png)
![Admin](screenshot/admin/screencapture-localhost-5174-members-2026-12-04-20_31_28.png)
![Admin](screenshot/admin/screencapture-localhost-5174-settings-2026-12-04-20_31_53.png)


![Admin](screenshot/website/screencapture-localhost-5173-2026-12-04-20_18_20.png)
![Admin](screenshot/website/screencapture-localhost-5173-about-2026-12-04-20_19_07.png)
![Admin](screenshot/website/screencapture-localhost-5173-blog-2026-12-04-20_20_13.png)
![Admin](screenshot/website/screencapture-localhost-5173-camp-registration-2026-12-04-20_18_50.png)

![Admin](screenshot/website/screencapture-localhost-5173-donate-2026-12-04-20_21_24.png)
![Admin](screenshot/website/screencapture-localhost-5173-donate-2026-12-04-20_21_45.png)
![Admin](screenshot/website/screencapture-localhost-5173-donor-registration-2026-12-04-20_18_38.png)
![Admin](screenshot/website/screencapture-localhost-5173-download-certificate-2026-12-04-20_23_33.png)
![Admin](screenshot/website/screencapture-localhost-5173-download-certificate-2026-12-04-20_23_54.png)


![Admin](screenshot/website/screencapture-localhost-5173-find-doctor-2026-12-04-20_22_59.png)
![Admin](screenshot/website/screencapture-localhost-5173-gallery-2026-12-04-20_21_10.png)
![Admin](screenshot/website/screencapture-localhost-5173-join-member-2026-12-04-20_22_39.png)
![Admin](screenshot/website/screencapture-localhost-5173-organize-camp-2026-12-04-20_24_10.png)
![Admin](screenshot/website/screencapture-localhost-5173-privacy-2026-12-04-20_24_42.png)

![Admin](screenshot/website/screencapture-localhost-5173-request-blood-2026-12-04-20_22_10.png)
![Admin](screenshot/website/screencapture-localhost-5173-terms-2026-12-04-20_25_17.png)




## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Architecture](#project-architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Project](#running-the-project)
- [API Integration](#api-integration)
- [Admin Modules](#admin-modules)
- [Authentication and Security](#authentication-and-security)
- [Development Notes](#development-notes)
- [Future Enhancements](#future-enhancements)

---

## Project Overview

**Project Name:** DropOfHope Admin Panel  
**Project Type:** Web-based Administration Dashboard  
**Frontend:** React + Vite  
**Backend:** Node.js + Express.js  
**Database:** MongoDB Atlas  
**API Architecture:** REST API

The Admin Panel communicates with the DropOfHope Backend API to manage platform data.

It is designed to provide administrators with an organized interface for reviewing applications, managing records, monitoring donation activities, and maintaining administrative account security.

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Zod
- JSON Web Token (JWT)

---

## Features

### 1. Admin Authentication

- Admin login
- Protected routes
- JWT-based authentication
- Admin session management
- Logout functionality
- Change password
- Admin profile information

### 2. Dashboard

- Centralized administrative dashboard
- Overview of platform activities
- Summary statistics
- Quick access to management modules

### 3. Donor Management

- View registered donors
- Search donor records
- Filter donor information
- View donor details
- Approve or reject donor applications
- Delete donor records

### 4. Blood Request Management

- View blood requests
- Search patient and request information
- Filter requests by blood group, district, status, and urgency
- View complete request details
- Update request status
- Delete blood requests

**Supported request statuses:**
- Pending
- Verified
- Fulfilled
- Rejected
- Cancelled

### 5. Camp Management

- View blood camp applications
- Search camp information
- View organization and contact details
- Review camp schedules and locations
- Approve or reject applications
- Delete camp records

### 6. Member Management

- View membership applications
- Search member information
- Filter membership records
- View member details
- Review membership types and volunteer interests
- Approve or reject applications
- Delete member records

**Membership types:**
- Volunteer
- Associate
- Life

### 7. Doctor Management

- View doctor applications
- Search doctors
- Filter by specialty and district
- View professional information
- Review registration details
- Approve or reject doctor applications
- Delete doctor records

### 8. Donation Management

- View donation confirmations
- Search by confirmation ID, name, mobile number, email, and UTR
- Filter donations by status
- View donation details
- Verify or reject donations
- Delete donation records

**Supported donation statuses:**
- Pending
- Verified
- Rejected

**Important:** A donation must be independently verified against the official bank or payment account statement before marking it as verified. A submitted UTR alone is not proof of successful payment.

### 9. Account Settings

- View admin profile information
- View account role
- View last login information
- Change admin password
- Password visibility controls
- Form validation and error handling

---

## Project Architecture

The DropOfHope platform uses separate frontend applications connected to a shared backend API.

| Application | Technology | Development Port |
|---|---|---|
| Public Website | Vue + Tailwind CSS | 5173 |
| Admin Panel | React + Vite | 5174 |
| Backend API | Node.js + Express.js | 5000 |
| Database | MongoDB Atlas | Cloud |

### Architecture Flow

```text
                 DropOfHope Platform
                         |
             +-----------+-----------+
             |                       |
       Public Website           Admin Panel
        Vue + Tailwind           React + Vite
             |                       |
             +-----------+-----------+
                         |
                    REST API
                Node.js + Express
                         |
                    Mongoose
                         |
                   MongoDB Atlas
```

Both frontend applications communicate with the same backend API server.

---

## Prerequisites

Make sure the following tools are installed:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account
- Git
- Visual Studio Code or another code editor

---

## Installation

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd DropOfHope
```

The repository URL and directory name should be replaced with the actual values used in your project.

### 2. Install Backend Dependencies

Navigate to the backend directory:

```bash
cd dropofhope-backend
```

Install dependencies:

```bash
npm install
```

### 3. Install Admin Frontend Dependencies

Navigate to the Admin Frontend directory:

```bash
cd path-to-admin-frontend
```

Install dependencies:

```bash
npm install
```

Replace the directory path with the actual Admin Frontend folder name.

---

## Environment Configuration

Create a `.env` file in the backend root directory.

Configure the required environment variables according to the backend configuration:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_secure_jwt_secret
```

Use the exact variable names expected by the backend source code if they differ from this example.

Do not commit `.env` files or expose database credentials, JWT secrets, or other sensitive configuration.

---

## Running the Project

### Start Backend Server

From the `dropofhope-backend` directory:

```bash
npm run dev
```

The backend API should run at:

```text
http://localhost:5000
```

### Start Admin Frontend

From the Admin Frontend directory:

```bash
npm run dev
```

The Admin Panel should be available at:

```text
http://localhost:5174
```

### Start Public Frontend

From the Public Website directory:

```bash
npm run dev
```

The Public Website should be available at:

```text
http://localhost:5173
```

The development ports depend on the Vite configuration.

---

## API Integration

The Admin Panel communicates with the backend through REST API endpoints.

**Base API URL:**

```
