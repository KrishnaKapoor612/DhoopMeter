import jwt
from jwt import PyJWKClient
from flask import request, jsonify

POOL_ID = "YOUR_USER_POOL_ID"
CLIENT_ID = "YOUR_CLIENT_ID"

ISSUER = (
    "https://cognito-idp.ap-south-1.amazonaws.com/"
    + POOL_ID
)

jwks = PyJWKClient(
    ISSUER + "/.well-known/jwks.json"
)


def verify_user(token):

    signing_key = jwks.get_signing_key_from_jwt(token)

    claims = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        audience=CLIENT_ID,
        issuer=ISSUER,
        options={
            "require": ["exp", "iss", "aud", "sub"]
        }
    )

    if claims.get("token_use") != "id":
        raise ValueError("Invalid token type")

    return claims


def register_auth(app):

    @app.get("/api/me")
    def current_user():

        header = request.headers.get(
            "Authorization", ""
        )

        if not header.startswith("Bearer "):
            return jsonify(error="Login required"), 401

        try:

            claims = verify_user(header[7:])

            return jsonify(
                authenticated=True,
                user_id=claims["sub"],
                email=claims.get("email"),
                email_verified=claims.get(
                    "email_verified", False
                )
            )

        except Exception:
            return jsonify(
                error="Invalid or expired session"
            ), 401
