"""
Expense Extraction Service Layer for BudgetBuddy.

Decouples natural language expense extraction from database persistence,
allowing pluggable extractors (regex, future Gemini Flash, etc.) while
guarding against ambiguous or invalid transactions.
"""
from typing import Protocol, Optional
from pydantic import BaseModel, Field
import logging
from parser import parse_expense

logger = logging.getLogger("budgetbuddy.extractor")


class ExtractedExpense(BaseModel):
    amount: float = Field(..., gt=0, description="Extracted numerical amount")
    category: str = Field(..., min_length=1, description="Extracted category name")
    description: str = Field(..., min_length=1, description="Original or cleaned message")
    is_ambiguous: bool = Field(False, description="Flag indicating if extraction has low confidence or ambiguity")
    confidence: float = Field(1.0, ge=0.0, le=1.0, description="Extraction confidence score (0.0 to 1.0)")


class ExpenseExtractor(Protocol):
    """Protocol defining the interface for expense extraction services."""

    def extract(self, text: str) -> Optional[ExtractedExpense]:
        """
        Extract an expense from natural language text.
        Returns None or ExtractedExpense.
        """
        ...


class RegexExpenseExtractor:
    """
    Existing regex-based extractor.
    Uses the baseline parse_expense logic from parser.py.
    """

    def extract(self, text: str) -> Optional[ExtractedExpense]:
        clean_text = text.strip()
        if not clean_text:
            return None

        parsed = parse_expense(clean_text)
        if not parsed:
            return None

        raw_amount = parsed.get("amount")
        raw_category = parsed.get("category", "").strip()

        # Check for invalid or ambiguous values
        if raw_amount is None or raw_amount <= 0 or not raw_category:
            logger.info("Regex extractor marked input as ambiguous: %s", clean_text)
            return ExtractedExpense(
                amount=max(float(raw_amount or 0.0), 0.01) if raw_amount else 0.01,
                category=raw_category or "Uncategorized",
                description=clean_text,
                is_ambiguous=True,
                confidence=0.0,
            )

        return ExtractedExpense(
            amount=float(raw_amount),
            category=raw_category,
            description=clean_text,
            is_ambiguous=False,
            confidence=1.0,
        )


class FutureGeminiExpenseExtractor:
    """
    Architecture placeholder for future Gemini Flash LLM extraction.
    Integrates when Gemini API keys and google-genai are configured.
    """

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key

    def extract(self, text: str) -> Optional[ExtractedExpense]:
        raise NotImplementedError(
            "Gemini extraction service is not yet enabled. Set up Gemini Flash credentials to activate."
        )


def get_expense_extractor() -> ExpenseExtractor:
    """
    FastAPI dependency returning the active extractor instance.
    Defaults to RegexExpenseExtractor.
    """
    return RegexExpenseExtractor()
