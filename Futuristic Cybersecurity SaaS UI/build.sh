#!/usr/bin/env bash
# Render build script — installs frontend deps, builds React, installs Python deps

set -e

echo "==> Installing Node dependencies..."
npm install

echo "==> Building React frontend..."
npm run build

echo "==> Installing Python dependencies..."
pip install -r backend/requirements.txt

echo "==> Build complete."
