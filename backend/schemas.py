from datetime import datetime
from decimal import Decimal
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field, computed_field, model_validator


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="Natural language expense message")

    @model_validator(mode="after")
    def strip_message(self):
        if not self.message.strip():
            raise ValueError("Message cannot be empty or blank")
        self.message = self.message.strip()
        return self


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: float
    category: str
    description: str
    created_at: datetime

    @computed_field
    @property
    def title(self) -> str:
        """Alias for description to guarantee frontend compatibility."""
        return self.description or ""

    @computed_field
    @property
    def date(self) -> str:
        """Formatted human-readable date for frontend compatibility (e.g. 'Nov 10')."""
        if self.created_at:
            return self.created_at.strftime("%b %d")
        return ""


class ExpenseCreateRequest(BaseModel):
    amount: float = Field(..., gt=0, description="Expense amount must be greater than zero")
    category: str = Field(..., min_length=1, max_length=50, description="Expense category")
    description: Optional[str] = Field(None, max_length=255, description="Expense description")
    title: Optional[str] = Field(None, max_length=255, description="Frontend alias for description")
    date: Optional[str] = Field(None, description="Optional date string (e.g. '2026-11-12' or 'Today')")

    @model_validator(mode="after")
    def validate_and_normalize(self):
        desc = (self.description or self.title or "").strip()
        if not desc:
            raise ValueError("Description or title must be provided and cannot be empty")
        self.description = desc
        cat = self.category.strip()
        if not cat:
            raise ValueError("Category cannot be empty")
        self.category = cat
        return self


class ExpenseUpdateRequest(BaseModel):
    amount: float = Field(..., gt=0, description="Expense amount must be greater than zero")
    category: str = Field(..., min_length=1, max_length=50, description="Expense category")
    description: Optional[str] = Field(None, max_length=255, description="Expense description")
    title: Optional[str] = Field(None, max_length=255, description="Frontend alias for description")

    @model_validator(mode="after")
    def validate_and_normalize(self):
        desc = (self.description or self.title or "").strip()
        if not desc:
            raise ValueError("Description or title must be provided and cannot be empty")
        self.description = desc
        cat = self.category.strip()
        if not cat:
            raise ValueError("Category cannot be empty")
        self.category = cat
        return self


class ExtractedExpensePreview(BaseModel):
    amount: float
    category: str
    description: str
    title: str = ""
    date: Optional[str] = None
    confidence: float = 1.0

    @model_validator(mode="after")
    def sync_title(self):
        if not self.title and self.description:
            self.title = self.description
        return self


class ChatResponse(BaseModel):
    message: str = "Expense preview generated"
    reply: str = "I found an expense. Review and confirm to save it:"
    amount: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None
    title: str = ""
    expense: Optional[ExtractedExpensePreview] = None
    expenses: list[ExtractedExpensePreview] = Field(default_factory=list)
    requires_confirmation: bool = True

    @model_validator(mode="after")
    def sync_aliases(self):
        if not self.reply:
            self.reply = self.message
        if not self.title and self.description:
            self.title = self.description
        return self


class DeleteExpenseResponse(BaseModel):
    message: str
    id: int
    success: bool = True


class SummaryTrends(BaseModel):
    total_spent: list[float] = Field(default_factory=list)
    total_transactions: list[int] = Field(default_factory=list)
    average_expense: list[float] = Field(default_factory=list)


class SummaryVsLastMonth(BaseModel):
    total_spent: Optional[float] = None
    total_transactions: Optional[int] = None
    average_expense: Optional[float] = None


class SummaryBudget(BaseModel):
    spent: float = 0.0
    total: float = 0.0


class SummaryResponse(BaseModel):
    total_spent: float
    total_transactions: int
    average_expense: float
    trends: Optional[SummaryTrends] = None
    vs_last_month: Optional[SummaryVsLastMonth] = None
    budget: Optional[SummaryBudget] = None


class CategoryBreakdownItem(BaseModel):
    category: str
    amount: float
    percent: float
