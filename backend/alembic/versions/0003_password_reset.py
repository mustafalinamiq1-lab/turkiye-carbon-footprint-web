"""Add password reset code & expiry columns to users table."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0003_password_reset"
down_revision = "0002_email_verification"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(sa.Column("reset_code", sa.String(length=12), nullable=True))
        batch_op.add_column(
            sa.Column("reset_code_expires_at", sa.DateTime(timezone=True), nullable=True)
        )


def downgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_column("reset_code_expires_at")
        batch_op.drop_column("reset_code")
