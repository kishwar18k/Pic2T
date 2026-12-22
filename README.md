# 🎬 Pic2T – Instagram Reel Quote Extractor & Saver

**Capture. Extract. Save. Organize.**

ReelQuote is a Chrome Extension and web-based application that allows users to capture motivational quotes, coding snippets, educational content, and other useful text displayed inside Instagram Reels.

Instead of manually writing down quotes or taking screenshots and storing them randomly, users can capture the visible Reel content with one click.

The application uses **Optical Character Recognition (OCR)** to extract text directly from screenshots. Users can edit the extracted text, save it with the original Instagram Reel link, and organize everything in their personal collection.

---

## 🎯 1. Project Objective

The main objective is to make saving useful content from Instagram Reels simple and organized.

The application focuses on extracting text displayed visually in a Reel, not converting audio or speech into text.

### Example Workflow

1. User opens Instagram in Chrome.
2. User watches a Reel containing motivational or educational text.
3. User clicks the ReelQuote Chrome Extension.
4. The extension captures the visible Reel screenshot.
5. OCR extracts the text from the screenshot.
6. User reviews and edits the extracted text.
7. User saves the screenshot, extracted text, and original Reel URL.
8. The saved content appears in the user's personal web dashboard.

---

## ✨ 2. Core Features

### Chrome Extension
- One-click screenshot capture.
- Detect the visible Instagram Reel video area.
- Crop the screenshot to the video region.
- Extract visible text using OCR.
- Preview extracted text.
- Edit OCR results before saving.
- Capture the original Instagram Reel URL.
- Send saved content to the backend.

### Web Application
- User registration and login.
- Personal dashboard.
- Saved quote collection.
- Screenshot preview.
- Extracted text management.
- Search and filtering.
- Categories and tags.
- Favourite quotes.
- Original Instagram Reel links.
- Personal notes.
- Delete and update saved content.

### Task Management
- Convert saved quotes into tasks.
- Create personal goals.
- Mark tasks as completed.
- Track daily progress.

---

## 🛠️ 3. Technology Stack

| Component | Technology |
|---|---|
| Web Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS / Tailwind CSS |
| Chrome Extension | JavaScript |
| Extension Standard | Chrome Manifest V3 |
| Screenshot Capture | Chrome Tabs API |
| Image Processing | HTML Canvas API |
| OCR | Tesseract.js |
| Backend | Python + FastAPI |
| Database | MongoDB |
| Image Storage | Cloudinary |
| Authentication | JWT |
| API Communication | Fetch API / Axios |
| Version Control | Git + GitHub |

---

## 📁 4. Project Structure

```text
reel-quote-saver/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── QuoteCard.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   └── ScreenshotPreview.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Collection.jsx
│   │   │   ├── QuoteDetails.jsx
│   │   │   ├── Tasks.jsx
│   │   │   └── Settings.jsx
│   │   │
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── background.js
│   ├── content.js
│   ├── screenshot.js
│   ├── ocr.js
│   ├── lib/
│   └── icons/
│
├── docs/
│   ├── architecture.md
│   ├── api-documentation.md
│   └── development-roadmap.md
│
├── README.md
└── .gitignore
```

---

## 🔄 5. Application Workflow

### Step 1: Open Instagram Reel
The user opens Instagram through the Chrome browser.

### Step 2: Capture Screenshot
The Chrome Extension captures the visible browser tab when the user clicks the Save button.

The extension identifies the video region and crops the screenshot.

### Step 3: Extract Text
Tesseract.js processes the screenshot and identifies the visible text.

The first version processes one screenshot at a time.

### Step 4: Preview and Edit
The extension displays the extracted text and screenshot.

Users can correct OCR mistakes before saving.

### Step 5: Save Content
The extension sends the extracted text, screenshot and Reel URL to the FastAPI backend.

### Step 6: Store Data
- MongoDB stores quote information.
- Cloudinary stores screenshots.
- The backend associates each quote with its owner.

### Step 7: Access Collection
Users can access their saved quotes through the React dashboard.

---

## 🗄️ 6. Database Design

### Users Collection

```json
{
  "_id": "user_id",
  "name": "User Name",
  "email": "user@example.com",
  "password_hash": "hashed_password",
  "created_at": "timestamp"
}
```

### Quotes Collection

```json
{
 