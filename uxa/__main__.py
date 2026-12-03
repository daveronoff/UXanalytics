"""CLI:  python -m uxa [--site miltenyi] serve | sync --source demo|file --path x.jsonl | analyze | ropa | user add|list"""
from __future__ import annotations

import argparse
import json


def main() -> None:
    from .settings_env import load_env_file
    loaded = load_env_file()          # local .env (ignored by Git) for keys and settings
    if loaded:
        print(f"Loaded from .env: {', '.join(sorted(loaded))}")
    ap = argparse.ArgumentParser(prog="uxa")
    ap.add_argument("--site", help="site profile in config/sites/ (default: $UXA_SITE or miltenyi)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("serve")
    import os as _os
    # Hosting platforms (Railway, Render, ...) set PORT and need 0.0.0.0; locally it stays 127.0.0.1:8000.
    s.add_argument("--host", default=_os.environ.get("HOST") or ("0.0.0.0" if _os.environ.get("PORT") else "127.0.0.1"))
    s.add_argument("--port", type=int, default=int(_os.environ.get("PORT") or 8000))
    y = sub.add_parser("sync")
    y.add_argument("--source", choices=["demo", "file", "mouseflow", "ga4"], required=True)
    y.add_argument("--path")
    y.add_argument("--days", type=int, default=90)
    sub.add_parser("analyze")
    sub.add_parser("ropa")
    u = sub.add_parser("user", help="accounts for signing in (the first one turns sign-in on)")
    u.add_argument("action", choices=["add", "list"])
    u.add_argument("--email")
    u.add_argument("--name", default="")
    u.add_argument("--role", choices=["viewer", "editor", "admin"], default="admin")
    args = ap.parse_args()
    if args.site:
        import os
        os.environ["UXA_SITE"] = args.site

    if args.cmd == "serve":
        import uvicorn
        from .api import create_app
        uvicorn.run(create_app(), host=args.host, port=args.port)
        return

    from .engine import Engine
    eng = Engine()
    if args.cmd == "user":
        from getpass import getpass
        from .auth import Accounts, AuthError, public, session_secret
        acc = Accounts(eng.store, session_secret(eng.settings.secret))
        if args.action == "list":
            print(json.dumps([public(x) for x in acc.all()], indent=2))
            return
        email = args.email or input("E-mail address: ")
        pw = getpass("Password (at least 10 characters): ")
        try:
            made = acc.create(email, args.name, args.role, pw)
        except AuthError as e:
            raise SystemExit(str(e))
        print(f"Added {made['email']} as {made['role']}. Sign-in is now on for this database ({eng.settings.db_path}).")
        return
    if args.cmd == "sync":
        import os
        if args.source == "demo":
            from .connectors.demo import DEFAULT_SOURCES
            print(json.dumps(eng.load_demo(eng.store.get_kv("sources") or DEFAULT_SOURCES), indent=2))
            return
        elif args.source == "file":
            from .connectors.file import FileConnector
            conn = FileConnector(args.path)
        elif args.source == "mouseflow":
            # same path as the app's daily sync: sampled, personal fields dropped, joined to GA4 visits
            print(json.dumps(eng.sync_mouseflow("cli"), indent=2))
            return
        else:
            from .connectors.ga4 import GA4BigQueryConnector
            conn = GA4BigQueryConnector(os.environ["GA4_BQ_PROJECT"], os.environ["GA4_BQ_DATASET"])
        print(json.dumps(eng.sync(conn, days=args.days), indent=2))
    elif args.cmd == "analyze":
        print(json.dumps(eng.analyze(), indent=2, default=str))
    elif args.cmd == "ropa":
        print(json.dumps(eng.ropa(), indent=2))


if __name__ == "__main__":
    main()
