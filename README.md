# Scalable Online Distributed Examination System

A distributed examination system with multi-server execution and NGINX load balancing.

## Prerequisites
- **Node.js**: Installed on your machine.
- **MongoDB**: Running locally or on a cloud cluster (update `backend/.env`).
- **NGINX**: For load balancing (optional for development, but required for the "Distributed" aspect).

---

## 1. Multi-Server Backend Setup

To run the examination system:

**Terminal 1 (Port 8000):**
```bash
cd backend
PORT=8000 node server.js
```

**Terminal 2 (Port 8001):**
```bash
cd backend
PORT=8001 node server.js
```

**Terminal 3 (Port 8002):**
```bash
cd backend
PORT=8002 node server.js
```

---

## 2. NGINX Load Balancer Setup

If you have NGINX installed (e.g., `brew install nginx` on macOS):
1. Copy the `nginx.conf` provided in the root to your NGINX config path (usually `/usr/local/etc/nginx/nginx.conf` or `/etc/nginx/nginx.conf`).
2. Update the `upstream` block if your IP or ports differ.
3. Restart NGINX: `nginx -s reload`.
4. Your application will now be load-balanced at `http://localhost`.

---

## 3. Frontend Setup

In another terminal:
```bash
cd frontend
npm run dev
```

---

## System Features
- **Load Balancing**: Distributed traffic across multiple instances to ensure stability.
- **Role-Based Access**: Separate flows for Students and Faculty.
- **JWT Authentication**: Secure sessions for both users.
- **Scalability**: Can handle high concurrency by spinning up more instances and adding them to NGINX.
