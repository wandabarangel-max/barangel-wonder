#!/usr/bin/env python3
"""Validate bundled Wonder AI learning, workshop and open-source catalogues.

Uses only Python's standard library so it can run in CI and on Ubuntu/Linux.
It validates source data; it does not rewrite or silently repair user content.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


class ValidationError(Exception):
    pass


def load_json(name: str):
    path = DATA / name
    if not path.is_file():
        raise ValidationError(f"Missing required data file: {path.relative_to(ROOT)}")
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValidationError(f"Invalid JSON in {path.relative_to(ROOT)}: {exc}") from exc


def require(condition: bool, message: str):
    if not condition:
        raise ValidationError(message)


def unique_ids(items, label: str):
    ids = [item.get("id") for item in items if isinstance(item, dict)]
    require(len(ids) == len(items), f"{label}: every item must be an object")
    require(all(isinstance(value, str) and value.strip() for value in ids),
            f"{label}: every item needs a non-empty id")
    require(len(ids) == len(set(ids)), f"{label}: duplicate IDs found")


def secure_link(value: str, label: str):
    parsed = urlparse(value)
    require(parsed.scheme == "https" and bool(parsed.hostname),
            f"{label}: expected an HTTPS URL with a hostname")


def validate_curriculum():
    data = load_json("university_curriculum.json")
    require(isinstance(data, dict), "University curriculum must be an object")
    courses = data.get("courses")
    require(isinstance(courses, list) and courses, "University curriculum has no courses")
    for index, course in enumerate(courses):
        require(course.get("title"), f"Course {index + 1} has no title")
        lessons = course.get("lessons", [])
        require(isinstance(lessons, list) and lessons, f"{course.get('title')}: no lessons")
        for number, lesson in enumerate(lessons):
            require(lesson.get("title"), f"{course['title']} lesson {number + 1}: no title")
            require(isinstance(lesson.get("teach"), list) and lesson["teach"],
                    f"{course['title']} lesson {number + 1}: no teaching points")
    return len(courses), sum(len(course["lessons"]) for course in courses)


def validate_workshops():
    data = load_json("3d_workshop_projects.json")
    projects = data.get("projects") if isinstance(data, dict) else None
    require(isinstance(projects, list) and projects, "3D workshop catalogue has no projects")
    unique_ids(projects, "3D workshop projects")
    component_count = 0
    for project in projects:
        components = project.get("components", [])
        require(components, f"{project.get('title')}: no components")
        unique_ids(components, f"{project.get('id')} components")
        component_count += len(components)
        for key in ("disassembly_steps", "assembly_steps", "fault_scenarios", "deliverables"):
            require(isinstance(project.get(key), list) and project[key],
                    f"{project.get('id')}: missing {key}")
        asset = project.get("image")
        if asset:
            require((ROOT / asset).is_file(), f"{project['id']}: missing visual asset {asset}")
    return len(projects), component_count


def validate_open_source_catalogue():
    data = load_json("open_3d_engineering_catalog.json")
    resources = data.get("resources") if isinstance(data, dict) else None
    require(isinstance(resources, list) and resources, "Open 3D catalogue has no resources")
    unique_ids(resources, "Open 3D resources")
    for item in resources:
        require(item.get("name") and item.get("license") and item.get("role"),
                f"{item.get('id')}: missing name, licence or role")
        secure_link(item.get("upstream", ""), f"{item.get('id')} upstream")
        secure_link(item.get("docs", ""), f"{item.get('id')} documentation")
    return len(resources)


def validate_craft_school():
    data = load_json("mechanical_engineering_craft_school.json")
    require(isinstance(data, dict), "Mechanical & craft school must be an object")
    for key in ("tracks", "domains", "craft_skills", "project_ladder", "learning_method"):
        require(isinstance(data.get(key), list) and data[key],
                f"Mechanical & craft school is missing {key}")
    unique_ids(data["domains"], "Mechanical & craft domains")
    return len(data["tracks"]), len(data["domains"]), len(data["craft_skills"])


def validate_project_courses():
    data = load_json("barangel_project_courses.json")
    require(isinstance(data, list) and data, "barAngel project courses must be a non-empty array")
    unique_ids(data, "barAngel project courses")
    return len(data)


def validate_knowledge():
    data = load_json("barangel_knowledge.json")
    require(isinstance(data, dict), "barAngel knowledge pack must be an object")
    for key in ("identity", "foundation", "barangel_universe", "technology",
                "kingdom", "virtual_university", "specialist_bots", "truth_protocol"):
        require(key in data, f"barAngel knowledge pack is missing {key}")
    return len(data)


def main() -> int:
    try:
        courses, lessons = validate_curriculum()
        projects, components = validate_workshops()
        resources = validate_open_source_catalogue()
        tracks, domains, skills = validate_craft_school()
        project_courses = validate_project_courses()
        knowledge_sections = validate_knowledge()
        print("Wonder AI content validation passed")
        print(f"University: {courses} courses · {lessons} lessons")
        print(f"Workshops: {projects} project packs · {components} components")
        print(f"Open-source engineering resources: {resources}")
        print(f"Mechanical & craft school: {tracks} tracks · {domains} domains · {skills} skills")
        print(f"Project pathways: {project_courses} · Knowledge sections: {knowledge_sections}")
        return 0
    except ValidationError as exc:
        print(f"CONTENT VALIDATION FAILED: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
