"""Add anonymous sus_study_responses table for C4 & C6 usability evaluation."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0004_sus_study"
down_revision = "0003_password_reset"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "sus_study_responses",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("participant_code", sa.String(length=32), nullable=False, server_default="ANON"),
        sa.Column("role_group", sa.String(length=40), nullable=False, server_default="student"),
        sa.Column("language", sa.String(length=5), nullable=False, server_default="tr"),
        sa.Column("q1", sa.Integer(), nullable=False),
        sa.Column("q2", sa.Integer(), nullable=False),
        sa.Column("q3", sa.Integer(), nullable=False),
        sa.Column("q4", sa.Integer(), nullable=False),
        sa.Column("q5", sa.Integer(), nullable=False),
        sa.Column("q6", sa.Integer(), nullable=False),
        sa.Column("q7", sa.Integer(), nullable=False),
        sa.Column("q8", sa.Integer(), nullable=False),
        sa.Column("q9", sa.Integer(), nullable=False),
        sa.Column("q10", sa.Integer(), nullable=False),
        sa.Column("sus_score", sa.Float(), nullable=False),
        sa.Column("recommendation_usefulness", sa.Integer(), nullable=False, server_default="5"),
        sa.Column("transparency_rating", sa.Integer(), nullable=False, server_default="5"),
        sa.Column("kvkk_comfort", sa.Integer(), nullable=False, server_default="5"),
        sa.Column("comment", sa.Text(), nullable=False, server_default=""),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_sus_study_responses_created_at", "sus_study_responses", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_sus_study_responses_created_at", table_name="sus_study_responses")
    op.drop_table("sus_study_responses")
