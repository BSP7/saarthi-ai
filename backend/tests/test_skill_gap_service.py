import pytest
from services.skill_gap_service import SkillGapService, DOMAIN_CERTIFICATIONS

@pytest.fixture
def sample_user_features():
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

def test_skill_gap_analysis_by_title(sample_user_features):
    service = SkillGapService()
    result = service.analyze_skill_gap(
        user_features=sample_user_features,
        career_title="Software Developers"
    )

    assert "error" not in result
    assert result["career_title"] == "Software Developers"
    assert "readiness_percentage" in result
    assert 0 <= result["readiness_percentage"] <= 100
    assert "strengths" in result
    assert "skill_gaps" in result
    assert "recommended_certifications" in result
    assert "action_advice" in result
    assert len(result["recommended_certifications"]) > 0

def test_skill_gap_analysis_by_soc_code(sample_user_features):
    service = SkillGapService()
    # 15-1252.00 is Software Developers
    result = service.analyze_skill_gap(
        user_features=sample_user_features,
        soc_code="15-1252.00"
    )

    assert "error" not in result
    assert result["soc_code"] == "15-1252.00"
    assert isinstance(result["strengths"], list)
    assert isinstance(result["skill_gaps"], list)

def test_skill_gap_career_not_found(sample_user_features):
    service = SkillGapService()
    result = service.analyze_skill_gap(
        user_features=sample_user_features,
        career_title="Intergalactic Astro-Mining Engineer 9000"
    )
    assert "error" in result

def test_skill_gap_certifications_domain_mapping(sample_user_features):
    service = SkillGapService()
    for domain in DOMAIN_CERTIFICATIONS.keys():
        certs = DOMAIN_CERTIFICATIONS[domain]
        assert len(certs) > 0
        for cert in certs:
            assert "name" in cert
            assert "issuer" in cert
            assert "level" in cert
            assert "url" in cert
