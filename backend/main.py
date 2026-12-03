import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, get_db, init_db
from models import Expense
from schemas import (
    ChatRequest,
    ChatResponse,
    ExpenseCreateRequest,
    ExpenseResponse,
    ExpenseUpdateRequest,
    ExtractedExpensePreview,
    DeleteExpenseResponse,
    SummaryResponse,
    CategoryBreakdownItem,
)
from extractor import ExpenseExtractor, get_expense_extractor
import crud

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("budgetbuddy.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Safe startup initialization & migration verification
    try:
        init_db(engine)
        logger.info("Database schema initialized and verified.")
    except Exception as exc:
        logger.error("Failed to connect/initialize database on startup: %s", exc)
    yield


app = FastAPI(title="BudgetBuddy API", version="2.0.0", lifespan=lifespan)

# CORS configuration supporting common frontend development ports
cors_origins_env = os.getenv("CORS_ORIGINS")
if cors_origins_env:
    allow_origins = [orig.strip() for orig in cors_origins_env.split(",") if orig.strip()]
else:
    allow_origins = [
        "http://localhost:8080",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:5173",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "BudgetBuddy Backend Running", "status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    extractor: ExpenseExtractor = Depends(get_expense_extractor),
):
    """
    Non-persisting natural language expense parser / preview generator.
    Extracts expense details from text without writing to or committing to the database.
    """
    text = request.message.strip()
    if not text:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    # 1. Extraction step (pure parsing, ZERO database interaction)
    extracted = extractor.extract(text)

    # 2. Reject unparseable or ambiguous expenses
    if not extracted or extracted.is_ambiguous:
        logger.info("Extraction failed or ambiguous for message: '%s'", text)
        raise HTTPException(
            status_code=400,
            detail="Could not extract expense from your message. Try a format like: 'Spent 200 on pizza'."
        )

    preview = ExtractedExpensePreview(
        amount=extracted.amount,
        category=extracted.category,
        description=extracted.description,
        title=extracted.description,
        confidence=extracted.confidence,
    )

    return ChatResponse(
        message="Expense preview generated",
        reply=f"I found an expense of ₹{extracted.amount:g} under {extracted.category}. Review and confirm to save it:",
        amount=preview.amount,
        category=preview.category,
        description=preview.description,
        title=preview.title,
        expense=preview,
        expenses=[preview],
        requires_confirmation=True,
    )


@app.post("/expenses", response_model=ExpenseResponse, status_code=201)
def create_expense(
    request: ExpenseCreateRequest,
    db: Session = Depends(get_db),
):
    """
    Dedicated expense persistence endpoint.
    Persists a validated expense to the database only upon explicit user confirmation.
    """
    try:
        expense = crud.create_expense(
            db=db,
            amount=request.amount,
            category=request.category,
            description=request.description,
        )
        logger.info(
            "Explicitly persisted expense id=%d, amount=%.2f, category=%s",
            expense.id,
            float(expense.amount),
            expense.category,
        )
        return ExpenseResponse.model_validate(expense)
    except Exception:
        db.rollback()
        logger.exception("Failed to persist expense to database")
        raise HTTPException(
            status_code=500,
            detail="Failed to persist expense to database"
        )


@app.get("/expenses", response_model=list[ExpenseResponse])
def get_expenses(
    limit: int = Query(50, ge=1, le=500, description="Maximum number of expenses to retrieve"),
    db: Session = Depends(get_db),
):
    try:
        expenses = crud.get_expenses(db, limit=limit)
        return expenses
    except Exception:
        logger.exception("Failed to retrieve expenses")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve expenses"
        )


@app.get("/expenses/{expense_id}", response_model=ExpenseResponse)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = crud.get_expense_by_id(db, expense_id)
    if not expense:
        logger.warning("Expense with id %d not found", expense_id)
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )
    return expense


@app.put("/expenses/{expense_id}", response_model=ExpenseResponse)
def update_expense(
    expense_id: int,
    payload: ExpenseUpdateRequest,
    db: Session = Depends(get_db),
):
    expense = crud.get_expense_by_id(db, expense_id)
    if not expense:
        logger.warning("Cannot update: Expense with id %d not found", expense_id)
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )

    try:
        updated = crud.update_expense(
            db=db,
            expense=expense,
            amount=payload.amount,
            category=payload.category,
            description=payload.description or "",
        )
        logger.info("Updated expense id=%d", expense_id)
        return updated
    except Exception:
        db.rollback()
        logger.exception("Failed to update expense id=%d", expense_id)
        raise HTTPException(
            status_code=500,
            detail="Failed to update expense"
        )


@app.delete("/expenses/{expense_id}", response_model=DeleteExpenseResponse)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = crud.get_expense_by_id(db, expense_id)
    if not expense:
        logger.warning("Cannot delete: Expense with id %d not found", expense_id)
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )

    try:
        crud.delete_expense(db, expense)
        logger.info("Deleted expense id=%d", expense_id)
        return DeleteExpenseResponse(
            message=f"Expense {expense_id} deleted successfully",
            id=expense_id,
            success=True,
        )
    except Exception:
        db.rollback()
        logger.exception("Failed to delete expense id=%d", expense_id)
        raise HTTPException(
            status_code=500,
            detail="Failed to delete expense"
        )


@app.get("/summary", response_model=SummaryResponse)
def get_summary(db: Session = Depends(get_db)):
    try:
        count, spent, avg = crud.get_summary_stats(db)
        return SummaryResponse(
            total_spent=spent,
            total_transactions=count,
            average_expense=avg,
        )
    except Exception:
        logger.exception("Failed to calculate summary")
        raise HTTPException(
            status_code=500,
            detail="Failed to calculate summary"
        )


@app.get("/category-breakdown", response_model=list[CategoryBreakdownItem])
def get_category_breakdown(db: Session = Depends(get_db)):
    try:
        rows = crud.get_category_breakdown_stats(db)
        grand_total = sum(amount for _, amount in rows)

        return [
            CategoryBreakdownItem(
                category=cat,
                amount=amount,
                percent=round((amount / grand_total) * 100, 1) if grand_total > 0 else 0.0,
            )
            for cat, amount in rows
        ]
    except Exception:
        logger.exception("Failed to calculate category breakdown")
        raise HTTPException(
            status_code=500,
            detail="Failed to calculate category breakdown"
        )
