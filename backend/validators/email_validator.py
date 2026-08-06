import re
from core.exceptions import ValidationError

class EmailValidator:
    @staticmethod
    def validate(email: str) -> None:
        # Simple regex for email validation, Pydantic's EmailStr covers most, but this adds extra domain check
        regex = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
        if not re.match(regex, email):
            raise ValidationError("Invalid email address format.")
