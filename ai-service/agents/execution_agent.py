"""
Execution Agent
----------------
NO Gemini calls here — pure Python data processing.

Reads local JSON datasets and computes real statistics based on
which workflow was selected by DecisionAgent.
"""

import json
import logging
import os

logger = logging.getLogger("execution_agent")

DATASET_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "datasets")


def _load_dataset(filename: str) -> dict:
    """Reads a JSON dataset file from the datasets/ folder."""
    path = os.path.join(DATASET_DIR, filename)
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def _process_sales() -> dict:
    """Computes total, average, and highest sale from sales.json."""
    data = _load_dataset("sales.json")["sales"]
    amounts = [record["amount"] for record in data]

    total_sales = sum(amounts)
    average_sales = round(total_sales / len(amounts), 2) if amounts else 0
    highest_sale = max(amounts) if amounts else 0

    highest_record = next((r for r in data if r["amount"] == highest_sale), None)

    return {
        "totalSales": total_sales,
        "averageSales": average_sales,
        "highestSale": highest_sale,
        "highestSaleProduct": highest_record["product"] if highest_record else None,
        "recordCount": len(data),
    }


def _process_feedback() -> dict:
    """Computes positive/negative counts and average rating from feedback.json."""
    data = _load_dataset("feedback.json")["feedback"]
    ratings = [record["rating"] for record in data]

    # Rating >= 4 counts as positive, <= 2 counts as negative (3 is neutral)
    positive_count = sum(1 for r in ratings if r >= 4)
    negative_count = sum(1 for r in ratings if r <= 2)
    average_rating = round(sum(ratings) / len(ratings), 2) if ratings else 0

    return {
        "positiveReviews": positive_count,
        "negativeReviews": negative_count,
        "neutralReviews": len(ratings) - positive_count - negative_count,
        "averageRating": average_rating,
        "recordCount": len(data),
    }


def _process_attendance() -> dict:
    """Computes attendance percentage, present/absent counts from attendance.json."""
    data = _load_dataset("attendance.json")["attendance"]

    present_count = sum(1 for r in data if r["status"] == "present")
    absent_count = sum(1 for r in data if r["status"] == "absent")
    total = len(data)
    attendance_percentage = round((present_count / total) * 100, 2) if total else 0

    return {
        "presentCount": present_count,
        "absentCount": absent_count,
        "attendancePercentage": attendance_percentage,
        "recordCount": total,
    }


# Maps workflow name -> processing function
WORKFLOW_PROCESSORS = {
    "sales_pipeline": _process_sales,
    "feedback_pipeline": _process_feedback,
    "attendance_pipeline": _process_attendance,
}


def run(workflow: str) -> dict:
    """
    Args:
        workflow (str): The workflow name selected by DecisionAgent
                        (e.g. "feedback_pipeline").

    Returns:
        dict: Structured statistics relevant to that workflow.
    """
    processor = WORKFLOW_PROCESSORS.get(workflow)

    if not processor:
        logger.warning(f"No processor found for workflow '{workflow}'. Returning empty stats.")
        return {"error": f"Unknown workflow '{workflow}'. No statistics available."}

    try:
        return processor()
    except Exception as e:
        logger.error(f"ExecutionAgent failed for workflow '{workflow}': {str(e)}")
        return {"error": f"Failed to process workflow '{workflow}': {str(e)}"}
