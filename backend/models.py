from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DECIMAL, DateTime, func
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    amount = Column(DECIMAL(10, 2), nullable=False)
    description = Column(String(255), nullable=True)
    category = Column(String(50), nullable=True)
    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )
