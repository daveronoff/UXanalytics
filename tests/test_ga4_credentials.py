import base64
import json

import pytest

from uxa.connectors.ga4 import credentials_info

KEY = {"type": "service_account", "project_id": "p", "client_email": "uxa@p.iam.gserviceaccount.com"}


def test_no_variable_uses_default_credentials(monkeypatch):
    monkeypatch.delenv("GA4_BQ_CREDENTIALS_JSON", raising=False)
    assert credentials_info() is None


def test_plain_json(monkeypatch):
    monkeypatch.setenv("GA4_BQ_CREDENTIALS_JSON", json.dumps(KEY))
    assert credentials_info()["client_email"] == KEY["client_email"]


def test_base64_json(monkeypatch):
    monkeypatch.setenv("GA4_BQ_CREDENTIALS_JSON", base64.b64encode(json.dumps(KEY).encode()).decode())
    assert credentials_info()["project_id"] == "p"


def test_rejects_non_service_account(monkeypatch):
    monkeypatch.setenv("GA4_BQ_CREDENTIALS_JSON", json.dumps({"type": "authorized_user"}))
    with pytest.raises(ValueError):
        credentials_info()


def test_rejects_garbage(monkeypatch):
    monkeypatch.setenv("GA4_BQ_CREDENTIALS_JSON", "not a key!")
    with pytest.raises(ValueError):
        credentials_info()
