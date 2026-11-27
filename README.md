# AURA | AI-Powered Virtual Closet & Fashion Intelligence Platform

[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.0-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=three.js&logoColor=white)](https://threejs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose_AI-0078D4?logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **AURA** transforms personal wardrobe management into an intelligent, AI-driven digital fashion platform combining biometric computer vision, climate-aware outfit ranking, 3D parametric avatars, travel packing capsules, closet analytics, and modern fashion e-commerce.

---

## Table of Contents
- [System Architecture](#system-architecture)
- [Module Status & Implementation Progress](#module-status--implementation-progress)
- [Visual Gallery & Working Screenshots](#visual-gallery--working-screenshots)
- [Virtual Try-On: Current Limitations, Root Causes & Future Roadmap](#virtual-try-on-current-limitations-root-causes--future-roadmap)
- [The 12 Core Modules](#the-12-core-modules)
- [Database Architecture (16 Collections)](#database-architecture-16-collections)
- [REST API Specification](#rest-api-specification)
- [Quick Start & Local Setup](#quick-start--local-setup)
- [Automated Testing](#automated-testing)
- [Production Deployment](#production-deployment)
- [Resume-Worthy Engineering Highlights](#resume-worthy-engineering-highlights)
- [License](#license)

---

## System Architecture

```mermaid
graph TD
    Client["React 19 + Vite Frontend (TailwindCSS + Framer Motion)"]
    Server["Express.js 5 + Node.js REST API"]
    MediaPipe["MediaPipe Pose Landmarker Engine (Client CV)"]
    ThreeJS["Three.js / React Three Fiber (3D Avatar Engine)"]
    MongoDB["MongoDB Atlas (16 Collections)"]
    Cloudinary["Cloudinary Media CDN"]
    Sharp["Sharp Image Preprocessor & Color Extractor"]
    WeatherAPI["Open-Meteo & Climate Client"]
    EmailService["Nodemailer & OTP Verification Engine"]
    GenAI["Generative AI Virtual Try-On Pipeline (R&D)"]

    Client -->|REST Endpoints & JWT| Server
    Client -->|Real-Time Pose Inference| MediaPipe
    Client -->|WebGL 3D Rendering| ThreeJS
    Server -->|Mongoose Schemas & Indexes| MongoDB
    Server -->|Garment & Avatar Storage| Cloudinary
    Server -->|Alpha Channel Extraction| Sharp
    Server -->|Real-Time Geocoding & Forecasts| WeatherAPI
    Server -->|One-Time Passcodes & Password Reset| EmailService
    Server -->|Photorealistic Inpainting Synthesis| GenAI
```

---

## Module Status & Implementation Progress

| # | Module | Status | Technology Stack |
|---|---|:---:|---|
| 1 | **Authentication & Styling Profile** | ✅ Production Ready | JWT, Google OAuth 2.0, bcrypt, OTP Verification, Nodemailer |
| 2 | **AI Closet Upload & Preprocessing** | ✅ Production Ready | Sharp alpha-masking, color quantization, automated tag extraction |
| 3 | **Smart Closet & Analytics Dashboard** | ✅ Production Ready | Recharts, Cost-Per-Wear formula, wardrobe utilization metric |
| 4 | **AI Outfit Recommendation Engine** | ✅ Production Ready | Color wheel harmony algorithms, weather weighting, recency scoring |
| 5 | **Weather-Based Dressing Assistant** | ✅ Production Ready | Open-Meteo API, UV/Precipitation tracking, fabric/layer advisory |
| 6 | **Body Measurement Scanner** | ✅ Functional Prototype | MediaPipe Pose Landmarker, anatomical metric calibration |
| 7 | **AI Virtual Try-On** | ⚠️ Experimental Prototype | 2D affine warping & canvas synthesis *(See limitations & roadmap below)* |
| 8 | **3D Parametric Avatar Experience** | ✅ Production Ready | React Three Fiber, Drei, WebGL, studio lighting & pose presets |
| 9 | **Marketplace & E-Commerce Suite** | ✅ Production Ready | 44k fashion catalog integration, cart, wishlist, Razorpay test mode |
| 10 | **AI Size Recommendation Engine** | ✅ Production Ready | Multi-brand size chart matching, fit preference ease calculation |
| 11 | **Closet Calendar & Travel Packing** | ✅ Production Ready | Repeat-avoidance calendar, destination climate capsule generator |
| 12 | **Social Fashion Community & Feed** | ✅ Production Ready | OOTD feed, liking, commenting, follower graphs, AI moderation |

---

## Visual Gallery & Working Screenshots

### 1. Modern Fashion Landing Page
The luxury editorial homepage introducing the digital wardrobe platform, core feature highlights, and interactive entry points.

![AURA Landing Page](screenshots/01-landing-page.png)

---

### 2. Smart Closet — Intelligent Upload & Attribute Tagging
Upload clothing photos with automated background extraction, category classification, fabric detection, and price tracking for Cost-Per-Wear analytics.

![Smart Closet Upload](screenshots/02-smart-closet-upload.png)

---

### 3. Fashion Marketplace — 44,000+ Curated Catalog
E-commerce shopping catalog with multi-attribute category pills, gender filters, sort criteria, real-time search, and product detail navigation.

![Fashion Marketplace Catalog](screenshots/03-marketplace-catalog.png)

---

### 4. Authentication Suite & 1-Click Demo Stylist Access
Full authentication system featuring JWT email/password sign-in, Google OAuth 2.0, OTP passwordless verification, and instant 1-click demo access for recruiters and reviewers.

![Authentication & Styling Profile](screenshots/04-authentication-profile.png)

---

## Virtual Try-On: Current Limitations, Root Causes & Future Roadmap

> [!IMPORTANT]
> **Status Disclosure**: The current Virtual Try-On implementation in this repository is an **early-stage experimental prototype**. It serves as a proof-of-concept for biometric pose detection and client-side canvas transformations, but it is **not yet production-grade for realistic garment fitting**.

### Observed Limitations
When users test the try-on feature on casual photos, the garment appears as a **flat 2D cutout / sticker layered over the body**, lacking natural cloth physics, depth curvature, and ambient lighting integration.

### Root Cause Analysis: Why 2D Landmark Overlay Is Insufficient

1. **Planar Transformation vs. 3D Body Volume**:
   - The current engine uses MediaPipe 2D coordinates to scale and position clothing. However, human bodies are three-dimensional curved surfaces. A flat image cannot wrap around the chest, shoulders, or hips without 3D mesh deformation or neural rendering.
2. **Absence of Cloth Physics & Drape Deformation**:
   - Fabric is flexible and responds to gravity, body movement, and material thickness (e.g., stiff denim vs. flowing silk). 2D affine scaling stretches pixels uniformly, producing rigid, unnatural silhouettes.
3. **Lighting, Shadow, and Tone Mismatch**:
   - Garment catalog photos are shot under bright studio lighting. When placed over real-world photos (outdoor daylight, warm indoor lighting, or shadows), the lighting contrast immediately breaks visual realism.
4. **Limb & Occlusion Handling**:
   - Sparse landmark detection (33 points) does not provide semantic human body masks. When a person crosses their arms, rests a hand on their waist, or turns slightly, the 2D garment erroneously overlays across their hands and hair.
5. **Compute & Infrastructure Constraints**:
   - State-of-the-art virtual try-on requires large-scale **Generative Diffusion Inpainting Models** (such as IDM-VTON, CatVTON, or Stable Diffusion Try-On) requiring dedicated GPU nodes (8GB+ VRAM), which cannot be performed purely on lightweight web clients without cloud inference backends.

### Future Development Roadmap (Phase 2)

We have intentionally retained and documented this module as a priority for upcoming development iterations:

```mermaid
flowchart LR
    A["User Photo + Garment Image"] --> B["Human DensePose & Body Parsing Mask"]
    B --> C["GPU Diffusion Inpainting Pipeline (IDM-VTON / CatVTON)"]
    C --> D["Ambient Lighting & Shadow Matching Engine"]
    D --> E["Photorealistic Synthesized Try-On Result"]
```

- [ ] **Dedicated Diffusion Inpainting Microservice**: Integrate an asynchronous GPU worker running **IDM-VTON** or **CatVTON** via Replicate / self-hosted ComfyUI endpoints.
- [ ] **DensePose & Semantic Human Parsing**: Replace sparse keypoints with pixel-accurate body segmentation to properly preserve hands, accessories, necks, and hair occlusions.
- [ ] **Color & Illumination Harmonization**: Implement neural illumination transfer to blend garment highlights and shadows with the ambient environment.
- [ ] **Asynchronous Task Queue**: Connect Redis + BullMQ on the backend to handle 10–15s diffusion generation jobs with live WebSocket progress bars.

---

## The 12 Core Modules

### 1. Authentication System & Styling Profile
* **Multi-Auth Flow**: JWT signup/login, Google OAuth 2.0 integration, and session persistence.
* **Account Recovery**: 6-digit one-time passcode (OTP) verification and tokenized password reset links.
* **Personal Blueprint**: Physical dimensions (Height, Weight, Age, Gender morphology), Skin tone palette selection, Standard sizing (Top, Bottom, Footwear), and Style preference tags (`casual`, `formal`, `streetwear`, `minimalist`, `athleisure`, `vintage`, `boho`).

### 2. AI Closet Upload & Preprocessing
* **Automatic Preprocessing**: Background removal with local Sharp alpha-channel fallback.
* **Feature Extraction**: Automatic detection of Clothing Category (`top`, `bottom`, `outerwear`, `footwear`, `accessory`, `dress`), Dominant Color, Sleeve Length, Fabric Type, Pattern, Season, and Occasions.
* **Zero Manual Tagging**: Structured metadata JSON stored directly to document records.

### 3. Smart Closet Management & Analytics Dashboard
* **Dynamic Grid**: Instant fuzzy search, multi-attribute filtering, custom collections, favorites, and unseasonal garment archiving.
* **Recharts Analytics**:
  * Wardrobe Utilization % and active vs. idle garment counts.
  * Color harmony distribution bar/donut charts.
  * Cost-Per-Wear (CPW) tracker calculating return-on-investment across worn garments.
  * Most worn staples vs. underutilized rotation suggestions.

### 4. AI Outfit Recommendation Engine
* **5 Ranked Combinations**: Multi-factor synthesis analyzing:
  * Color wheel harmony score (Monochromatic, Complementary, Analogous, Triadic).
  * Real-time weather temperature & precipitation adaptation.
  * Contextual occasion score (Work, Casual, Party, Formal, Gym, Travel, Streetwear).
  * Wear recency penalty to prevent repetitive looks.
* **AI Stylist Notes**: Generates descriptive stylistic reasoning for each recommended look.

### 5. Weather-Based Dressing Assistant
* **Climate Intelligence**: Real-time current temperature, tomorrow's forecast, precipitation alerts, UV index, and wind velocity.
* **Advisory Engine**: Automatic advice for layering, recommended breathable/thermal fabrics, rain protection, and footwear selection.

### 6. Accurate Body Measurement System
* **Biometric Pose Extraction**: Upload full-body front/side photos and calibrate with user reference height.
* **Extracted Dimensions**: Shoulder Width, Chest Circumference, Waist Circumference, Hip Circumference, Inseam Length, and Sleeve Length.
* **Interactive Fine-Tuning**: Detection confidence score (%) with real-time adjustment sliders and permanent database storage.

### 7. AI Virtual Try-On Pipeline (Experimental)
* **Pose Landmark Alignment**: Real-time MediaPipe keypoint detection on user or model photos.
* **Alignment Controls**: Move (X/Y), Rotate (-45° to 45°), Scale (0.5x to 2.0x), Torso Warp Stretch, and Fabric Opacity Blend.
* **Export & Compare**: Before/After split comparison toggle and high-resolution PNG composite download.

### 8. 3D Parametric Avatar Experience
* **WebGL Mannequin**: Powered by React Three Fiber & Drei, scaled directly to user metric dimensions.
* **Studio Lighting**: 4 environment presets (*Studio White, Sunset Warm, Emerald Glow, Cyberpunk Purple*).
* **Pose Selector**: Switch between *A-Pose, T-Pose, Runway Walk, Casual Stance,* and *Cross-Arm*.
* **Garment Projection**: Wear selected wardrobe garments onto the 3D mannequin in real-time.

### 9. Fashion Marketplace & E-Commerce
* **Catalog**: 44,000+ fashion catalog items with size variants, stock counts, and customer reviews.
* **Styling Integration**: "Complete the Look" recommendations and instant "Virtual Try-On" launcher from product cards.
* **Checkout Suite**: Shopping cart, wishlist, and payment integration with Razorpay / Instant Mock test mode.

### 10. AI Size Recommendation Engine
* **Predictive Matching**: Matches user's extracted measurements against brand size charts.
* **Fit Adaptation**: Dynamically calculates size recommendation and fit ease based on user preference (*Tight / Slim, Regular / Tailored, Oversized / Relaxed*).
* **Fit Breakdown**: Provides area-by-area analysis (Chest ease, Waist drape, Sleeve length).

### 11. Closet Calendar & Travel Packing Assistant
* **Outfit Calendar**: Schedule daily looks for upcoming calendar events with repeat avoidance alerts.
* **Packing Trip Planner**: Enter destination and duration to auto-fetch destination climate and generate a weather-optimized capsule packing checklist and itinerary.

### 12. Social Fashion Community & AI Moderation
* **Fashion Feed**: Instagram/Pinterest style feed featuring daily Outfit of the Day (OOTD) posts.
* **Engagement**: Like counters, comments, user follow/unfollow, creator profiles, and hashtag navigation.
* **AI Content Moderation**: Automated screening ensuring appropriate, fashion-focused community posts.

---

## Database Architecture (16 Collections)

1. `User` - Authentication, role, physical measurements, skin tone, standard sizes, and styling preferences.
2. `Measurement` - MediaPipe extracted metric dimensions (shoulder, chest, waist, hips, inseam, sleeve).
3. `ClosetItem` - Wardrobe garments with AI preprocessed metadata (category, colorHex, fit, fabric, pattern, season, price, wornCount).
4. `OutfitHistory` - Saved outfits, generated harmony/weather scores, wear logs, and stylistic explanations.
5. `CalendarEvent` - Day-by-day wardrobe schedule with repeat avoidance validation.
6. `PackingTrip` - Destination climate forecasts, daily capsule items, and packing checklist.
7. `Product` - Catalog styles, prices, stock, brand, fabric, size charts, ratings, and reviews count.
8. `Review` - Verified buyer ratings, comments, and fit feedback.
9. `Cart` - User shopping cart items and quantities.
10. `Wishlist` - Saved products and inspiration pieces.
11. `Order` - Completed orders, items, shipping details, and transaction statuses.
12. `Notification` - In-app alerts for weather advisories, unused garments, and order updates.
13. `Post` - Social community OOTD posts with linked garment pieces and captions.
14. `Follow` - Social follower and following relationships.
15. `Challenge` - Community style challenges with live leaderboards.
16. `WeatherCache` - TTL-cached city climate data.

---

## REST API Specification

### Authentication (`/api/auth`)
- `POST /api/auth/signup` - Register new user account.
- `POST /api/auth/login` - Authenticate with email & password.
- `POST /api/auth/demo-login` - 1-Click instant demo stylist login.
- `POST /api/auth/google` - Sign in via Google OAuth credential.
- `POST /api/auth/send-otp` - Send 6-digit OTP verification code.
- `POST /api/auth/verify-otp` - Verify OTP and generate session token.
- `POST /api/auth/forgot-password` - Request password reset email.
- `POST /api/auth/reset-password` - Update password via reset token.
- `GET /api/auth/me` - Fetch authenticated user profile.
- `PATCH /api/auth/profile` - Update sizing, measurements, and preferences.

### AI Closet Management (`/api/closet`)
- `POST /api/closet/upload` - Upload image with AI background removal and auto-tagging.
- `GET /api/closet` - Fetch closet items with filtering, search, and sorting.
- `GET /api/closet/analytics` - Compute wardrobe utilization, color distribution, and cost-per-wear.
- `PATCH /api/closet/:id/favorite` - Toggle garment favorite state.
- `PATCH /api/closet/:id/archive` - Archive/unarchive unseasonal garments.
- `PATCH /api/closet/:id/worn` - Log that garment was worn today.
- `DELETE /api/closet/:id` - Remove piece from closet.

### AI Outfits & Stylist (`/api/outfits`)
- `POST /api/outfits/generate` - Generate 5 ranked outfit recommendations with scores.
- `POST /api/outfits/save` - Save recommended outfit to wardrobe history.
- `GET /api/outfits/history` - Fetch saved outfit history.
- `POST /api/outfits/chat` - AI personal stylist chat advice.

### Body Measurements (`/api/measurements`)
- `POST /api/measurements` - Save calibrated MediaPipe body dimensions.
- `GET /api/measurements/latest` - Fetch user's latest metric measurements.
- `POST /api/measurements/size-recommendation` - Predict best size for a catalog product.

### Calendar & Packing (`/api/calendar`)
- `GET /api/calendar/events` - Retrieve scheduled outfit calendar events.
- `POST /api/calendar/events` - Schedule outfit with repeat avoidance check.
- `DELETE /api/calendar/events/:id` - Delete scheduled event.
- `GET /api/calendar/packing` - Fetch saved travel packing trips.
- `POST /api/calendar/packing` - Generate destination climate packing list.
- `PATCH /api/calendar/packing/:tripId/items/:itemId` - Toggle checklist item.

### Virtual Try-On (`/api/try-on`)
- `POST /api/try-on/generate` - Synthesize try-on render with stylistic analysis.

### Marketplace & Social (`/api/products`, `/api/posts`)
- `GET /api/products` - Browse catalog with filters and search.
- `GET /api/products/:id` - Product details, size charts, and related looks.
- `POST /api/products/:id/reviews` - Post verified product review.
- `GET /api/posts/feed` - Social fashion community feed.
- `POST /api/posts` - Create OOTD community post with AI moderation.
- `POST /api/posts/:id/like` - Like/unlike community post.
- `POST /api/posts/:id/comments` - Add comment to post.

---

## Quick Start & Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas database URI (or local MongoDB)
- Cloudinary account credentials

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/prajapati-mahi/virtual-closet.git
cd virtual-closet
npm run install:all
```

### 2. Environment Variables Configuration
Create `.env` in `server/` using `server/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
```

Create `.env` in `client/` using `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
```

### 3. Run Development Servers
```bash
# In the root directory:
npm run dev

# Or run separately in two terminals:
# Terminal 1 (Backend):
cd server && npm run dev

# Terminal 2 (Frontend):
cd client && npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Automated Testing

Run the backend algorithmic and unit test suite:
```bash
cd server
npm test
```

---

## Production Deployment

### Frontend (Vercel)
1. Import repository into [Vercel](https://vercel.com).
2. Set Root Directory to `client`.
3. Build Command: `npm run build` | Output Directory: `dist`.
4. Configure Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api`.

### Backend (Render / Railway)
1. Create a Web Service on [Render](https://render.com).
2. Set Root Directory to `server`.
3. Build Command: `npm install` | Start Command: `node index.js`.
4. Add Environment Variables from `server/.env.example`.

---

## Resume-Worthy Engineering Highlights

* **Full-Stack MERN Architecture**: Engineered an end-to-end digital fashion platform with 16+ REST APIs, JWT/Google OAuth 2.0 authentication, and Cloudinary media processing.
* **Computer Vision & Biometric Landmark Analysis**: Built automated MediaPipe pose landmark estimation to calculate body dimensions (chest, waist, hips, inseam) and map anatomical keypoints.
* **Algorithmic Stylist Engine**: Developed a multi-factor recommendation engine combining color wheel harmony (complementary, analogous, triadic), live meteorological conditions, and wear-frequency penalties.
* **Interactive 3D WebGL Avatar**: Implemented real-time parametric 3D mannequin rendering with React Three Fiber, customizable studio lighting, and pose switching.
* **Analytical Wardrobe Optimization**: Designed Cost-Per-Wear (CPW) algorithms and utilization trackers to help users maximize garment usage and sustainability.

---

## License
MIT License © Mahi Prajapati
