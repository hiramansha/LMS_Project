# MERN LMS

A full-stack Learning Management System built with **Node.js, Express, MongoDB, Redis, Cloudinary**, and a modern client app—featuring OTP verification, JWT/RBAC auth, course management, orders, notifications, and admin analytics.

## Prerequisites
- **Node.js 20.6+** and **MongoDB** (local or Atlas URI in `server/.env`)

## Quick Start
- **Backend:** `cd server && npm install && npm start`
- **Frontend:** `cd client && npm install && npm run dev`
- **App URL:** http://localhost:5173

## Default Credentials & Roles
- **Admin:** `admin@lms.com` / `admin123` *(change default credentials and `JWT_SECRET` in `server/.env` before first run)*
- **Teacher:** Sign up first, then have an admin update the role.
