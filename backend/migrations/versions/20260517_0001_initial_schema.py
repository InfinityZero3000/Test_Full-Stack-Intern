"""initial schema

Revision ID: 20260517_0001
Revises:
Create Date: 2026-05-17 00:00:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20260517_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


role_enum = sa.Enum("USER", "ADMIN", name="role")
transaction_status_enum = sa.Enum("PENDING", "SUCCESS", "FAILED", name="transactionstatus")
credit_log_type_enum = sa.Enum("PURCHASE", "USAGE", "ADJUSTMENT", name="creditlogtype")


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.Column("password_hash", sa.String(), nullable=False),
        sa.Column("full_name", sa.String(), nullable=True),
        sa.Column("role", role_enum, nullable=False),
        sa.Column("current_credits", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)

    op.create_table(
        "features",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("code", sa.String(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_features_code"), "features", ["code"], unique=True)

    op.create_table(
        "packages",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("price", sa.DECIMAL(), nullable=False),
        sa.Column("credits", sa.Integer(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "package_features",
        sa.Column("package_id", sa.Uuid(), nullable=False),
        sa.Column("feature_id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["feature_id"], ["features.id"]),
        sa.ForeignKeyConstraint(["package_id"], ["packages.id"]),
        sa.PrimaryKeyConstraint("package_id", "feature_id"),
        sa.UniqueConstraint("package_id", "feature_id", name="uq_package_feature"),
    )
    op.create_index(op.f("ix_package_features_feature_id"), "package_features", ["feature_id"], unique=False)
    op.create_index(op.f("ix_package_features_package_id"), "package_features", ["package_id"], unique=False)

    op.create_table(
        "transactions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("package_id", sa.Uuid(), nullable=False),
        sa.Column("package_name", sa.String(), nullable=False),
        sa.Column("amount", sa.DECIMAL(), nullable=False),
        sa.Column("credits", sa.Integer(), nullable=False),
        sa.Column("status", transaction_status_enum, nullable=False),
        sa.Column("payment_method", sa.String(), nullable=False),
        sa.Column("payment_ref", sa.String(), nullable=True),
        sa.Column("idempotency_key", sa.String(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["package_id"], ["packages.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_transactions_idempotency_key"), "transactions", ["idempotency_key"], unique=True)
    op.create_index(op.f("ix_transactions_package_id"), "transactions", ["package_id"], unique=False)
    op.create_index(op.f("ix_transactions_user_id"), "transactions", ["user_id"], unique=False)

    op.create_table(
        "credit_logs",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("transaction_id", sa.Uuid(), nullable=True),
        sa.Column("type", credit_log_type_enum, nullable=False),
        sa.Column("amount", sa.Integer(), nullable=False),
        sa.Column("balance_after", sa.Integer(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["transaction_id"], ["transactions.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_credit_logs_transaction_id"), "credit_logs", ["transaction_id"], unique=False)
    op.create_index(op.f("ix_credit_logs_user_id"), "credit_logs", ["user_id"], unique=False)

    op.create_table(
        "user_features",
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("feature_id", sa.Uuid(), nullable=False),
        sa.Column("unlocked_by_package_id", sa.Uuid(), nullable=False),
        sa.Column("unlocked_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["feature_id"], ["features.id"]),
        sa.ForeignKeyConstraint(["unlocked_by_package_id"], ["packages.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("user_id", "feature_id"),
        sa.UniqueConstraint("user_id", "feature_id", name="uq_user_feature"),
    )
    op.create_index(op.f("ix_user_features_feature_id"), "user_features", ["feature_id"], unique=False)
    op.create_index(op.f("ix_user_features_unlocked_by_package_id"), "user_features", ["unlocked_by_package_id"], unique=False)
    op.create_index(op.f("ix_user_features_user_id"), "user_features", ["user_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_user_features_user_id"), table_name="user_features")
    op.drop_index(op.f("ix_user_features_unlocked_by_package_id"), table_name="user_features")
    op.drop_index(op.f("ix_user_features_feature_id"), table_name="user_features")
    op.drop_table("user_features")
    op.drop_index(op.f("ix_credit_logs_user_id"), table_name="credit_logs")
    op.drop_index(op.f("ix_credit_logs_transaction_id"), table_name="credit_logs")
    op.drop_table("credit_logs")
    op.drop_index(op.f("ix_transactions_user_id"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_package_id"), table_name="transactions")
    op.drop_index(op.f("ix_transactions_idempotency_key"), table_name="transactions")
    op.drop_table("transactions")
    op.drop_index(op.f("ix_package_features_package_id"), table_name="package_features")
    op.drop_index(op.f("ix_package_features_feature_id"), table_name="package_features")
    op.drop_table("package_features")
    op.drop_table("packages")
    op.drop_index(op.f("ix_features_code"), table_name="features")
    op.drop_table("features")
    op.drop_index(op.f("ix_users_email"), table_name="users")
    op.drop_table("users")
    credit_log_type_enum.drop(op.get_bind(), checkfirst=True)
    transaction_status_enum.drop(op.get_bind(), checkfirst=True)
    role_enum.drop(op.get_bind(), checkfirst=True)
