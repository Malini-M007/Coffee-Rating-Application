# Coffee Lovers' Choice — Coffee Rating & Voting Application

A beginner-friendly, full-stack **Coffee Rating and Voting Web Application** built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **JavaScript**. Users can vote for their favourite coffee varieties in real time, with every vote persisted to a SQLite database and reflected on a live-sorted leaderboard.

## Features

- **6 Classic Coffee Varieties**: Pre-seeded with Espresso, Cappuccino, Latte, Mocha, Americano, and Flat White.
- **Persistent SQLite Storage**: Votes are stored in `database.db` and remain saved even after restarting the Flask server.
- **Safe Database Initialization**: Creates the `items` table and seeds the 6 coffees only on first run, preventing duplicate entries or accidental vote resets.
- **Live Sorted Leaderboard**: Automatically sorts coffee cards from highest to lowest votes, highlights the current leader(s) with a crown icon (`👑`) and **"Most Popular"** badge, and handles ties cleanly.
- **Rapid-Click Safe Voting**: Queues vote requests so rapid repeated clicks never drop votes or cause UI race conditions.
- **Responsive Coffee-Shop UI**: Warm brown, cream, and beige palette with custom SVG coffee illustrations, hover animations, and mobile/desktop responsiveness.
- **Clear Feedback & Error Handling**: Displays toast notifications for successful votes and handles missing IDs (`404`) or server errors gracefully.

## Technologies Used

- **Backend**: Python 3, Flask
- **Database**: SQLite (`sqlite3` standard library)
- **Frontend**: HTML5, CSS3 (Flexbox & CSS Grid), Vanilla JavaScript (`Fetch API`)

## Project Folder Structure

```text
coffee-rating-app/
│
├── app.py
├── database.db
├── requirements.txt
├── README.md
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

> **Note:** `database.db` is generated automatically the first time you run `app.py`.

## Installation Instructions

1. **Clone or download the project** and open the folder in VS Code.
2. **Create and activate a virtual environment** (recommended):
   - **Windows (PowerShell):**
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```
3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## How to Run the Application

1. Start the Flask development server:
   ```bash
   python app.py
   ```
2. Open your web browser and visit:
   ```text
   http://127.0.0.1:5000
   ```
3. Click **Vote** on any coffee card to cast a vote and watch the leaderboard update live.

## API Endpoint Documentation

### `GET /items`
Returns all coffee items sorted by `votes` in descending order.

**Example Response (`200 OK`):**
```json
[
  { "id": 1, "name": "Espresso", "votes": 12 },
  { "id": 2, "name": "Cappuccino", "votes": 9 },
  { "id": 3, "name": "Latte", "votes": 7 },
  { "id": 4, "name": "Mocha", "votes": 5 },
  { "id": 5, "name": "Americano", "votes": 3 },
  { "id": 6, "name": "Flat White", "votes": 2 }
]
```

### `POST /items/<id>/vote`
Increments the vote count for the coffee item with the given `id` by 1.

**Example Success Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "Espresso",
  "votes": 13
}
```

**Example Error Response (`404 Not Found`):**
```json
{
  "error": "Coffee item not found"
}
```

## Database Information

- **Engine**: SQLite (`database.db`)
- **Table**: `items`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY` |
| `name` | `TEXT` | `NOT NULL` |
| `votes` | `INTEGER` | `DEFAULT 0` |

## Screenshots

Add screenshots of your running application here to showcase it in your portfolio:

1. Start the app (`python app.py`) and open `http://127.0.0.1:5000`.
2. Cast a few votes so the leaderboard highlights a leader.
3. Capture a screenshot (e.g., `Win + Shift + S` on Windows or `Cmd + Shift + 4` on macOS) and save it as `screenshots/home.png`.
4. Embed it in this README using Markdown:
   ```markdown
   ![Coffee Lovers' Choice Screenshot](screenshots/home.png)
   ```

## Publishing to GitHub

1. Initialize a Git repository (if not already initialized):
   ```bash
   git init
   ```
2. Stage and commit your project files:
   ```bash
   git add .
   git commit -m "Initial commit: Coffee Lovers' Choice Flask app"
   ```
3. Create a new **public** repository on GitHub (do not initialize it with a README if you already have one).
4. Link the remote and push your code:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
