"""Load the demo catalogue and dealers from seed/*.json into an empty database."""
import json
from pathlib import Path

from . import db

SEED_DIR = Path(__file__).resolve().parent.parent / "seed"


def seed_if_empty() -> None:
    with db.session() as s:
        for collection in ("products", "dealers"):
            if db.list_docs(s, collection):
                continue
            for doc in json.loads((SEED_DIR / f"{collection}.json").read_text(encoding="utf-8")):
                db.save_doc(s, collection, doc)


if __name__ == "__main__":
    db.init_db()
    seed_if_empty()
    print("Seeded.")
