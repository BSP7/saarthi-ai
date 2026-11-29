import pytest
import uuid
from services.token_service import TokenService

@pytest.fixture
def auth_headers(test_user):
    token = TokenService.create_access_token(data={"sub": str(test_user.id)})
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
def sample_features():
    return {
        "programming": 8.5,
        "computers_and_electronics": 8.0,
        "critical_thinking": 7.5,
        "complex_problem_solving": 7.0,
        "mathematics": 6.5,
        "deductive_reasoning": 7.0,
        "inductive_reasoning": 6.5,
        "active_listening": 5.0,
        "speaking": 5.0,
        "writing": 5.0,
        "decision_making": 6.0,
        "problem_sensitivity": 6.0,
        "oral_comprehension": 6.0,
        "reading_comprehension": 6.0,
        "mathematical_reasoning": 6.5,
        "information_ordering": 6.0,
        "visualization": 5.5,
        "selective_attention": 5.5,
        "realistic": 6.0,
        "investigative": 8.0,
        "artistic": 4.0,
        "social": 4.0,
        "enterprising": 5.0,
        "conventional": 6.0,
        "engineering_and_technology": 7.5,
        "business": 4.5,
        "psychology": 3.5,
        "education_and_training": 4.0,
        "medicine_and_health": 2.0,
        "communications": 4.5
    }

# 1. System & Root Endpoints
def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_system_health_endpoints(client):
    res_health = client.get("/api/health")
    assert res_health.status_code == 200
    assert res_health.json()["status"] == "ok"

    res_live = client.get("/api/live")
    assert res_live.status_code == 200
    assert res_live.json()["status"] == "alive"

    res_ready = client.get("/api/ready")
    assert res_ready.status_code == 200
    assert res_ready.json()["status"] == "ready"

# 2. Auth Endpoints
def test_auth_register_and_login_flow(client):
    # Register
    reg_payload = {
        "full_name": "Alice Developer",
        "email": "alice@saarthi.ai",
        "password": "StrongPassword123!"
    }
    reg_res = client.post("/api/v1/auth/register", json=reg_payload)
    assert reg_res.status_code == 201
    assert reg_res.json()["email"] == "alice@saarthi.ai"

    # Login
    login_payload = {
        "email": "alice@saarthi.ai",
        "password": "StrongPassword123!"
    }
    login_res = client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 200
    data = login_res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "refresh_token" in login_res.cookies

    # Refresh token
    refresh_res = client.post("/api/v1/auth/refresh", cookies={"refresh_token": login_res.cookies["refresh_token"]})
    assert refresh_res.status_code == 200
    assert "access_token" in refresh_res.json()

    # Logout
    logout_res = client.post("/api/v1/auth/logout", cookies={"refresh_token": refresh_res.cookies["refresh_token"]})
    assert logout_res.status_code == 200


# 3. Profile Endpoints
def test_profile_me_get_and_put(client, auth_headers):
    # GET profile
    get_res = client.get("/api/v1/profile/me", headers=auth_headers)
    assert get_res.status_code == 200
    user_data = get_res.json()
    assert user_data["email"] == "student@saarthi.ai"

    # PUT profile
    update_payload = {
        "education_level": "Masters",
        "career_interest": "AI Engineer",
        "preferred_language": "Hindi",
        "bio": "Passionate about AI and Machine Learning"
    }
    put_res = client.put("/api/v1/profile/me", json=update_payload, headers=auth_headers)
    assert put_res.status_code == 200
    updated_profile = put_res.json()["profile"]
    assert updated_profile["education_level"] == "Masters"
    assert updated_profile["career_interest"] == "AI Engineer"
    assert updated_profile["preferred_language"] == "Hindi"

# 4. Dashboard Endpoints
def test_dashboard_summary_and_saved_careers(client, auth_headers):
    # GET summary
    sum_res = client.get("/api/v1/dashboard/summary", headers=auth_headers)
    assert sum_res.status_code == 200
    summary = sum_res.json()["data"]
    assert "profile" in summary
    assert "stats" in summary

    # Save career
    save_payload = {
        "soc_code": "15-1252.00",
        "career_title": "Software Developers",
        "domain": "Computer and Information Technology",
        "description": "Develop and test software applications",
        "match_score": 92.5
    }
    save_res = client.post("/api/v1/dashboard/saved-careers", json=save_payload, headers=auth_headers)
    assert save_res.status_code == 200
    assert save_res.json()["status"] == "success"

    # List saved careers
    list_res = client.get("/api/v1/dashboard/saved-careers", headers=auth_headers)
    assert list_res.status_code == 200
    careers = list_res.json()["data"]
    assert len(careers) == 1
    career_id = careers[0]["id"]

    # Remove saved career
    del_res = client.delete(f"/api/v1/dashboard/saved-careers/{career_id}", headers=auth_headers)
    assert del_res.status_code == 200

# 5. Recommendation V2 Endpoint
def test_recommendation_generate_v2(client, sample_features):
    req_body = {
        "user_id": "test-user-123",
        "features": sample_features
    }
    res = client.post("/api/v2/recommendation/generate", json=req_body)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "results" in data
    assert len(data["results"]["top_domains"]) == 3
    assert len(data["results"]["careers"]) > 0

# 6. Skill Gap V2 Endpoint
def test_skill_gap_v2_endpoint(client, sample_features):
    req_body = {
        "career_title": "Software Developers",
        "soc_code": "15-1252.00",
        "features": sample_features
    }
    res = client.post("/api/v2/recommendation/skill-gap", json=req_body)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "readiness_percentage" in data["data"]
    assert "strengths" in data["data"]
    assert "skill_gaps" in data["data"]

# 7. Roadmap V2 Endpoints
def test_roadmap_v2_endpoints(client, auth_headers, sample_features):
    # Generate
    gen_body = {
        "career_title": "Software Developers",
        "soc_code": "15-1252.00",
        "domain": "Computer and Information Technology",
        "features": sample_features,
        "duration_months": 6
    }
    gen_res = client.post("/api/v2/roadmap/generate", json=gen_body)
    assert gen_res.status_code == 200
    roadmap_data = gen_res.json()["data"]
    assert len(roadmap_data["steps"]) == 4

    # Save
    save_res = client.post("/api/v2/roadmap/save", json={"roadmap": roadmap_data}, headers=auth_headers)
    assert save_res.status_code == 200
    roadmap_id = save_res.json()["roadmap_id"]
    assert roadmap_id is not None

    # Get User Roadmaps
    user_rms_res = client.get("/api/v2/roadmap/user", headers=auth_headers)
    assert user_rms_res.status_code == 200
    user_rms = user_rms_res.json()["data"]
    assert len(user_rms) >= 1
    step_id = user_rms[0]["steps"][0]["id"]

    # Toggle Step
    toggle_res = client.patch(f"/api/v2/roadmap/step/{step_id}/toggle", headers=auth_headers)
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_completed"] is True
