import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@pytest.mark.parametrize("path", ["/clients", "/invoices", "/profile"])
def test_requires_login(path):
    response = client.get(path)
    assert response.status_code in (401, 403)
