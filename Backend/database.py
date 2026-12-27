import json
import os
import tempfile
import sqlite3
from contextlib import contextmanager
from pathlib import Path

if os.getenv("VERCEL"):
    DB_PATH = Path(tempfile.gettempdir()) / "portfolio.db"
else:
    DB_PATH = Path(__file__).parent / "portfolio.db"


@contextmanager
def connect():
    """Open the database, save changes, and always close it."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # lets us read columns by name
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


SCHEMA = """
CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY, name TEXT, email TEXT, phone TEXT, socials TEXT);
CREATE TABLE IF NOT EXISTS timeline (
    id INTEGER PRIMARY KEY, year TEXT, title TEXT, description TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY, title TEXT, author TEXT, category TEXT,
    color TEXT, cover_url TEXT);
CREATE TABLE IF NOT EXISTS tracks (
    id INTEGER PRIMARY KEY, title TEXT, artist TEXT, color TEXT,
    audio_url TEXT, bpm INTEGER, root_hz REAL);
CREATE TABLE IF NOT EXISTS chapters (
    id INTEGER PRIMARY KEY, title TEXT, body TEXT, photo_url TEXT, caption TEXT);
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, name TEXT, email TEXT, message TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP);
"""

# Swap in your own details here. Empty URLs mean "use a placeholder".
SEED = {
    "profile": [{
        "name": "Shubham Sharma",
        "email": "shubhamsharma252006@gmail.com",
        "phone": "+91 9015341994",
        "socials": json.dumps([
            {"label": "GitHub", "url": "https://github.com/shubhamsharma200212-coder"},
            {"label": "LinkedIn", "url": "https://www.linkedin.com/in/shubham-sharma-62a160379/"},
            {"label": "Instagram", "url": "https://www.instagram.com/sharma_shubham6472/"},
        ]),
    }],
    "timeline": [
        {"year": "2021", "title": "Hello, World", "description": "Wrote my first Python script.", "note": "it printed twice!"},
        {"year": "2022", "title": "First website", "description": "Built a page for a college club.", "note": "so much CSS"},
        {"year": "2024", "title": "First internship", "description": "Shipped features used by real people.", "note": "learned Git properly"},
        {"year": "2026", "title": "Full-stack builder", "description": "Designing and coding complete apps.", "note": "still learning"},
    ],
    "books": [
        {"title": "Clean Code", "author": "Robert C. Martin", "category": "Craft", "color": "#111111", "cover_url": ""},
        {"title": "The Design of Everyday Things", "author": "Don Norman", "category": "Design", "color": "#FF3B1D", "cover_url": ""},
        {"title": "Atomic Habits", "author": "James Clear", "category": "Growth", "color": "#2F5D50", "cover_url": ""},
        {"title": "Deep Work", "author": "Cal Newport", "category": "Focus", "color": "#274690", "cover_url": ""},
                {"title": "The Pragmatic Programmer", "author": "Thomas & Hunt", "category": "Craft", "color": "#E8D8B0", "cover_url": ""},
        {"title": "Grokking Algorithms", "author": "Aditya Bhargava", "category": "Craft", "color": "#7A1F1F", "cover_url": ""},
        {"title": "Refactoring", "author": "Martin Fowler", "category": "Craft", "color": "#1F3A5F", "cover_url": ""},
        {"title": "Zero to One", "author": "Peter Thiel", "category": "Startup", "color": "#3E7CB1", "cover_url": ""},
        {"title": "The Lean Startup", "author": "Eric Ries", "category": "Startup", "color": "#2A6F97", "cover_url": ""},
        {"title": "Hooked", "author": "Nir Eyal", "category": "Design", "color": "#F2C14E", "cover_url": ""},
        {"title": "Steal Like an Artist", "author": "Austin Kleon", "category": "Design", "color": "#222222", "cover_url": ""},
        {"title": "Ikigai", "author": "García & Miralles", "category": "Growth", "color": "#9AD1D4", "cover_url": ""},
        {"title": "The Psychology of Money", "author": "Morgan Housel", "category": "Growth", "color": "#EDE6D6", "cover_url": ""},
    ],
          "tracks": [
        {"title": "The Night We Met", "artist": "Lord Huron", "color": "#FF3B1D", "audio_url": "audio/Lord Huron The Night We Met Official Audio.mp3", "bpm": 78, "root_hz": 220.0},
        {"title": "Young Dumb & Broke", "artist": "Khalid", "color": "#274690", "audio_url": "audio/Khalid - Young Dumb & Broke (Lyrics).mp3", "bpm": 90, "root_hz": 174.6},
        {"title": "Hope", "artist": "XXXTENTACION", "color": "#2F5D50", "audio_url": "audio/Hope.mp3", "bpm": 102, "root_hz": 261.6},
        {"title": "Life Goes On", "artist": "Bagghe-e SMG", "color": "#2F5D50", "audio_url": "audio/Life Goes On.mp3", "bpm": 102, "root_hz": 261.6},
    ],
    "chapters": [
        {"title": "The Beginning", "body": "Curiosity came first. I wanted to know how websites worked.", "photo_url": "", "caption": "day one"},
        {"title": "Breaking Things", "body": "Every bug taught me something a tutorial had skipped.", "photo_url": "", "caption": "oops"},
        {"title": "Making Things", "body": "I started building tools that my friends actually used.", "photo_url": "", "caption": "it works!"},
        {"title": "What's Next", "body": "Better products, kinder interfaces and more chai.", "photo_url": "", "caption": "to be continued"},
    ],
}


def init_db():
    """Create tables, then seed any table that is still empty."""
    with connect() as conn:
        conn.executescript(SCHEMA)
        for table, rows in SEED.items():
            if conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]:
                continue
            for row in rows:
                columns = ", ".join(row)
                marks = ", ".join("?" for _ in row)
                conn.execute(f"INSERT INTO {table} ({columns}) VALUES ({marks})", list(row.values()))


def fetch_all(table):
    # Only ever call this with our own table names, never with user input.
    with connect() as conn:
        return [dict(r) for r in conn.execute(f"SELECT * FROM {table} ORDER BY id")]