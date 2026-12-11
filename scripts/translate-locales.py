#!/usr/bin/env python3
"""Translate TABENAVI's en.json into the four assigned UI locales.

The script intentionally owns only ja.json, ne.json, zh.json and ko.json. It calls
GPT-5 mini concurrently (four locale jobs), rejects malformed/incomplete results,
and writes each accepted locale atomically.
"""
from __future__ import annotations

import json
import os
import re
import tempfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

from openai import OpenAI

ROOT = Path(__file__).resolve().parents[1]
SOURCE_PATH = ROOT / "client/src/locales/en.json"
LOCALES_DIR = SOURCE_PATH.parent
MODEL = "gpt-5-mini"
LOCALES = {
    "ja": "Japanese (Japan)",
    "ne": "Nepali in natural Devanagari script", 
    "zh": "Simplified Chinese", 
    "ko": "Korean",
}
PLACEHOLDER_RE = re.compile(r"\{\{[^{}]+\}\}")
PROTECTED_TERMS = ("TABENAVI", "tabenavi", "OAuth", "JST", "JPY")

STYLE = {
    "ja": "Use polished, welcoming, contemporary Japanese suitable for a food-discovery and restaurant UI. Prefer natural Japanese UI phrasing rather than literal English syntax.",
    "ne": "Use fluent, friendly modern Nepali in Devanagari, suitable for a restaurant discovery application. Do not use Latin transliteration where ordinary Nepali Devanagari is appropriate.",
    "zh": "Use concise, warm Simplified Chinese appropriate for a contemporary restaurant discovery UI.",
    "ko": "Use natural, welcoming contemporary Korean suitable for a restaurant discovery UI.",
}


def json_schema(keys: list[str], name: str) -> dict[str, Any]:
    return {
        "type": "json_schema",
        "json_schema": {
            "name": name,
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {key: {"type": "string"} for key in keys},
                "required": keys,
                "additionalProperties": False,
            },
        },
    }


def validate(source: dict[str, str], translated: Any, locale: str) -> dict[str, str]:
    if not isinstance(translated, dict):
        raise ValueError(f"{locale}: model response is not a JSON object")
    expected = set(source)
    received = set(translated)
    if received != expected:
        missing = sorted(expected - received)
        extra = sorted(received - expected)
        raise ValueError(f"{locale}: key mismatch; missing={missing}, extra={extra}")

    ordered: dict[str, str] = {}
    for key, english in source.items():
        value = translated[key]
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"{locale}: {key} is empty or non-string")
        if PLACEHOLDER_RE.findall(value) != PLACEHOLDER_RE.findall(english):
            raise ValueError(
                f"{locale}: {key} does not preserve placeholders exactly: "
                f"{PLACEHOLDER_RE.findall(english)} != {PLACEHOLDER_RE.findall(value)}"
            )
        for term in PROTECTED_TERMS:
            if english.count(term) != value.count(term):
                raise ValueError(f"{locale}: {key} does not preserve protected term {term!r}")
        ordered[key] = value
    return ordered


def translate_one(locale: str, language: str, source: dict[str, str]) -> tuple[str, dict[str, str]]:
    client = OpenAI()
    prompt = f"""Translate every value in this flat English JSON UI locale into {language}.
{STYLE[locale]}

Return exactly one JSON object with exactly the same keys. Translate every translatable English value; never leave English text as a fallback. Preserve all literal interpolation tokens exactly, including `{{{{count}}}}`, `{{{{cuisine}}}}`, and `{{{{id}}}}`. Preserve the spelling and capitalization of proper names and technical names exactly: TABENAVI, tabenavi, OAuth, JST, and JPY. Keep product/dish names natural where they are already established names (for example Momo and Ramen). Do not add commentary, markdown, keys, or fields.

Source JSON:\n{json.dumps(source, ensure_ascii=False)}"""
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are an expert software localization translator. Follow the requested output schema exactly."},
            {"role": "user", "content": prompt},
        ],
        response_format=json_schema(list(source), f"tabenavi_{locale}_locale"),
        max_completion_tokens=18000,
    )
    content = response.choices[0].message.content
    if not content:
        raise ValueError(f"{locale}: empty model response")
    return locale, validate(source, json.loads(content), locale)


def write_locale(locale: str, content: dict[str, str]) -> None:
    destination = LOCALES_DIR / f"{locale}.json"
    fd, temporary_name = tempfile.mkstemp(prefix=f".{locale}.", suffix=".json", dir=LOCALES_DIR)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as handle:
            json.dump(content, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        os.replace(temporary_name, destination)
    except Exception:
        try:
            os.unlink(temporary_name)
        except FileNotFoundError:
            pass
        raise


def main() -> None:
    with SOURCE_PATH.open(encoding="utf-8") as handle:
        source = json.load(handle)
    if not source or not all(isinstance(key, str) and isinstance(value, str) for key, value in source.items()):
        raise ValueError("en.json must be a non-empty flat string-to-string JSON object")

    translated: dict[str, dict[str, str]] = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(translate_one, locale, language, source) for locale, language in LOCALES.items()]
        for future in as_completed(futures):
            locale, content = future.result()
            translated[locale] = content

    # Do not create any output until all four translations pass structural validation.
    for locale in LOCALES:
        write_locale(locale, translated[locale])


if __name__ == "__main__":
    main()
