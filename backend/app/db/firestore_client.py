from typing import Optional

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
except ImportError:  # pragma: no cover - optional dependency in lightweight environments
    firebase_admin = None
    credentials = None
    firestore = None

from app.core.config import get_settings

settings = get_settings()

firebase_app = None


def get_firestore_client():
    global firebase_app

    if not settings.firebase_project_id or not settings.firebase_client_email or not settings.firebase_private_key:
        return None

    if firebase_admin is None or credentials is None or firestore is None:
        return None

    if not firebase_admin._apps:
        try:
            cred = credentials.Certificate(
                {
                    'type': 'service_account',
                    'project_id': settings.firebase_project_id,
                    'client_email': settings.firebase_client_email,
                    'private_key': settings.firebase_private_key.replace('\\n', '\n'),
                }
            )
            firebase_app = firebase_admin.initialize_app(cred)
        except Exception:
            return None

    return firestore.client()
