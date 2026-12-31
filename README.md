# Pic2T

Pic2T is a Chrome extension and web application for saving useful text found in Instagram Reels.

Select an area on an Instagram page, and the extension captures it, sends the image to the FastAPI backend, extracts text with Tesseract OCR, and saves the result to MongoDB. Saved quotes can be viewed, searched, categorized, filtered, edited, favorited, and deleted from the web dashboard.

### Live link : https://pic2t-1.onrender.com

## Screenshots

### Chrome Extension

![Pic2T Chrome extension popup](./images/image.webp)

### Web Dashboard

![Pic2T web dashboard](./images/image1.webp)

## Features

- Capture a selected area of an active Instagram Reel page
- Extract text from PNG, JPEG, and WEBP images
- Save OCR results to MongoDB
- Upload images directly from the web dashboard
- Add, edit, search, and delete quotes
- Filter quotes by category
- Mark quotes as favorites
- Switch between light and dark themes
- Responsive quote collection interface

## Technology Stack

| Area | Technology |
| --- | --- |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Templates | Jinja2 |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Database | MongoDB |
| Database Driver | Motor, PyMongo |
| OCR | Tesseract OCR, pytesseract |
| Image Processing | Pillow |
| Browser Extension | Chrome Manifest V3, JavaScript |
| Configuration | python-dotenv |
| Containerization | Docker |
| Version Control | Git, GitHub |

## Project Structure

```text
Pic2T/
├── app/
│   ├── app.py                  # FastAPI application entry point
│   ├── database.py             # MongoDB connection configuration
│   ├── routes/
│   │   ├── image_upload.py     # Image upload and OCR endpoint
│   │   └── quote.py            # Quote CRUD API endpoints
│   ├── schemas/
│   │   └── quote_schema.py     # Quote request validation
│   ├── services/
│   │   └── ocr_service.py      # Tesseract OCR and image preprocessing
│   ├── static/
│   │   ├── css/style.css
│   │   └── js/scripts.js
│   ├── templates/
│   │   └── index.html
│   └── test/
│       └── test_ocr.py
├── extension/
│   ├── manifest.json           # Chrome Manifest V3 configuration
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── background.js
├── images/
│   ├── image.webp              # Chrome extension screenshot
│   └── image1.webp             # Web dashboard screenshot
├── DockerFile
├── requirements.txt
└── README.md
```

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Web dashboard |
| `GET` | `/health` | Health check |
| `GET` | `/api/v1/quotes/get-quotes` | Get saved quotes |
| `POST` | `/api/v1/quotes/add-quote` | Add a quote |
| `PUT` | `/api/v1/quotes/edit-quote/{quote_id}` | Update a quote |
| `DELETE` | `/api/v1/quotes/delete-quote/{quote_id}` | Delete a quote |
| `POST` | `/api/v1/quotes/upload-images` | Upload and extract text from an image |

## Local Setup

### 1. Install Python dependencies

Python 3.12 is used in the Docker setup.

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Install Tesseract OCR

Install Tesseract OCR and make sure `tesseract` is available on your system. On Windows, the OCR service expects Tesseract at:

```text
C:\Users\<username>\AppData\Local\Programs\Tesseract-OCR\tesseract.exe
```

### 3. Configure MongoDB

Create a `.env` file in the project root:

```env
MONGO_URL=mongodb://localhost:27017
```

For MongoDB Atlas, use the Atlas connection string for `MONGO_URL`.

### 4. Start the backend

```powershell
cd app
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000`.

## Chrome Extension Setup

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `extension` folder.
5. Open Instagram and activate the Pic2T extension.
6. Select the area that contains the quote.

The extension currently sends uploads to `http://127.0.0.1:8000/api/v1/quotes/upload-images`.

## Docker

```powershell
docker build -f app/Dockerfile -t pic2t .
docker run --env MONGO_URL="<your-mongodb-url>" -p 8000:8000 pic2t
```

## Developers
- **Kishwar Khan**
- **Subhadip Bar**


