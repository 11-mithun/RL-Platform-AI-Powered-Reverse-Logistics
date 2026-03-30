"""
End-to-end test suite for RL Platform Backend.
Run: python -m pytest tests/ -v
"""
import pytest
import json
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app import create_app, db as _db


@pytest.fixture(scope="session")
def app():
    os.environ["DATABASE_URL"] = "sqlite:///:memory:"
    os.environ["FLASK_ENV"] = "testing"
    os.environ["SECRET_KEY"] = "test-secret-key"
    application = create_app()
    application.config["TESTING"] = True
    return application


@pytest.fixture(scope="session")
def client(app):
    return app.test_client()


@pytest.fixture(scope="session")
def auth_token(client):
    """Get admin token."""
    r = client.post("/api/auth/login", json={
        "email": "admin@rlplatform.com",
        "password": "Admin@123456"
    })
    assert r.status_code == 200, f"Login failed: {r.data}"
    return r.get_json()["token"]


@pytest.fixture
def auth_headers(auth_token):
    return {"Authorization": f"Bearer {auth_token}"}


# ── Auth Tests ────────────────────────────────────────────────────────────
class TestAuth:
    def test_login_success(self, client):
        r = client.post("/api/auth/login", json={
            "email": "admin@rlplatform.com", "password": "Admin@123456"
        })
        assert r.status_code == 200
        data = r.get_json()
        assert "token" in data
        assert data["user"]["role"] == "admin"

    def test_login_wrong_password(self, client):
        r = client.post("/api/auth/login", json={
            "email": "admin@rlplatform.com", "password": "wrongpassword"
        })
        assert r.status_code == 401

    def test_login_missing_fields(self, client):
        r = client.post("/api/auth/login", json={"email": "admin@rlplatform.com"})
        assert r.status_code == 400

    def test_register(self, client):
        r = client.post("/api/auth/register", json={
            "email": "testuser@example.com",
            "name": "Test User",
            "password": "TestPass123"
        })
        assert r.status_code == 201
        assert "token" in r.get_json()

    def test_register_duplicate(self, client):
        client.post("/api/auth/register", json={
            "email": "dup@example.com", "name": "Dup", "password": "TestPass123"
        })
        r = client.post("/api/auth/register", json={
            "email": "dup@example.com", "name": "Dup2", "password": "TestPass123"
        })
        assert r.status_code == 409

    def test_me_requires_auth(self, client):
        r = client.get("/api/auth/me")
        assert r.status_code == 401

    def test_me_with_token(self, client, auth_headers):
        r = client.get("/api/auth/me", headers=auth_headers)
        assert r.status_code == 200
        assert "email" in r.get_json()


# ── Returns Tests ─────────────────────────────────────────────────────────
class TestReturns:
    def test_list_returns(self, client, auth_headers):
        r = client.get("/api/returns", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "items" in data
        assert "total" in data

    def test_create_return(self, client, auth_headers):
        r = client.post("/api/returns", headers=auth_headers, json={
            "return_reason": "Product is defective, stopped working",
            "category": "Electronics",
            "product_price": 2999,
            "days_since_purchase": 7,
            "product_name": "Test Headphones",
            "repair_cost": 200,
            "warehouse_location": "Mumbai"
        })
        assert r.status_code == 201
        data = r.get_json()
        assert "damage_level" in data
        assert "recommended_action" in data
        assert "net_recovery_value" in data
        assert data["damage_level"] in ["No Damage","Minor Damage","Moderate Damage","Severe Damage"]
        assert data["recommended_action"] in ["Restock","Repack and Discount","Refurbish","Liquidate","Scrap / E-Waste"]
        return data["id"]

    def test_create_return_missing_field(self, client, auth_headers):
        r = client.post("/api/returns", headers=auth_headers, json={
            "return_reason": "Defective",
            "category": "Electronics",
        })
        assert r.status_code == 400

    def test_get_single_return(self, client, auth_headers):
        # Create then fetch
        cr = client.post("/api/returns", headers=auth_headers, json={
            "return_reason": "Wrong item delivered",
            "category": "Clothing",
            "product_price": 499,
            "days_since_purchase": 3,
            "product_name": "T-Shirt",
        })
        rid = cr.get_json()["id"]
        r = client.get(f"/api/returns/{rid}", headers=auth_headers)
        assert r.status_code == 200
        assert r.get_json()["id"] == rid

    def test_update_return_status(self, client, auth_headers):
        cr = client.post("/api/returns", headers=auth_headers, json={
            "return_reason": "Broken screen",
            "category": "Electronics",
            "product_price": 15999,
            "days_since_purchase": 10,
            "product_name": "Smartphone",
        })
        rid = cr.get_json()["id"]
        r = client.patch(f"/api/returns/{rid}", headers=auth_headers,
                         json={"status": "completed"})
        assert r.status_code == 200
        assert r.get_json()["status"] == "completed"

    def test_stats_summary(self, client, auth_headers):
        r = client.get("/api/returns/stats/summary", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "total_returns" in data
        assert "total_recovery_value" in data

    def test_returns_unauthorized(self, client):
        r = client.get("/api/returns")
        assert r.status_code == 401


# ── Analytics Tests ───────────────────────────────────────────────────────
class TestAnalytics:
    def test_kpis(self, client, auth_headers):
        r = client.get("/api/analytics/kpis", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "total_returns" in data

    def test_heatmap(self, client, auth_headers):
        r = client.get("/api/analytics/heatmap", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.get_json(), list)

    def test_daily(self, client, auth_headers):
        r = client.get("/api/analytics/daily?days=30", headers=auth_headers)
        assert r.status_code == 200

    def test_seasonal(self, client, auth_headers):
        r = client.get("/api/analytics/seasonal", headers=auth_headers)
        assert r.status_code == 200

    def test_forecast(self, client, auth_headers):
        r = client.get("/api/analytics/forecast", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "forecast" in data
        assert len(data["forecast"]) == 30

    def test_benchmarks(self, client, auth_headers):
        r = client.get("/api/analytics/benchmarks", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "industry" in data
        assert "our" in data

    def test_circular(self, client, auth_headers):
        r = client.get("/api/analytics/circular", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        assert "sankey_data" in data

    def test_suppliers(self, client, auth_headers):
        r = client.get("/api/analytics/suppliers", headers=auth_headers)
        assert r.status_code == 200


# ── Decision Engine Tests ─────────────────────────────────────────────────
class TestDecisionEngine:
    def test_rule_based_no_damage(self):
        from app.ai.decision_engine import rule_based_decision
        result = rule_based_decision(
            "Wrong item delivered", "Electronics", 2999, 2, 0, "Mumbai"
        )
        assert result["damage_level"] == "No Damage"
        assert result["recommended_action"] == "Restock"
        assert result["salvage_value_percent"] >= 80

    def test_rule_based_severe_damage(self):
        from app.ai.decision_engine import rule_based_decision
        result = rule_based_decision(
            "Dead on arrival, device never worked", "Electronics", 15999, 5, 500, "Delhi"
        )
        assert result["damage_level"] == "Severe Damage"
        assert result["salvage_value_percent"] < 30

    def test_nrv_calculation(self):
        from app.ai.decision_engine import rule_based_decision
        price = 1000
        days = 10
        repair = 100
        result = rule_based_decision("Defective product", "Electronics", price, days, repair, "Mumbai")
        expected_holding = round(0.02 * price * (days / 10), 2)
        expected_transport = round(0.05 * price, 2)
        expected_resale = round(result["salvage_value_percent"] / 100 * price, 2)
        expected_nrv = round(expected_resale - repair - expected_holding - expected_transport, 2)
        assert abs(result["net_recovery_value"] - expected_nrv) < 0.01

    def test_fraud_high_risk(self):
        from app.ai.ml_models import score_fraud_risk
        result = score_fraud_risk("just because", 12000, 28, "x@x.com", "Electronics")
        assert result["label"] == "High"

    def test_fraud_low_risk(self):
        from app.ai.ml_models import score_fraud_risk
        result = score_fraud_risk("Product stopped working after 2 days of use, clearly defective", 500, 3)
        assert result["label"] in ["Low", "Medium"]

    def test_dynamic_pricing(self):
        from app.ai.ml_models import suggest_price
        result = suggest_price(2999, "No Damage", "Electronics", 3)
        assert result["suggested_price"] < 2999
        assert result["suggested_price"] > 0

    def test_clv_impact(self):
        from app.ai.ml_models import calculate_clv_impact
        result = calculate_clv_impact(10, 2000, 3, 15)
        assert "churn_probability" in result
        assert 0 <= result["churn_probability"] <= 1

    def test_forecast_returns(self):
        from app.ai.ml_models import forecast_returns
        result = forecast_returns([], periods=14)
        assert len(result) == 14
        assert all("predicted" in r for r in result)


# ── Routing Tests ─────────────────────────────────────────────────────────
class TestRouting:
    def test_suggest_routing(self, client, auth_headers):
        r = client.post("/api/routing/suggest", headers=auth_headers, json={
            "recommended_action": "Refurbish",
            "lat": 19.076, "lng": 72.877
        })
        assert r.status_code == 200
        data = r.get_json()
        assert "warehouses" in data

    def test_list_warehouses(self, client, auth_headers):
        r = client.get("/api/routing/warehouses", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.get_json(), list)


# ── Marketplace Tests ─────────────────────────────────────────────────────
class TestMarketplace:
    def test_list_partners(self, client, auth_headers):
        r = client.get("/api/marketplace", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.get_json(), list)

    def test_filter_by_type(self, client, auth_headers):
        r = client.get("/api/marketplace?type=repair", headers=auth_headers)
        assert r.status_code == 200


# ── Customer Portal Tests ─────────────────────────────────────────────────
class TestCustomerPortal:
    def test_portal_submit(self, client):
        r = client.post("/api/customers/portal/submit", json={
            "product_name": "Laptop",
            "category": "Electronics",
            "product_price": 45000,
            "return_reason": "Screen cracked",
            "days_since_purchase": 5,
            "customer_email": "cust@example.com",
            "customer_name": "Test Customer",
        })
        assert r.status_code == 200
        data = r.get_json()
        assert "return_id" in data
        assert "action" in data

    def test_track_return(self, client):
        cr = client.post("/api/customers/portal/submit", json={
            "product_name": "Phone",
            "category": "Electronics",
            "product_price": 15000,
            "return_reason": "Battery drains fast",
            "days_since_purchase": 12,
        })
        rid = cr.get_json()["return_id"]
        r = client.get(f"/api/customers/portal/track/{rid}")
        assert r.status_code == 200
        assert r.get_json()["id"] == rid


# ── Integrations Tests ────────────────────────────────────────────────────
class TestIntegrations:
    def test_list_integrations(self, client, auth_headers):
        r = client.get("/api/integrations", headers=auth_headers)
        assert r.status_code == 200
        data = r.get_json()
        platforms = [i["platform"] for i in data]
        assert "shopify" in platforms

    def test_connect_disconnect(self, client, auth_headers):
        r = client.post("/api/integrations/connect", headers=auth_headers,
                        json={"platform": "shopify"})
        assert r.status_code == 200
        assert r.get_json()["status"] == "connected"

        r = client.post("/api/integrations/disconnect", headers=auth_headers,
                        json={"platform": "shopify"})
        assert r.status_code == 200
        assert r.get_json()["status"] == "disconnected"


# ── SLA Tests ─────────────────────────────────────────────────────────────
class TestSLA:
    def test_priority_queue(self, client, auth_headers):
        r = client.get("/api/sla/queue", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.get_json(), list)


# ── Dataset Tests ─────────────────────────────────────────────────────────
class TestDatasets:
    def test_dataset_info(self, client):
        r = client.get("/api/datasets/info")
        assert r.status_code == 200
        data = r.get_json()
        assert "synthetic_dataset" in data

    def test_sample_csv(self, client):
        r = client.get("/api/datasets/sample")
        assert r.status_code == 200
        assert b"order_id" in r.data


# ── Batch Processing Tests ────────────────────────────────────────────────
class TestBatch:
    def test_batch_upload(self, client, auth_headers):
        csv_data = b"""order_id,product_name,category,product_price,return_reason,days_since_purchase,warehouse_location,repair_cost
ORD-001,Headphones,Electronics,2999,Defective product stopped working,7,Mumbai,200
ORD-002,T-Shirt,Clothing,499,Wrong size delivered,2,Delhi,0
ORD-003,Laptop,Electronics,45000,Dead on arrival,1,Bangalore,0"""
        from io import BytesIO
        r = client.post("/api/returns/batch", headers=auth_headers,
                        data={"file": (BytesIO(csv_data), "test_batch.csv")},
                        content_type="multipart/form-data")
        assert r.status_code == 200
        data = r.get_json()
        assert data["processed"] == 3
        assert data["errors"] == 0


if __name__ == "__main__":
    import subprocess
    subprocess.run(["python", "-m", "pytest", __file__, "-v", "--tb=short"])
