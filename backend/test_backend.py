"""
Comprehensive Backend Test Suite for BudgetBuddy — Phase A: Persistence Safety & Privacy.

Verifies:
1. POST /chat NEVER creates or commits database records (pure extraction preview).
2. ChatResponse includes requires_confirmation=True and batch-ready expenses list.
3. POST /expenses is the dedicated persistence endpoint (commits only upon explicit invocation).
4. Preview-cancel workflow leaves database unchanged.
5. Preview-edit-confirm-save workflow persists edited user values.
6. Input validation on both /chat and /expenses.
7. Expense retrieval, update, delete, summary, and category-breakdown.
"""
import sys
import os
from pathlib import Path

# Set test database before any application modules are imported
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

# Ensure backend directory is in python path
backend_dir = Path(__file__).resolve().parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

from models import Base, Expense
from database import get_db
from main import app
import crud


def setup_test_db():
    """Sets up an isolated in-memory SQLite database for test execution."""
    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    return client, TestingSessionLocal


def run_all_tests():
    print("=" * 65)
    print("Running BudgetBuddy Phase A Backend Test Suite")
    print("=" * 65)

    client, SessionLocal = setup_test_db()
    passed = 0
    total = 0

    def assert_test(condition: bool, name: str):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f"  [PASS] {name}")
        else:
            print(f"  [FAIL] {name}")
            raise AssertionError(f"Test failed: {name}")

    # 1. Health check
    res = client.get("/")
    assert_test(res.status_code == 200, "GET / returns 200 OK")
    assert_test(res.json().get("status") == "ok", "GET / status payload check")

    # -------------------------------------------------------------
    # 2. Phase A Safety: POST /chat MUST NOT persist to the database
    # -------------------------------------------------------------
    db = SessionLocal()
    initial_count = db.query(Expense).count()
    db.close()
    assert_test(initial_count == 0, "Database starts completely empty (0 records)")

    res_chat = client.post("/chat", json={"message": "Spent 250 on pizza"})
    assert_test(res_chat.status_code == 200, "POST /chat valid expense returns 200 preview")
    chat_data = res_chat.json()
    assert_test(chat_data["amount"] == 250.0, "Chat preview amount is 250.0")
    assert_test(chat_data["category"] == "pizza", "Chat preview category is 'pizza'")
    assert_test(chat_data["requires_confirmation"] is True, "Chat preview requires_confirmation is True")
    assert_test("expense" in chat_data and chat_data["expense"] is not None, "Chat response contains 'expense' preview")
    assert_test("expenses" in chat_data and len(chat_data["expenses"]) == 1, "Chat response contains batch-ready 'expenses' list")
    assert_test(chat_data["expense"]["amount"] == 250.0, "Preview expense amount matches")

    # CRITICAL: Verify database record count is STILL 0 after calling /chat
    db = SessionLocal()
    count_after_chat = db.query(Expense).count()
    db.close()
    assert_test(count_after_chat == 0, "SAFETY CHECK: POST /chat did NOT persist to database (0 records)")

    # 3. Invalid input handling on /chat
    res_blank = client.post("/chat", json={"message": "   "})
    assert_test(res_blank.status_code in (400, 422), "POST /chat empty message rejected with 400/422")

    res_unparseable = client.post("/chat", json={"message": "Hello BudgetBuddy, what can you do?"})
    assert_test(res_unparseable.status_code == 400, "POST /chat unparseable message returns 400 friendly error")

    db = SessionLocal()
    assert_test(db.query(Expense).count() == 0, "Database count remains 0 after invalid /chat requests")
    db.close()

    # -------------------------------------------------------------
    # 4. Phase A Persistence: POST /expenses commits only upon explicit call
    # -------------------------------------------------------------
    expense_payload = {
        "amount": 250.0,
        "category": "Food & Dining",
        "description": "Spent 250 on pizza",
    }
    res_save = client.post("/expenses", json=expense_payload)
    assert_test(res_save.status_code == 201, "POST /expenses persists valid expense with 201 Created")
    saved_data = res_save.json()
    assert_test(saved_data["amount"] == 250.0, "Persisted amount is 250.0")
    assert_test(saved_data["category"] == "Food & Dining", "Persisted category is 'Food & Dining'")
    assert_test(saved_data["description"] == "Spent 250 on pizza", "Persisted description matches")
    assert_test(saved_data["title"] == "Spent 250 on pizza", "Persisted title alias matches")
    assert_test("id" in saved_data and saved_data["id"] is not None, "Persisted record contains generated primary key 'id'")
    assert_test("created_at" in saved_data, "Persisted record contains 'created_at'")
    assert_test("date" in saved_data and len(saved_data["date"]) > 0, "Persisted record contains human-readable 'date'")
    first_expense_id = saved_data["id"]

    db = SessionLocal()
    assert_test(db.query(Expense).count() == 1, "Database count is exactly 1 after explicit POST /expenses")
    db.close()

    # -------------------------------------------------------------
    # 5. Preview-Cancel Workflow: user cancels preview -> nothing saved
    # -------------------------------------------------------------
    res_cancel_preview = client.post("/chat", json={"message": "Spent 80 on snacks"})
    assert_test(res_cancel_preview.status_code == 200, "Preview generated for 'Spent 80 on snacks'")
    # User cancels: frontend discards the preview, does NOT invoke POST /expenses
    db = SessionLocal()
    assert_test(db.query(Expense).count() == 1, "Preview-Cancel check: database count remains 1 (cancelled expense was NOT saved)")
    db.close()

    # -------------------------------------------------------------
    # 6. Preview-Edit-Confirm-Save Workflow: user edits preview before confirming
    # -------------------------------------------------------------
    res_edit_preview = client.post("/chat", json={"message": "Spent 100 on coffee"})
    assert_test(res_edit_preview.status_code == 200, "Preview generated for 'Spent 100 on coffee'")
    # User edits: amount changed from 100 to 120, category changed to Beverages
    edited_payload = {
        "amount": 120.0,
        "category": "Beverages",
        "description": "Spent 100 on coffee (large latte)",
    }
    res_confirm_edited = client.post("/expenses", json=edited_payload)
    assert_test(res_confirm_edited.status_code == 201, "Confirmed edited expense saved with 201")
    edited_data = res_confirm_edited.json()
    assert_test(edited_data["amount"] == 120.0, "Persisted edited amount is 120.0")
    assert_test(edited_data["category"] == "Beverages", "Persisted edited category is 'Beverages'")
    assert_test(edited_data["description"] == "Spent 100 on coffee (large latte)", "Persisted edited description matches")

    db = SessionLocal()
    assert_test(db.query(Expense).count() == 2, "Database count is exactly 2 after confirming edited expense")
    db.close()

    # -------------------------------------------------------------
    # 7. Validation on POST /expenses
    # -------------------------------------------------------------
    res_neg = client.post("/expenses", json={"amount": -20.0, "category": "Food", "description": "Invalid"})
    assert_test(res_neg.status_code == 422, "POST /expenses with negative amount rejected with 422")

    res_zero = client.post("/expenses", json={"amount": 0.0, "category": "Food", "description": "Invalid"})
    assert_test(res_zero.status_code == 422, "POST /expenses with 0 amount rejected with 422")

    res_empty_cat = client.post("/expenses", json={"amount": 50.0, "category": "   ", "description": "Invalid"})
    assert_test(res_empty_cat.status_code == 422, "POST /expenses with empty category rejected with 422")

    res_empty_desc = client.post("/expenses", json={"amount": 50.0, "category": "Food", "description": "   "})
    assert_test(res_empty_desc.status_code == 422, "POST /expenses with empty description rejected with 422")

    db = SessionLocal()
    assert_test(db.query(Expense).count() == 2, "Database count remains 2 after all rejected invalid POST /expenses")
    db.close()

    # Add a 3rd expense for listing, summary, and breakdown tests
    res3 = client.post(
        "/expenses",
        json={"amount": 500.0, "category": "Groceries", "description": "Weekly supermarket groceries"},
    )
    assert_test(res3.status_code == 201, "Created 3rd expense via POST /expenses")

    db = SessionLocal()
    assert_test(db.query(Expense).count() == 3, "Database count is now 3")
    db.close()

    # -------------------------------------------------------------
    # 8. GET /expenses with pagination limit
    # -------------------------------------------------------------
    res_all = client.get("/expenses")
    assert_test(res_all.status_code == 200, "GET /expenses returns 200")
    all_expenses = res_all.json()
    assert_test(len(all_expenses) == 3, "GET /expenses retrieved all 3 expenses")

    res_limited = client.get("/expenses", params={"limit": 2})
    assert_test(res_limited.status_code == 200, "GET /expenses?limit=2 returns 200")
    assert_test(len(res_limited.json()) == 2, "GET /expenses?limit=2 returned exactly 2 items")

    sample = all_expenses[0]
    required_fields = ["id", "amount", "category", "description", "created_at", "title", "date"]
    for field in required_fields:
        assert_test(field in sample, f"ExpenseResponse includes '{field}'")
    assert_test(isinstance(sample["amount"], (int, float)), "ExpenseResponse amount is numeric float")

    # -------------------------------------------------------------
    # 9. GET /expenses/{id} — Retrieve individual expense
    # -------------------------------------------------------------
    res_single = client.get(f"/expenses/{first_expense_id}")
    assert_test(res_single.status_code == 200, "GET /expenses/{id} returns 200 for existing expense")
    assert_test(res_single.json()["id"] == first_expense_id, "GET /expenses/{id} returns correct record")

    res_missing = client.get("/expenses/99999")
    assert_test(res_missing.status_code == 404, "GET /expenses/99999 returns 404 for nonexistent expense")

    # -------------------------------------------------------------
    # 10. PUT /expenses/{id} — Update expense with validation
    # -------------------------------------------------------------
    update_payload = {
        "amount": 275.50,
        "category": "Food & Dining",
        "description": "Artisan pizza dinner",
    }
    res_update = client.put(f"/expenses/{first_expense_id}", json=update_payload)
    assert_test(res_update.status_code == 200, "PUT /expenses/{id} returns 200 on valid update")
    updated_data = res_update.json()
    assert_test(updated_data["amount"] == 275.50, "Updated amount verified")
    assert_test(updated_data["category"] == "Food & Dining", "Updated category verified")
    assert_test(updated_data["description"] == "Artisan pizza dinner", "Updated description verified")
    assert_test(updated_data["title"] == "Artisan pizza dinner", "Updated title matches description")

    res_bad_amt = client.put(f"/expenses/{first_expense_id}", json={"amount": -50, "category": "Food", "description": "test"})
    assert_test(res_bad_amt.status_code == 422, "PUT /expenses/{id} with amount <= 0 rejected with 422")

    res_bad_cat = client.put(f"/expenses/{first_expense_id}", json={"amount": 50, "category": "   ", "description": "test"})
    assert_test(res_bad_cat.status_code == 422, "PUT /expenses/{id} with empty category rejected with 422")

    res_bad_id = client.put("/expenses/99999", json=update_payload)
    assert_test(res_bad_id.status_code == 404, "PUT /expenses/99999 returns 404")

    # -------------------------------------------------------------
    # 11. GET /summary — Aggregate calculations
    # Expenses: 1) 275.50 (Food & Dining), 2) 120.00 (Beverages), 3) 500.00 (Groceries)
    # Total = 895.50, Count = 3, Avg = 298.50
    # -------------------------------------------------------------
    res_summary = client.get("/summary")
    assert_test(res_summary.status_code == 200, "GET /summary returns 200")
    summary = res_summary.json()
    assert_test(summary["total_transactions"] == 3, "Summary total_transactions == 3")
    assert_test(round(summary["total_spent"], 2) == 895.50, "Summary total_spent == 895.50")
    assert_test(round(summary["average_expense"], 2) == 298.50, "Summary average_expense == 298.50")

    # -------------------------------------------------------------
    # 12. GET /category-breakdown — Category grouped totals and percentages
    # -------------------------------------------------------------
    res_breakdown = client.get("/category-breakdown")
    assert_test(res_breakdown.status_code == 200, "GET /category-breakdown returns 200")
    breakdown = res_breakdown.json()
    assert_test(len(breakdown) == 3, "Category breakdown contains 3 distinct categories")
    assert_test(breakdown[0]["category"] == "Groceries", "Top category is Groceries")
    assert_test(breakdown[0]["amount"] == 500.00, "Groceries amount is 500.00")
    pct_sum = sum(item["percent"] for item in breakdown)
    assert_test(99.0 <= pct_sum <= 101.0, f"Percentages sum to ~100% (got {pct_sum}%)")

    # -------------------------------------------------------------
    # 13. DELETE /expenses/{id} — Deletion
    # -------------------------------------------------------------
    res_delete = client.delete(f"/expenses/{first_expense_id}")
    assert_test(res_delete.status_code == 200, "DELETE /expenses/{id} returns 200")
    del_data = res_delete.json()
    assert_test(del_data["success"] is True, "Delete response success is True")
    assert_test(del_data["id"] == first_expense_id, "Delete response contains deleted id")

    res_check = client.get(f"/expenses/{first_expense_id}")
    assert_test(res_check.status_code == 404, "Deleted expense returns 404 on GET")

    res_del_missing = client.delete(f"/expenses/{first_expense_id}")
    assert_test(res_del_missing.status_code == 404, "Deleting already deleted expense returns 404")

    # Final DB check
    db = SessionLocal()
    persisted_count = db.query(Expense).count()
    assert_test(persisted_count == 2, f"Final database check: 2 records remaining (found {persisted_count})")
    remaining_item = db.query(Expense).first()
    assert_test(remaining_item.created_at is not None, "Persisted record contains valid created_at timestamp")
    db.close()

    print("=" * 65)
    print(f"SUCCESS: All {passed}/{total} Phase A backend tests passed!")
    print("=" * 65)
    return True


if __name__ == "__main__":
    success = run_all_tests()
    if not success:
        sys.exit(1)
