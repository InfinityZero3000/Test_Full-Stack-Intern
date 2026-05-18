import enum

class Role(str, enum.Enum):
    USER = "USER"
    ADMIN = "ADMIN"

class TransactionStatus(str, enum.Enum):
    PENDING = "PENDING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"

class CreditLogType(str, enum.Enum):
    PURCHASE = "PURCHASE"
    USAGE = "USAGE"
    ADJUSTMENT = "ADJUSTMENT"

class FeatureCode(str, enum.Enum):
    BASIC_CHAT = "BASIC_CHAT"
    IMAGE_GENERATION = "IMAGE_GENERATION"
    AUTO_POST = "AUTO_POST"
    ADVANCED_ANALYTICS = "ADVANCED_ANALYTICS"
