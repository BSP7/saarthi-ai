import pytest
from ai.recommendation_v2 import generate_recommendations_v2, to_snake_case, load_resources

def test_to_snake_case():
    assert to_snake_case("Critical Thinking") == "critical_thinking"
    assert to_snake_case("Programming") == "programming"
    assert to_snake_case("Computers and Electronics") == "computers_and_electronics"

def test_recommendation_v2_generation():
    # 30-feature vector with strong tech and math focus
    user_features = {
        "programming": 9.0,
        "computers_and_electronics": 9.5,
        "critical_thinking": 8.0,
        "complex_problem_solving": 8.5,
        "mathematics": 8.0,
        "deductive_reasoning": 7.5,
        "inductive_reasoning": 7.0,
        "active_listening": 6.0,
        "speaking": 5.5,
        "writing": 6.0,
        "decision_making": 6.5,
        "problem_sensitivity": 6.5,
        "oral_comprehension": 6.0,
        "reading_comprehension": 6.5,
        "mathematical_reasoning": 8.0,
        "information_ordering": 7.0,
        "visualization": 6.0,
        "selective_attention": 6.0,
        "realistic": 6.5,
        "investigative": 8.5,
        "artistic": 4.0,
        "social": 4.0,
        "enterprising": 5.0,
        "conventional": 6.5,
        "engineering_and_technology": 8.5,
        "business": 5.0,
        "psychology": 3.5,
        "education_and_training": 4.0,
        "medicine_and_health": 2.0,
        "communications": 4.5
    }

    results = generate_recommendations_v2(user_features)

    assert "error" not in results
    assert "top_domains" in results
    assert len(results["top_domains"]) == 3
    assert "careers" in results
    assert len(results["careers"]) > 0
    assert len(results["careers"]) <= 5
    assert "strengths" in results
    assert len(results["strengths"]) == 4

    # Verify career fields
    for career in results["careers"]:
        assert "soc_code" in career
        assert "title" in career
        assert "domain" in career
        assert "match_score" in career
        assert 0.0 <= career["match_score"] <= 100.0

def test_recommendation_v2_legacy_title_case_keys():
    # Pass Title Case keys to verify backwards compatibility
    legacy_features = {
        "Programming": 8.0,
        "Critical Thinking": 7.5,
        "Computers and Electronics": 8.5,
        "Mathematics": 7.0
    }
    results = generate_recommendations_v2(legacy_features)
    assert "error" not in results
    assert len(results["top_domains"]) == 3
