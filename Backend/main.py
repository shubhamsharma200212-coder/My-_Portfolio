import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field

from database import connect, fetch_all, init_db

FRONTEND = Path(__file__).parent.parent / "Frontend"

init_db()
app = FastAPI(title="Portfolio API") 


def get_profile():
    profile = fetch_all("profile")[0]
    profile["socials"] = json.loads(profile["socials"])
    return profile


class Message(BaseModel):
    """Rules an incoming contact message must pass."""
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=80)
    email: str = Field(max_length=120, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    message: str = Field(min_length=5, max_length=2000)


@app.get("/api/profile")
def profile():
    return get_profile()


@app.get("/api/timeline")
def timeline():
    return fetch_all("timeline")


@app.get("/api/books")
def books():
    return fetch_all("books")


@app.get("/api/tracks")
def tracks():
    return fetch_all("tracks")


@app.get("/api/chapters")
def chapters():
    return fetch_all("chapters")


@app.get("/api/portfolio")
def portfolio():
    return {
        "profile": get_profile(),
        "timeline": fetch_all("timeline"),
        "books": fetch_all("books"),
        "tracks": fetch_all("tracks"),
        "chapters": fetch_all("chapters"),
    }


@app.post("/api/contact", status_code=201)
def contact(msg: Message):
    with connect() as conn:
        conn.execute(
            "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
            (msg.name, msg.email, msg.message),
        )
    return {"ok": True}


# Keep this last, so it doesn't swallow the /api routes.
app.mount("/", StaticFiles(directory=FRONTEND, html=True), name="frontend")