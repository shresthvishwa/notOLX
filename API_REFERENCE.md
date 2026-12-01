# 📖 notoLX — REST API Reference Documentation

> **Campus Marketplace Backend for Thapar Institute of Engineering & Technology (TIET)**  
> **Target Domain:** `@thapar.edu`  
> **Content-Type:** `application/json`

---

## 🔗 Live Service / Repository Links
- **GitHub Repository:** [https://github.com/shresthvishwa/notOLX](https://github.com/shresthvishwa/notOLX)
- **API Documentation (Markdown):** [https://github.com/shresthvishwa/notOLX/blob/main/API_REFERENCE.md](https://github.com/shresthvishwa/notOLX/blob/main/API_REFERENCE.md)
- **OpenAPI 3.0 Specification (JSON):** [https://github.com/shresthvishwa/notOLX/blob/main/public/openapi.json](https://github.com/shresthvishwa/notOLX/blob/main/public/openapi.json)
- **Live Deployed OpenAPI Endpoint:** `https://<your-deployed-domain>/openapi.json`
- **Base Endpoint:** `http://localhost:5000` (Local Node/Express Server) / Vercel/AWS Production Deployment

---

## 📌 Endpoint Summary Matrix

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check & server status | No |
| `POST` | `/api/auth/login` | Student login & domain verification (`@thapar.edu`) | `@thapar.edu` email |
| `GET` | `/api/listings` | Fetch, filter & smart-search campus listings | No |
| `POST` | `/api/listings` | Post a new item for sale | Enforces `seller_id` |
| `PUT` | `/api/listings/:id` | Update listing or change status (`available`/`reserved`/`sold`) | Seller ownership |
| `DELETE` | `/api/listings/:id` | Delete an item from the marketplace | Seller ownership |
| `GET` | `/api/conversations` | Retrieve all active campus conversations | No |
| `GET` | `/api/conversations/:userId` | Get conversations specific to a student | Student ID |
| `POST` | `/api/conversations` | Initialize a chat thread between buyer and seller | Buyer & Seller ID |
| `POST` | `/api/messages` | Send message/offer with deduplication (`client_msg_id`) | Sender ID |
| `POST` | `/api/reviews` | Submit peer feedback & star ratings after a deal | Reviewer ID |
| `GET` | `/api/item-requests` | List active student item requests ("Wanted" board) | No |
| `POST` | `/api/item-requests` | Post an item request (budget, location, needed item) | Requester details |
| `PUT` | `/api/item-requests/:id` | Update an existing item request | Requester ownership |
| `DELETE` | `/api/item-requests/:id` | Cancel/delete an item request | Requester ownership |
| `POST` | `/api/notify-request-created` | Send student email confirmation on new request | `@thapar.edu` email |
| `POST` | `/api/notify-request-match` | Send email alert when a matching item is posted | `@thapar.edu` email |
| `GET` | `/api/test-email` | Verify SMTP email service connectivity | No |

---

## 1. System Endpoints

### `GET /api/health`
Checks server uptime, health status, and university domain configuration.

* **Response (200 OK):**
```json
{
  "status": "ok",
  "server": "notoLX Thapar Campus Backend",
  "university": "Thapar Institute of Engineering & Technology (@thapar.edu)",
  "port": 5000,
  "timestamp": "2026-11-28T16:20:00.000Z"
}
```

---

## 2. Authentication Endpoint

### `POST /api/auth/login`
Authenticates a user and verifies their `@thapar.edu` domain. If the user does not exist in the database, a new verified student profile is provisioned on the fly.

* **Request Body:**
```json
{
  "email": "nishchay.goyal@thapar.edu"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "usr_1732812000000",
    "email": "nishchay.goyal@thapar.edu",
    "full_name": "Nishchay Goyal",
    "college_name": "Thapar Institute of Engineering & Technology",
    "college_id": "TU-4821",
    "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=nishchay.goyal",
    "dorm_block": "Hostel B",
    "major": "Engineering Student",
    "rating_avg": 5.0,
    "rating_count": 0,
    "verified": true
  }
}
```
* **Error Response (400 Bad Request):**
```json
{
  "error": "Access Denied: Only @thapar.edu email accounts are permitted."
}
```

---

## 3. Marketplace Listings Endpoints

### `GET /api/listings`
Fetches marketplace listings with optional query filtering and smart search.

* **Query Parameters:**
  * `category` *(optional)*: e.g. `calculators`, `cycles`, `textbooks`, `all`
  * `condition` *(optional)*: `Like New`, `Excellent`, `Good`, `Fair`
  * `maxPrice` *(optional)*: numeric cap (e.g. `1500`)
  * `search` *(optional)*: text search query
* **Success Response (200 OK):**
```json
{
  "count": 1,
  "listings": [
    {
      "id": "prod_101",
      "seller_id": "usr_2",
      "title": "Casio FX-991EX Classwiz Calculator",
      "description": "Essential non-programmable calculator for engineering maths.",
      "price": 650.0,
      "original_price": 1400.0,
      "category": "calculators",
      "condition": "Like New",
      "images": ["https://images.unsplash.com/..."],
      "campus_location": "Hostel M / COS Canteen",
      "status": "available",
      "views_count": 42,
      "created_at": "2026-11-20T10:00:00.000Z"
    }
  ]
}
```

---

### `POST /api/listings`
Creates a new listing. Enforces authentication by verifying `seller_id`.

* **Request Body:**
```json
{
  "seller_id": "usr_1732812000000",
  "title": "Hero Sprint 21-Speed Gear Bicycle",
  "description": "Great cycle with heavy lock and front basket. Ideal for campus commutes.",
  "price": 3200,
  "original_price": 6500,
  "category": "cycles",
  "condition": "Good",
  "images": ["https://images.unsplash.com/..."],
  "campus_location": "Hostel B / Main Gate 1"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "listing": {
    "id": "prod_1732813500000",
    "seller_id": "usr_1732812000000",
    "title": "Hero Sprint 21-Speed Gear Bicycle",
    "price": 3200,
    "status": "available",
    "created_at": "2026-11-28T16:25:00.000Z"
  }
}
```
* **Error Response (401 Unauthorized):**
```json
{
  "error": "Authentication required. Missing seller_id for listing creation."
}
```

---

### `PUT /api/listings/:id`
Updates listing details or deal status (`available`, `reserved`, `sold`).

* **Request Body:**
```json
{
  "status": "sold"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "listing": {
    "id": "prod_101",
    "status": "sold"
  }
}
```

---

### `DELETE /api/listings/:id`
Deletes a listing from the marketplace.

* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Listing deleted successfully."
}
```

---

## 4. Chat & Messaging Endpoints

### `GET /api/conversations/:userId`
Retrieves all conversation threads where the student is either the buyer or seller.

* **Success Response (200 OK):**
```json
{
  "count": 1,
  "conversations": [
    {
      "id": "conv_1",
      "product_id": "prod_101",
      "buyer_id": "usr_1",
      "seller_id": "usr_2",
      "last_message": "Can we meet at COS Canteen?",
      "updated_at": "2026-11-28T16:00:00.000Z",
      "messages": []
    }
  ]
}
```

---

### `POST /api/messages`
Sends a message or price counter-offer within an active conversation thread. Includes client-side deduplication (`client_msg_id`).

* **Request Body:**
```json
{
  "conversation_id": "conv_1",
  "sender_id": "usr_1",
  "receiver_id": "usr_2",
  "content": "Hi! Would you accept ₹600 for a quick pickup at COS?",
  "offer_price": 600,
  "meetup_spot": "COS Canteen",
  "client_msg_id": "msg_1732814000000_abc12"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "message": {
    "id": "msg_1732814000000_abc12",
    "sender_id": "usr_1",
    "receiver_id": "usr_2",
    "content": "Hi! Would you accept ₹600 for a quick pickup at COS?",
    "offer_price": 600,
    "meetup_spot": "COS Canteen",
    "status": "sent",
    "created_at": "2026-11-28T16:26:00.000Z"
  }
}
```

---

## 5. Peer Reviews & Rating Endpoint

### `POST /api/reviews`
Submits verified student feedback and rating after a deal concludes.

* **Request Body:**
```json
{
  "product_id": "prod_101",
  "reviewer_id": "usr_1",
  "reviewee_id": "usr_2",
  "rating": 5,
  "comment": "Punctual meetup at COS Canteen. Item in great shape!",
  "tags": ["Punctual", "Fair Price", "Item as Described"]
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "review": {
    "id": "rev_1732815000000",
    "product_id": "prod_101",
    "rating": 5,
    "created_at": "2026-11-28T16:30:00.000Z"
  }
}
```

---

## 6. Campus Item Requests ("Wanted / In Search Of") Endpoints

### `GET /api/item-requests`
Fetches all active student requests for items they are looking to buy.

* **Success Response (200 OK):**
```json
{
  "count": 1,
  "requests": [
    {
      "id": "req_101",
      "requester_id": "usr_1",
      "requester_name": "Shresth Vishwakarma",
      "requester_email": "shresth.vishwakarma@thapar.edu",
      "item_name": "Engineering Drawing Kit / Mini Drafter",
      "category": "tech",
      "max_budget": 500.0,
      "description": "Urgent requirement for ED lab sessions.",
      "campus_location": "Hostel J / Engineering Block",
      "status": "active",
      "created_at": "2026-11-28T12:00:00.000Z"
    }
  ]
}
```

---

### `POST /api/item-requests`
Submits a new request for an item needed on campus.

* **Request Body:**
```json
{
  "requester_id": "usr_1732812000000",
  "requester_name": "Nishchay Goyal",
  "requester_email": "nishchay.goyal@thapar.edu",
  "item_name": "Data Structures & Algorithms in C++ (Weiss)",
  "category": "textbooks",
  "max_budget": 350,
  "description": "Need the 4th edition for 3rd semester exam prep.",
  "campus_location": "Hostel B / Central Library"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "request": {
    "id": "req_1732816000000",
    "requester_id": "usr_1732812000000",
    "item_name": "Data Structures & Algorithms in C++ (Weiss)",
    "status": "active",
    "created_at": "2026-11-28T16:35:00.000Z"
  }
}
```

---

### `DELETE /api/item-requests/:id`
Deletes or fulfills an existing item request.

* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Item request deleted successfully."
}
```

---

## 7. Automated Email Notification Endpoints

### `POST /api/notify-request-created`
Dispatches an automatic confirmation email to the student when their item request is submitted.

* **Request Body:**
```json
{
  "requester_email": "nishchay.goyal@thapar.edu",
  "requester_name": "Nishchay Goyal",
  "item_name": "Casio FX-991EX Calculator",
  "max_budget": 700,
  "campus_location": "Hostel B"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Confirmation email dispatched to requester."
}
```

---

### `POST /api/notify-request-match`
Sends an instant email alert to a requester when another student posts an item matching what they are looking for.

* **Request Body:**
```json
{
  "requester_email": "nishchay.goyal@thapar.edu",
  "requester_name": "Nishchay Goyal",
  "item_name": "Casio FX-991EX Calculator",
  "listing": {
    "id": "prod_101",
    "title": "Casio FX-991EX Classwiz Calculator",
    "price": 650,
    "campus_location": "Hostel M / COS Canteen"
  }
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Matching listing notification sent."
}
```

---

### `GET /api/test-email`
Verifies the SMTP transporter status and configuration health.

* **Success Response (200 OK):**
```json
{
  "configured": true,
  "ready": true,
  "service": "nodemailer / SMTP",
  "message": "Email service ready to dispatch campus alerts"
}
```
