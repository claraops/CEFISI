#!/bin/sh
# Copies the backend Dockerfile into Docker/ (CI fails if the two differ)
cd "$(dirname "$0")" && cp ../Back/Dockerfile back/Dockerfile
