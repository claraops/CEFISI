#!/bin/sh
# Copies the Dockerfiles (and nginx.conf) of each brick into Docker/ (CI fails if they differ)
cd "$(dirname "$0")" && cp ../Back/Dockerfile back/Dockerfile && cp ../Front/Dockerfile ../Front/nginx.conf front/
