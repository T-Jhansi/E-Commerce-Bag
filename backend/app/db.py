"""Tiny document store: one table, one JSON blob per record.

The JSON shape is exactly the frontend's TypeScript types (src/lib/types.ts,
camelCase), so the Next.js app can swap its localStorage stores for API calls
without any mapping layer.
"""
import re
from contextlib import contextmanager

from sqlalchemy import JSON, String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from .config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
)


class Base(DeclarativeBase):
    pass


class Document(Base):
    __tablename__ = "documents"
    collection: Mapped[str] = mapped_column(String(32), primary_key=True)
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)


def init_db() -> None:
    Base.metadata.create_all(engine)


@contextmanager
def session():
    with Session(engine) as s:
        yield s


def list_docs(s: Session, collection: str) -> list[dict]:
    rows = s.scalars(select(Document).where(Document.collection == collection)).all()
    return [r.data for r in rows]


def get_doc(s: Session, collection: str, id_: str) -> dict | None:
    row = s.get(Document, (collection, id_))
    return row.data if row else None


def save_doc(s: Session, collection: str, doc: dict) -> dict:
    row = s.get(Document, (collection, doc["id"]))
    if row:
        row.data = doc
    else:
        s.add(Document(collection=collection, id=doc["id"], data=doc))
    s.commit()
    return doc


def delete_doc(s: Session, collection: str, id_: str) -> bool:
    row = s.get(Document, (collection, id_))
    if not row:
        return False
    s.delete(row)
    s.commit()
    return True


def next_id(s: Session, collection: str, prefix: str, start: int = 1001, width: int = 0) -> str:
    """ORD-1001, ORD-1002, ... (width>0 zero-pads, e.g. BAG-001)."""
    nums = [
        int(m.group(1))
        for d in list_docs(s, collection)
        if (m := re.search(r"(\d+)$", d["id"]))
    ]
    n = max(nums) + 1 if nums else start
    return f"{prefix}-{str(n).zfill(width)}"
