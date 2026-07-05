from pydantic import BaseModel, Field


class AuthTokenRequest(BaseModel):
    id_token: str = Field(..., min_length=10)


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = 'bearer'


class AuthRequest(BaseModel):
    email: str = Field(..., min_length=4)
    password: str = Field(..., min_length=6)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = 'bearer'
    user_id: str


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: str = Field(..., min_length=4)
    password: str = Field(..., min_length=6)
