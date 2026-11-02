# 🏠 Aau Ghar Banau - AI-Powered House Design Platform

**AI-powered house design and construction cost estimation platform.**

Upload a blueprint to extract its key features, generate concept blueprints from house parameters powered by deep learning.


## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [AI Models](#ai-models)
- [Training Your Own Models](#training-your-own-models)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

*Aau Ghar Banau* means "Let's build a house" in Nepali. The platform brings three things together in one place:

| Capability | What you get |
|---|---|
| **Blueprint analysis** | Upload a blueprint image and get predicted square footage, bedrooms, bathrooms and garages. |
| **Blueprint generation** | Enter those four parameters and get a concept blueprint image from a GAN. |
| **Cost estimation** | Estimate construction cost from materials, labor and regional factors. |

It also includes user accounts (email/password and Google OAuth) and property listing management.

> **Scope note:** generated blueprints are 128×128 concept visualizations, not construction documents. See [Limitations](#limitations).

---

## Features

**AI**
- Predicts four house attributes from a blueprint image (R² = 0.947 on the held-out split)
- Rejects non-blueprint uploads (photos, faces, over/under-exposed images) before inference
- Two blueprint generators: a Simple GAN and an Improved GAN trained with WGAN-GP
- Fast inference: ~0.4 s for analysis, ~0.2 s for generation (GPU)

**Application**
- JWT authentication with refresh tokens, plus Google OAuth
- Property CRUD with image upload (Cloudinary)
- Construction cost calculator
- React + Vite frontend, REST API backend

---

## Architecture

The platform consists of three main services working together:

```
┌─────────────────────────────────────────────────────────────┐
│                  Frontend (React + Vite)                    │
│  - User interface & interactions                            │
│  - Blueprint upload/display                                 │
│  - Cost estimation forms                                    │
│  - Property management                                      │
└────────────────┬────────────────────────────────────────────┘
                 │ REST API (HTTP/JSON)
┌────────────────┴────────────────────────────────────────────┐
│           Backend (Node.js + Express + TypeScript)          │
│  - Authentication & Authorization (JWT + OAuth)             │
│  - Property CRUD operations                                 │
│  - Cost estimation business logic                           │
│  - File upload management                                   │
└────┬─────────────┬─────────────────────────────────────┬────┘
     │             │                                     │
     │             │ HTTP API                            │
     │             │                                     │
     ▼             ▼                                     ▼
┌─────────┐  ┌──────────────────────────┐      ┌───────────────┐
│ MongoDB │  │  AI Service              │      │  Cloudinary   │
│Database │  │  (Python + Flask)        │      │  Image CDN    │
│         │  │  - Blueprint validation  │      └───────────────┘
└─────────┘  │  - Classification        │
             │  - GAN generation        │
             │  - GPU/CPU inference     │
             └──────────────────────────┘
```

| Service | Responsibility |
|---|---|
| **Frontend** | UI, blueprint upload/display, cost forms, property management |
| **Backend** | Auth, property CRUD, cost-estimation logic, file uploads |
| **AI Service** | Blueprint validation, analysis (ResNet50), generation (GANs) |
| **MongoDB** | User accounts, properties, session data |
| **Cloudinary** | Image storage and delivery (CDN) |

---

## Quick Start

### Prerequisites

- **Node.js 16+** and npm
- **Python 3.10+**
- **MongoDB** - local or [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier available)
- **Cloudinary** account (free tier available) for image storage
- *Optional:* NVIDIA GPU with CUDA for faster training and inference

### 1. Clone Repository

```bash
git clone <your-repository-url>
cd Aau-Ghar-Banau
```

### 2. Backend

```bash
cd Backend
npm install
cp .env.example .env     # then fill in values, see Configuration
npm run dev              # http://localhost:5001
```

### 3. Frontend

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:3003
```

### 4. AI Service

```bash
cd AI
pip install -r requirements.txt
cd backend
python app.py              # http://localhost:5000
```

> **Model weights:** The AI service needs trained checkpoints to run. Download pre-trained models or train your own using the training scripts below (see [Training Your Own Models](#training-your-own-models)). Place checkpoint files in `AI/checkpoints/`.

### 5. Verify

```bash
cd AI
python test_system.py
```

```
✅ Health Check: PASSED
✅ Classifier: PASSED
✅ Generator: PASSED
🎉 ALL TESTS PASSED!
```

---

## Configuration

### Backend (`Backend/.env`)

| Variable | Required | Description |
|---|:---:|---|
| `PORT` | ✅ | Server port (default `5001`) |
| `MONGO_URI` | ✅ | MongoDB connection string |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `ACCESS_TOKEN_SECRET` | ✅ | JWT access-token secret (32+ chars) |
| `REFRESH_TOKEN_SECRET` | ✅ | JWT refresh-token secret (32+ chars) |
| `FRONTEND_URL` | ✅ | Allowed CORS origin, e.g. `http://localhost:3003` |
| `GOOGLE_CLIENT_ID` | ➖ | Only needed for Google sign-in |
| `GOOGLE_CLIENT_SECRET` | ➖ | Only needed for Google sign-in |

Generate strong secrets with either of:

```bash
openssl rand -hex 32
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> ⚠️ Never commit `.env` files. Use a different secret for each token type and for each environment.

### Frontend (`Frontend/.env`)

```bash
VITE_API_BASE_URL=http://localhost:5001/api/v1/gharbanau
```

### AI Service (`AI/backend/.env`)

No environment variables are required for default operation. The service runs on port 5000 by default and automatically detects GPU availability.

---

## API Reference

Backend routes are prefixed with `/api/v1/gharbanau`. Protected routes expect `Authorization: Bearer <access_token>`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Log in, returns access and refresh tokens |
| `GET` | `/auth/google` | Start Google OAuth |
| `GET` | `/auth/google/callback` | Google OAuth callback |

```http
POST /api/v1/gharbanau/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

### Properties

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/properties` | ✗ | List all properties |
| `POST` | `/properties` | ✓ | Create a property |

```http
POST /api/v1/gharbanau/properties
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Modern 3BR House",
  "description": "Beautiful modern house with garden",
  "price": 250000,
  "location": "Kathmandu, Nepal",
  "features": { "bedrooms": 3, "bathrooms": 2, "squareFeet": 2000 }
}
```

### Cost Estimation

Cost estimation endpoints calculate construction costs based on materials, labor, location, and house specifications. See the backend API documentation for detailed endpoint information.

### AI Service Endpoints

These endpoints are served by the Flask AI service on port 5000 (not under the backend `/api/v1/gharbanau` prefix).

#### `POST /api/classify`: analyze a blueprint

`multipart/form-data` with an `image` file.

```json
{
  "predictions": { "SquareFeet": 2000, "Beds": 3, "Baths": 2.5, "Garages": 2 },
  "processing_time": 0.375,
  "validation_confidence": 1.0
}
```

Returns an error if the image fails blueprint validation.

#### `POST /api/generate`: generate a blueprint

```json
{ "SquareFeet": 2000, "Beds": 3, "Baths": 2.5, "Garages": 2 }
```

```json
{
  "image": "<base64-encoded PNG>",
  "parameters": { "SquareFeet": 2000, "Beds": 3, "Baths": 2.5, "Garages": 2 },
  "generation_time": 0.183
}
```

---

## AI Models

### 1. Blueprint Analyzer (ResNet50 Regression)

Predicts `SquareFeet`, `Beds`, `Baths` and `Garages` from a blueprint image. This is a **regression** model that outputs continuous numerical values (note: the codebase refers to it as "classifier" for historical reasons).

```
Blueprint (224×224) → ResNet50 (ImageNet-pretrained) → FC regression head → 4 values → denormalize
```

| Setting | Value |
|---|---|
| Dataset | 2,640 labeled blueprints, 80/20 train/validation split |
| Loss / optimizer | MSE / Adam (lr = 1e-4) |
| Training | 50 epochs, ~2 h on GPU |

| Target | MAE | R² |
|---|---|---|
| SquareFeet | 198.4 sq ft | 0.982 |
| Beds | 0.12 | 0.986 |
| Baths | 0.16 | 0.979 |
| Garages | 0.05 | 0.989 |
| **Overall** | n/a | **0.947** |

> Metrics are measured on the 20% validation split. There is no separate test set, so treat them as optimistic estimates.

### 2. Blueprint Validator

A lightweight, rule-based filter that runs before the analyzer to ensure input quality.

**Validation checks:**
- Brightness levels (rejects very dark/overexposed images)
- Contrast ratio (technical drawings have high contrast)
- Color saturation (blueprints are typically monochrome/low saturation)
- Edge density (architectural drawings have characteristic line patterns)

**Rejects:** Personal photos, faces, non-technical images, heavily colored images

### 3. Simple GAN (Conditional DCGAN)

Generates 128×128 RGB blueprints conditioned on the four house parameters.

**Architecture:**
- **Generator:** 100-d noise + 4 parameters → 6 transposed-conv layers → progressive upsampling (1×1 → 4×4 → 8×8 → 16×16 → 32×32 → 64×64 → 128×128)
- **Discriminator:** image + 4 parameters (spatially replicated) → 6 conv layers → progressive downsampling (128×128 → 1×1) → real/fake score

**Training:** BCE loss, Adam (lr = 2e-4, betas = 0.5/0.999), 50 epochs, batch size 32, ~2 hours on GPU

**How GANs Work:**
```
┌──────────────────────────────────────────────┐
│  Generator vs Discriminator (Adversarial)    │
├──────────────────────────────────────────────┤
│  Generator: Creates fake blueprints          │
│  Discriminator: Judges real vs fake          │
│                                              │
│  Training loop:                              │
│  1. G generates images from noise + params   │
│  2. D evaluates real blueprints vs G's fakes │
│  3. D learns to distinguish real from fake   │
│  4. G learns to fool D (improve quality)     │
│  5. Both networks improve through competition│
│                                              │
│  Result: G learns to generate realistic      │
│          blueprints from parameters          │
└──────────────────────────────────────────────┘
```

### 4. Improved GAN (WGAN-GP)

A more stable, higher-capacity variant using Wasserstein loss with gradient penalty.

| Improvement | Benefit |
|---|---|
| **WGAN-GP loss** | More stable training, prevents mode collapse, meaningful loss curves |
| **96 base filters** (vs 64) | ~50% more model capacity for better quality |
| **Data augmentation** | Random flips, rotations, color jitter → better generalization |
| **Cosine LR schedule** | Smoother convergence over training |
| **5:1 training ratio** | Discriminator trained 5× per generator update (WGAN-GP standard) |
| **Gradient clipping** | Prevents exploding gradients |

**Training:** WGAN-GP loss, Adam (G: lr=1e-4, D: lr=4e-4), 100 epochs, batch size 32, ~3 hours on GPU

**When to use each model:**
- **Simple GAN** → Quick prototyping, faster training, resource-constrained environments
- **Improved GAN** → Higher quality outputs, more stable training, better for production use

### Limitations

- Output is **128×128**, far below real blueprint resolution.
- Generated plans are not guaranteed to be architecturally valid or buildable. Use them for concept visualization only.
- Analysis quality depends on how similar your input is to the training data.
- Predictions are estimates and should not replace professional measurement or review.

### Performance summary

| Model | Resolution | Training | Inference |
|---|---|---|---|
| Analyzer | 224×224 input | ~2 h (50 epochs) | ~0.4 s |
| Simple GAN | 128×128 | ~2 h (50 epochs) | ~0.2 s |
| Improved GAN | 128×128 | ~3 h (50 epochs) | ~0.2 s |

Timings are on GPU. CPU works but is slower.

| | Minimum (CPU) | Recommended (GPU) |
|---|---|---|
| RAM | 8 GB | 16 GB |
| Disk | 5 GB | 10 GB |
| GPU | n/a | NVIDIA, 4 GB+ VRAM, CUDA |

---

## Training Your Own Models

All training scripts run from the `AI/` directory.

### Train Blueprint Analyzer
```bash
cd AI
python train_classifier.py --epochs 50 --batch-size 32 --device cuda

# Evaluate the trained model
python evaluate_classifier.py
# Generates: evaluation_plots.png with performance metrics
```

### Train Simple GAN
```bash
python train_simple_gan.py --epochs 50 --batch-size 32 --device cuda
# Checkpoints saved to: checkpoints/simple_gan_*.pth
# Samples saved to: samples/simple_gan_epoch_*.png
```

### Train Improved GAN
```bash
python train_improved_gan.py --epochs 100 --batch-size 32 --use-wgan --device cuda
# Checkpoints saved to: checkpoints/improved_gan_*.pth
# Samples saved to: samples/improved_gan_epoch_*.png
```

### Dataset Requirements

The training scripts expect the following structure:

```
AI/
├── datasets/
│   ├── images/              # Blueprint images (JPG/PNG)
│   │   ├── blueprint_001.jpg
│   │   ├── blueprint_002.jpg
│   │   └── ...
│   └── blueprints.csv       # Labels file
```

**blueprints.csv format:**
```csv
ImageName,SquareFeet,Beds,Baths,Garages
blueprint_001.jpg,2000,3,2.5,2
blueprint_002.jpg,1500,2,2,1
...
```

The current model was trained on 2,640 labeled blueprint images with an 80/20 train/validation split.

---

## Project Structure

```
Aau-Ghar-Banau/
├── AI/
│   ├── ml/
│   │   ├── models/        # classifier.py, simple_gan.py, blueprint_validator.py
│   │   ├── data/          # dataset loaders
│   │   └── utils/         # checkpoints, image helpers
│   ├── backend/           # Flask API (app.py, config.py)
│   ├── train_*.py         # training scripts
│   ├── evaluate_classifier.py
│   └── test_system.py
├── Backend/
│   └── src/
│       ├── Controllers/   # auth, property, estimation, user
│       ├── Middlewares/   # auth (JWT), multer, errorHandler
│       ├── Models/  Routes/  Schemas/  config/  db/
│       └── app.ts
├── Frontend/
│   └── src/               # components, pages, services, hooks, utils
└── README.md
```

---

## Tech Stack

| Area | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Axios, React Router |
| **Backend** | Node.js, Express, TypeScript, MongoDB + Mongoose, JWT, Passport.js, Multer, Cloudinary |
| **AI/ML** | Python 3.10+, PyTorch 2.0+, torchvision, Pillow, Flask, NumPy, CUDA (optional) |
| **DevOps** | Git, npm, pip, dotenv |

---

## Troubleshooting

| Problem | Solution |
|---|---|
| **GPU not detected** | Run `python AI/check_gpu.py` and see `AI/SETUP_GPU.md`. The service automatically falls back to CPU (slower but functional). |
| **Port already in use** | Backend: `PORT=5002 npm run dev`. Frontend: `npm run dev -- --port 3004` (remember to update `FRONTEND_URL` in Backend/.env). |
| **MongoDB connection failed** | Ensure `mongod` is running locally, or verify Atlas connection string, IP allowlist, and database credentials in `MONGO_URI`. |
| **Cloudinary upload fails** | Verify all three `CLOUDINARY_*` variables in `.env` are correct and the account is active. Check account quotas. |
| **CORS errors in browser** | Ensure `FRONTEND_URL` in Backend/.env exactly matches your frontend origin (including protocol and port). |
| **Image rejected as "not a blueprint"** | Use clean, high-contrast, monochrome/low-color floor plans. Photos and colorful images are filtered out by the validator. |
| **"Module not found" errors** | Run `npm install` (Backend/Frontend) or `pip install -r requirements.txt` (AI) to ensure all dependencies are installed. |
| **JWT token errors** | Verify `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are set in Backend/.env and are at least 32 characters long. |

---

## Roadmap

**Done**
- [x] Blueprint analysis
- [x] Simple GAN and Improved GAN generation
- [x] Web interface and authentication
- [x] Basic cost estimation

**Next**
- [ ] Higher-resolution generation (256×256, 512×512)
- [ ] Pix2Pix for style transfer
- [ ] Regional cost data for more accurate estimates
- [ ] 3D visualization
- [ ] Mobile app (React Native)

**Later**
- [ ] Diffusion-based generation
- [ ] Multi-floor blueprints
- [ ] Collaborative design
- [ ] Contractor marketplace

---

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "Add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a pull request

Please open an issue first for large changes.

---

## License

Released under the [MIT License](LICENSE).

## Acknowledgments

- **ResNet50** architecture from torchvision (ImageNet pretrained weights)
- **DCGAN** paper: [Unsupervised Representation Learning with Deep Convolutional Generative Adversarial Networks](https://arxiv.org/abs/1511.06434)
- **WGAN-GP** paper: [Improved Training of Wasserstein GANs](https://arxiv.org/abs/1704.00028)
- Blueprint dataset contributors
- Open-source community (PyTorch, Flask, React, Express, MongoDB)

## Team

Built by the **Aau Ghar Banau** team as an educational project demonstrating full-stack development with AI integration.

---

---

**Version:** 1.0.0  
**Status:** ✅ Production Ready  
**Last Updated:** November 2026

**Additional Resources:**
- 📖 [Quick Start Guide](QUICK_START_GUIDE.md) - Get running in 5 minutes
- 🔐 [Security Guidelines](SECURITY.md) - Best practices for credentials and deployment
- 📝 [Changelog](CHANGELOG.md) - Recent changes and updates
- 🤖 [AI Module Documentation](AI/README.md) - Detailed ML documentation

Made with ❤️ by the Aau Ghar Banau Team
