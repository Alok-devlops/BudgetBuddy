from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from decimal import Decimal
from database import engine, get_db
from models import Base, Expense
from schemas import ChatRequest, ChatResponse, ExpenseResponse, ExpenseUpdateRequest, SummaryResponse, CategoryBreakdownItem
from parser import parse_expense
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {"message": "BudgetBuddy Backend Running"}

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):

    parsed = parse_expense(request.message)

    if not parsed:
        raise HTTPException(
            status_code=400,
            detail="Could not parse expense. Try: 'Spent 200 on pizza'"
        )

    expense = Expense(
        amount=parsed["amount"],
        category=parsed["category"],
        description=request.message
    )
    try:
        db.add(expense)
        db.commit()
        db.refresh(expense)
    except Exception:
         db.rollback()
         raise HTTPException(
            status_code=500,
            detail="Failed to Create expense"
        )


    return ChatResponse(
        message="Expense saved!",
        amount=float(expense.amount),
        category=expense.category,
        description=expense.description
    )

@app.get("/expenses", response_model=list[ExpenseResponse])
def get_expenses(db: Session = Depends(get_db)):
    expenses = db.query(Expense).order_by(Expense.id.desc()).all()
    return expenses

@app.get("/expenses/{expense_id}", response_model=ExpenseResponse)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )

    return expense

@app.put("/expenses/{expense_id}", response_model=ExpenseResponse)
def update_expense(expense_id: int, payload: ExpenseUpdateRequest, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
 
    if not expense:
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )
 
    expense.amount = payload.amount
    expense.category = payload.category
    expense.description = payload.description
 
    try:
        db.commit()
        db.refresh(expense)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update expense"
        )
 
    return expense
 
@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
 
    if not expense:
        raise HTTPException(
            status_code=404,
            detail=f"Expense with id {expense_id} not found"
        )
 
    try:
        db.delete(expense)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to delete expense"
        )
 
    return {"message": f"Expense {expense_id} deleted successfully"}

@app.get("/summary", response_model=SummaryResponse)
def get_summary(db: Session = Depends(get_db)):
    # SQL query is untouched — same three aggregates as before
    total_count, total_amount, average_amount = (
        db.query(
            func.count(Expense.id),
            func.sum(Expense.amount),
            func.avg(Expense.amount)
        )
        .select_from(Expense)
        .one()
    )

    return SummaryResponse(
        total_spent=float(total_amount or 0),           # renamed + cast
        total_transactions=total_count or 0,            # renamed
        average_expense=float(average_amount or 0),     # renamed + cast
    )
 
@app.get("/category-breakdown", response_model=list[CategoryBreakdownItem])
def get_category_breakdown(db: Session = Depends(get_db)):
    # SQL query is untouched — same GROUP BY / ORDER BY as before
    rows = (
        db.query(
            Expense.category,
            func.sum(Expense.amount).label("total_amount")
        )
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
        .all()
    )

    
    grand_total = sum(float(row.total_amount) for row in rows)

    return [
        CategoryBreakdownItem(
            category=row.category,
            amount=float(row.total_amount),
            percent=round(float(row.total_amount) / grand_total * 100, 1)
            if grand_total > 0 else 0.0,
        )
        for row in rows
    ]