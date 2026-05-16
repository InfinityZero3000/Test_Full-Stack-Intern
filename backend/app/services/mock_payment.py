import uuid
import random
from typing import Dict, Any

class MockPaymentService:
    @staticmethod
    def process_payment(amount: float) -> Dict[str, Any]:
        """
        Simulates a payment validation and processing.
        Returns a dictionary with status and reference.
        """
        # Simulate some logic
        is_success = random.random() > 0.05 # 95% success rate
        
        return {
            "status": "SUCCESS" if is_success else "FAILED",
            "payment_ref": f"MOCK_TXN_{uuid.uuid4().hex[:8].upper()}"
        }
