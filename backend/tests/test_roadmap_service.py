import pytest
import uuid
from services.roadmap_service import RoadmapService

@pytest.fixture
def sample_user_features():
    return {
        "programming": 8.0,
        "computers_and_electronics": 8.5,
        "critical_thinking": 7.0,
        "complex_problem_solving": 7.5,
        "mathematics": 7.0,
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

def test_roadmap_generation(sample_user_features):
    service = RoadmapService()
    roadmap = service.generate_roadmap(
        career_title="Software Developers",
        soc_code="15-1252.00",
        domain="Computer and Information Technology",
        user_features=sample_user_features,
        duration_months=6
    )

    assert roadmap is not None
    assert roadmap["career_title"] == "Software Developers"
    assert roadmap["duration_months"] == 6
    assert "steps" in roadmap
    assert len(roadmap["steps"]) == 4

    # Verify all 4 phases are well-structured
    for i, step in enumerate(roadmap["steps"], 1):
        assert step["step_order"] == i
        assert "phase_name" in step
        assert "title" in step
        assert "description" in step
        assert isinstance(step["topics"], list)
        assert isinstance(step["skills"], list)
        assert isinstance(step["projects"], list)
        assert isinstance(step["resources"], list)
        assert step["is_completed"] is False

def test_roadmap_db_save_and_toggle(db_session, test_user, sample_user_features):
    service = RoadmapService(db_session)
    
    # 1. Generate roadmap
    roadmap_data = service.generate_roadmap(
        career_title="Data Scientists",
        domain="Data and Analytics",
        user_features=sample_user_features
    )

    # 2. Save roadmap to DB
    saved_rm = service.save_roadmap_to_db(test_user.id, roadmap_data)
    assert saved_rm.id is not None
    assert saved_rm.career_title == "Data Scientists"
    assert len(saved_rm.steps) == 4

    # 3. Retrieve roadmaps for user
    user_rms = service.get_user_roadmaps(test_user.id)
    assert len(user_rms) == 1
    assert user_rms[0].id == saved_rm.id

    # 4. Toggle step completion
    first_step = saved_rm.steps[0]
    assert first_step.is_completed is False

    toggled_step = service.toggle_step_completion(first_step.id)
    assert toggled_step.is_completed is True

    # Toggle back
    toggled_step_back = service.toggle_step_completion(first_step.id)
    assert toggled_step_back.is_completed is False

def test_toggle_nonexistent_step(db_session):
    service = RoadmapService(db_session)
    result = service.toggle_step_completion(uuid.uuid4())
    assert result is None
