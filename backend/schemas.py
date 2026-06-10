from pydantic import BaseModel, ConfigDict
from decimal import Decimal

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    message: str
    amount: float
    category: str
    description: str

class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: Decimal
    category: str
    description: str

class ExpenseUpdateRequest(BaseModel):
    amount: float
    category: str
    description: str

# ── Renamed fields + float types to match frontend contract ──────────────────
class SummaryResponse(BaseModel):
    total_spent: float          # was: total_amount  (Decimal)
    total_transactions: int     # was: total_count   (int, name change only)
    average_expense: float      # was: average_amount (Decimal)

# ── Added `percent` field; amount is now float ───────────────────────────────
class CategoryBreakdownItem(BaseModel):
    category: str
    amount: float               # was: total_amount (Decimal)
    percent: float              # NEW: computed in the endpoint, not in SQL