import pytest
from validators.password_validator import PasswordValidator
from validators.email_validator import EmailValidator
from core.exceptions import ValidationError

def test_password_validator_success():
    PasswordValidator.validate("StrongPass1") # Should not raise exception

def test_password_validator_too_short():
    with pytest.raises(ValidationError, match="least 8 characters"):
        PasswordValidator.validate("Short1A")

def test_password_validator_no_uppercase():
    with pytest.raises(ValidationError, match="uppercase"):
        PasswordValidator.validate("weakpass1")

def test_password_validator_no_number():
    with pytest.raises(ValidationError, match="number"):
        PasswordValidator.validate("WeakPassWord")

def test_email_validator_success():
    EmailValidator.validate("test@example.com") # Should not raise

def test_email_validator_invalid():
    with pytest.raises(ValidationError, match="Invalid email"):
        EmailValidator.validate("testexample.com")
