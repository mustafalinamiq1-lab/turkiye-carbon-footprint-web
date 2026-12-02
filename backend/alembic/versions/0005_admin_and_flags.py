"""Add users.is_admin RBAC flag and site_config table for dynamic admin feature flags."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0005_admin_and_flags"
down_revision = "0004_sus_study"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "users" in insp.get_table_names():
        cols = {c["name"] for c in insp.get_columns("users")}
        if "is_admin" not in cols:
            op.add_column(
                "users",
                sa.Column("is_admin", sa.Boolean(), nullable=False, server_default=sa.false()),
            )
    if "site_config" not in insp.get_table_names():
        op.create_table(
            "site_config",
            sa.Column("key", sa.String(length=64), primary_key=True),
            sa.Column("value_json", sa.JSON(), nullable=False),
            sa.Column("updated_by", sa.String(length=255), nullable=False, server_default="system"),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        )


def downgrade() -> None:
    op.drop_table("site_config")
    op.drop_column("users", "is_admin")
