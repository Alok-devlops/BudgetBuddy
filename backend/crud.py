"""
CRUD Operations for BudgetBuddy.
Encapsulates database queries and transactions.
"""
from typing import Optional
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import func
from models import Expense
from extractor import ExtractedExpense


def create_expense(
    db: Session,
    amount: float,
    category: str,
    description: str,
) -> Expense:
    """Explicitly creates and persists an Expense record from validated user input."""
    expense = Expense(
        amount=Decimal(str(amount)),
        category=category,
        description=description,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


def create_expense_from_extracted(db: Session, extracted: ExtractedExpense) -> Expense:
    """Creates and persists an Expense record from extracted data."""
    expense = Expense(
        amount=Decimal(str(extracted.amount)),
        category=extracted.category,
        description=extracted.description,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


def get_expenses(db: Session, limit: int = 50, offset: int = 0) -> list[Expense]:
    """Retrieves expenses ordered by newest first with limit and offset."""
    return (
        db.query(Expense)
        .order_by(Expense.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_expense_by_id(db: Session, expense_id: int) -> Optional[Expense]:
    """Retrieves a single expense by primary key."""
    return db.query(Expense).filter(Expense.id == expense_id).first()


def update_expense(
    db: Session,
    expense: Expense,
    amount: float,
    category: str,
    description: str,
) -> Expense:
    """Updates fields on an existing Expense record."""
    expense.amount = Decimal(str(amount))
    expense.category = category
    expense.description = description
    db.commit()
    db.refresh(expense)
    return expense


def delete_expense(db: Session, expense: Expense) -> None:
    """Deletes an existing Expense record."""
    db.delete(expense)
    db.commit()


def get_summary_stats(db: Session) -> tuple[int, float, float]:
    """Calculates aggregate total_count, total_spent, average_expense."""
    total_count, total_amount, average_amount = (
        db.query(
            func.count(Expense.id),
            func.sum(Expense.amount),
            func.avg(Expense.amount),
        )
        .select_from(Expense)
        .one()
    )
    count = int(total_count or 0)
    spent = float(total_amount or 0.0)
    avg = round(float(average_amount or 0.0), 2)
    return count, spent, avg


def get_category_breakdown_stats(db: Session) -> list[tuple[str, float]]:
    """Calculates category grouped totals ordered by amount desc."""
    rows = (
        db.query(
            Expense.category,
            func.sum(Expense.amount).label("total_amount"),
        )
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
        .all()
    )
    return [(row.category or "uncategorized", float(row.total_amount or 0.0)) for row in rows]
