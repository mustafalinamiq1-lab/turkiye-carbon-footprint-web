"""Initial schema: users, calculation_records, emission_factor_versions."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(length=255), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("display_name", sa.String(length=120), nullable=False, server_default=""),
        sa.Column("preferred_language", sa.String(length=5), nullable=False, server_default="tr"),
        sa.Column("kvkk_consent_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "calculation_records",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("label", sa.String(length=120), nullable=False, server_default=""),
        sa.Column("registry_version", sa.String(length=20), nullable=False),
        sa.Column("total_annual_t_co2e", sa.Float(), nullable=False),
        sa.Column("rss_low_annual_t_co2e", sa.Float(), nullable=False),
        sa.Column("rss_high_annual_t_co2e", sa.Float(), nullable=False),
        sa.Column("input_payload", sa.JSON(), nullable=False),
        sa.Column("result_payload", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_calculation_records_user_id", "calculation_records", ["user_id"])

    op.create_table(
        "emission_factor_versions",
        sa.Column("version", sa.String(length=20), primary_key=True),
        sa.Column("release_date", sa.String(length=20), nullable=False),
        sa.Column("license", sa.String(length=40), nullable=False),
        sa.Column("factor_count", sa.Integer(), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("synced_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("emission_factor_versions")
    op.drop_index("ix_calculation_records_user_id", table_name="calculation_records")
    op.drop_table("calculation_records")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
