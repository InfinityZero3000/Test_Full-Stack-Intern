import uuid
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User
from app.models.package import Package
from app.models.transaction import Transaction
from app.models.credit_log import CreditLog
from app.models.user_feature import UserFeature
from app.models.enums import TransactionStatus, CreditLogType
from app.services.mock_payment import MockPaymentService
from app.schemas.credit import PurchaseRequest, PurchaseResponse

class CreditService:
    @staticmethod
    def purchase_package(db: Session, user: User, request: PurchaseRequest) -> PurchaseResponse:
        # Replayed requests must not create new money-like side effects.
        existing_txn = db.query(Transaction).filter(
            Transaction.idempotency_key == request.idempotencyKey
        ).first()

        if existing_txn:
            return PurchaseResponse(
                transactionId=existing_txn.id,
                status=existing_txn.status,
                creditsAdded=existing_txn.credits if existing_txn.status == TransactionStatus.SUCCESS else 0,
                currentCredits=user.current_credits,
                unlockedFeatures=[],
            )

        # 2. Validate Package
        package = db.query(Package).filter(Package.id == request.packageId).first()
        if not package:
            raise HTTPException(status_code=404, detail="Package not found")
        if not package.is_active:
            raise HTTPException(status_code=400, detail="Package is inactive")

        # 3. Mock Payment
        payment_result = MockPaymentService.process_payment(float(package.price))
        payment_status = TransactionStatus.SUCCESS if payment_result["status"] == "SUCCESS" else TransactionStatus.FAILED

        new_features_codes = []

        try:
            # Lock the wallet row so concurrent purchases cannot overwrite the balance.
            user_lock = db.query(User).filter(User.id == user.id).with_for_update().first()

            # Snapshot purchase values so later package edits do not rewrite history.
            new_txn = Transaction(
                user_id=user_lock.id,
                package_id=package.id,
                package_name=package.name,
                amount=package.price,
                credits=package.credits,
                status=payment_status,
                payment_method="MOCK_PAYMENT",
                payment_ref=payment_result["payment_ref"],
                idempotency_key=request.idempotencyKey
            )
            db.add(new_txn)
            db.flush() # flush to get the new_txn.id if needed

            if payment_status == TransactionStatus.SUCCESS:
                # Add Credits
                user_lock.current_credits += package.credits

                # Create Audit Log
                credit_log = CreditLog(
                    user_id=user_lock.id,
                    transaction_id=new_txn.id,
                    type=CreditLogType.PURCHASE,
                    amount=package.credits,
                    balance_after=user_lock.current_credits,
                    description=f"Purchased package: {package.name}"
                )
                db.add(credit_log)

                # Unlock Features
                # Only insert if the user doesn't already have the feature
                existing_user_features = {uf.feature_id for uf in user_lock.features}
                for pf in package.package_features:
                    if pf.feature_id not in existing_user_features:
                        new_user_feature = UserFeature(
                            user_id=user_lock.id,
                            feature_id=pf.feature_id,
                            unlocked_by_package_id=package.id
                        )
                        db.add(new_user_feature)
                        new_features_codes.append(pf.feature.code)

            db.commit()

            return PurchaseResponse(
                transactionId=new_txn.id,
                status=payment_status,
                creditsAdded=package.credits if payment_status == TransactionStatus.SUCCESS else 0,
                currentCredits=user_lock.current_credits,
                unlockedFeatures=new_features_codes
            )

        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=500, detail=str(e))
