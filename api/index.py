import os
import sys

# Make the extracted Flask project importable on Vercel.
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from portfolio.app import app  # noqa: E402

# Vercel expects a WSGI callable named `app`.
