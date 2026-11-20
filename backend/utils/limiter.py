"""
Shared slowapi Limiter instance.

Router modules import `limiter` from here (not from main) to avoid a circular
import: main.py imports the routers, so a router importing `limiter` from
main would import main.py itself, which hasn't finished defining `app` yet.

Client-IP keying behind Railway's proxy
---------------------------------------
On Railway every request reaches uvicorn from the edge proxy, so
`request.client.host` is the proxy's IP for ALL users. Keying on it put every
user into one shared bucket (10 share views/min for the whole internet).

The proxy appends the real client IP to the END of X-Forwarded-For. Anything
to the left of that entry was sent by the client and can be forged, so we take
the RIGHTMOST entry. (Starting uvicorn with --forwarded-allow-ips="*" would
instead trust the LEFTMOST entry, which an attacker could rotate to dodge the
limit; that's why this is done here and not in the start command.)

Locally there is no proxy and no header, so we fall back to the socket address.
"""

from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request


def client_ip(request: Request) -> str:
    """Return the real client IP, as appended by the trusted edge proxy."""
    forwarded_for = request.headers.get("x-forwarded-for", "")
    if forwarded_for:
        rightmost = forwarded_for.split(",")[-1].strip()
        if rightmost:
            return rightmost
    return get_remote_address(request)


limiter = Limiter(key_func=client_ip)
