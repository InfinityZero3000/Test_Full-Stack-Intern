from datetime import UTC, datetime


def utc_now() -> datetime:
    """Return UTC time without tzinfo to match the current naive DateTime columns."""
    return datetime.now(UTC).replace(tzinfo=None)
