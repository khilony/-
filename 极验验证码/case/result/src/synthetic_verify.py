"""本地合成挑战链路：演示参数生成、字段顺序、一次性状态和 JSONP 校验。"""

from __future__ import annotations

import hashlib
import hmac
import json
from collections import OrderedDict
from dataclasses import dataclass


LAB_KEY = b"controlled-lab-key-v1"


def canonical_json(value: object) -> bytes:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode()


@dataclass
class LabChallenge:
    lot_number: str
    payload: str
    process_token: str
    consumed: bool = False


class LocalSession:
    """纯内存 Session；不创建套接字，也不访问真实接口。"""

    def __init__(self, seed: str) -> None:
        self.seed = seed
        self.challenge: LabChallenge | None = None

    def load(self) -> LabChallenge:
        lot_number = hashlib.sha256(f"lot:{self.seed}".encode()).hexdigest()[:32]
        payload = hashlib.sha256(f"payload:{self.seed}".encode()).hexdigest()
        process_token = hashlib.sha256(f"token:{self.seed}".encode()).hexdigest()
        self.challenge = LabChallenge(lot_number, payload, process_token)
        return self.challenge

    def verify(self, query: OrderedDict[str, str]) -> str:
        if self.challenge is None:
            return "lab_cb({\"result\":\"fail\",\"reason\":\"missing_load\"})"
        if self.challenge.consumed:
            return "lab_cb({\"result\":\"fail\",\"reason\":\"replay\"})"
        expected = build_w(self.challenge, build_payload())
        matches = (
            query.get("lot_number") == self.challenge.lot_number
            and query.get("payload") == self.challenge.payload
            and query.get("process_token") == self.challenge.process_token
            and hmac.compare_digest(query.get("w", ""), expected)
        )
        self.challenge.consumed = True
        result = {"result": "success" if matches else "fail", "reason": "ok" if matches else "mismatch"}
        return f"lab_cb({json.dumps(result, separators=(',', ':'))})"


def build_payload() -> dict[str, object]:
    return {
        "answer": [{"x": 42, "y": 24, "t": 350}],
        "environment": {"language": "zh-CN", "platform": "LAB_PLATFORM"},
        "protocol": 1,
    }


def build_w(challenge: LabChallenge, payload: dict[str, object]) -> str:
    message = b"|".join(
        [
            challenge.lot_number.encode(),
            challenge.payload.encode(),
            challenge.process_token.encode(),
            canonical_json(payload),
        ]
    )
    return "lab1." + hmac.new(LAB_KEY, message, hashlib.sha256).hexdigest()


def build_verify_request(challenge: LabChallenge, w_value: str) -> OrderedDict[str, str]:
    return OrderedDict(
        [
            ("callback", "lab_cb"),
            ("captcha_id", "LOCAL_SYNTHETIC"),
            ("client_type", "web"),
            ("lot_number", challenge.lot_number),
            ("payload", challenge.payload),
            ("process_token", challenge.process_token),
            ("payload_protocol", "1"),
            ("pt", "1"),
            ("w", w_value),
        ]
    )


def parse_jsonp(text: str) -> dict[str, str]:
    prefix = "lab_cb("
    if not text.startswith(prefix) or not text.endswith(")"):
        raise ValueError("invalid JSONP")
    return json.loads(text[len(prefix) : -1])


def main() -> int:
    session = LocalSession(seed="fixture-001")
    challenge = session.load()
    w_value = build_w(challenge, build_payload())
    query = build_verify_request(challenge, w_value)
    response = parse_jsonp(session.verify(query))
    replay = parse_jsonp(session.verify(query))
    output = {
        "mode": "CONTROLLED_LAB",
        "transport": "in-memory; no network",
        "query_order": list(query.keys()),
        "w": {"prefix": w_value[:10], "length": len(w_value), "sha256": hashlib.sha256(w_value.encode()).hexdigest()},
        "first_verify": response,
        "replay_verify": replay,
    }
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0 if response["result"] == "success" and replay["reason"] == "replay" else 1


if __name__ == "__main__":
    raise SystemExit(main())
