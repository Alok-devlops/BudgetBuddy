import re

def parse_expense(message: str):

    message = message.lower()

    pattern = r"spent\s+(\d+)\s+on\s+(.+)"

    match = re.search(pattern, message)

    if not match:
        return None

    amount = float(match.group(1))
    category = match.group(2).strip()

    return {
        "amount": amount,
        "category": category
    }