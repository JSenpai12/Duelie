import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import Header, HTTPException


def current_user_id(authorization: str | None = Header(None)) -> str:
    """Ask Supabase who owns the access token."""
    if not authorization or not authorization.startswith("Bearer "):
        print("AUTH: request had no token", flush=True)
        raise HTTPException(401, "Not logged in")
    request = Request(
        os.environ["SUPABASE_URL"].rstrip("/") + "/auth/v1/user",
        headers={"Authorization": authorization, "apikey": os.environ["SUPABASE_KEY"]},
    )
    try:
        with urlopen(request, timeout=10) as response:
            return json.load(response)["id"]
    except HTTPError as error:
        print("AUTH: Supabase said", error.code, error.read()[:200], flush=True)
        if error.code in (401, 403):
            raise HTTPException(401, "Not logged in")
        raise HTTPException(502, "Login service error")
    except URLError:
        raise HTTPException(502, "Login service unreachable")
