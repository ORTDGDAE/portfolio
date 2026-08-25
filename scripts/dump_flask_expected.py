#!/usr/bin/env python3
"""
Regenerate tests/fixtures/flask_expected.json from app.py.
==========================================================
`netlify/functions/api.js` is a JavaScript twin of the Flask routes in app.py
(Netlify has no Python functions runtime). This script records what Flask
actually returns for the deterministic parts of the API, so that

    npm run test:parity

can prove the JavaScript function still agrees with app.py.

Re-run it whenever you change app.py's routes or data:

    python3 scripts/dump_flask_expected.py
"""

from __future__ import annotations

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import KNOWLEDGE, app, local_reply  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "fixtures", "flask_expected.json")

QUESTION = "what about xyz?"
RANDOM_PROBE = "zzzz qqqq"


def main() -> int:
    expected: dict = {}
    with app.test_client() as client:
        response = client.get("/api/ea")
        expected["ea"] = {"status": response.status_code, "json": response.get_json()}

        expected["chat_by_key"] = {}
        for key in KNOWLEDGE:
            r = client.post("/api/chat", json={"message": key})
            expected["chat_by_key"][key] = {"status": r.status_code, "json": r.get_json()}

        expected["chat_question"] = {"message": QUESTION, "reply": local_reply(QUESTION)}
        # random.choice over the three fallbacks — record the whole pool
        expected["chat_fallback_pool"] = sorted({local_reply(RANDOM_PROBE) for _ in range(400)})
        expected["chat_fallback_probe"] = RANDOM_PROBE

        for name, kwargs in (
            ("chat_empty", {"json": {"message": ""}}),
            ("chat_badjson", {"data": "not json", "content_type": "application/json"}),
        ):
            r = client.post("/api/chat", **kwargs)
            expected[name] = {"status": r.status_code, "json": r.get_json()}

        expected["chat_get_status"] = client.get("/api/chat").status_code
        expected["unknown_api_status"] = client.get("/api/nope").status_code

        health = client.get("/health").get_json()
        expected["health"] = {"keys": sorted(health), "status_value": health["status"]}

        indicator = client.get("/api/indicator").get_json()
        expected["indicator"] = {
            "keys": sorted(indicator),
            "series_length": len(indicator["series"]),
            "price_is_last_tick": indicator["price"] == indicator["series"][-1],
            "max_decimals": max(
                len(repr(x).split(".")[1]) if "." in repr(x) else 0
                for x in [*indicator["series"], indicator["price"], indicator["rsi"]]
            ),
            "rsi_range": [35, 70],
        }

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(expected, fh, indent=2, sort_keys=True)
        fh.write("\n")

    print(f"Wrote {os.path.relpath(OUT, ROOT)}")
    print(f"  knowledge keys: {len(expected['chat_by_key'])}")
    print(f"  fallback pool : {len(expected['chat_fallback_pool'])} replies")
    return 0


if __name__ == "__main__":
    sys.exit(main())
