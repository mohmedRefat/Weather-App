#!/bin/bash
# Quick start script for Weather App

echo "Starting Weather App server..."
echo ""

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    echo "Using Python server..."
    python3 server.py
elif command -v python &> /dev/null; then
    echo "Using Python server..."
    python server.py
elif command -v npx &> /dev/null; then
    echo "Using Node.js server..."
    npx http-server -p 8080 -o
else
    echo "Error: Neither Python 3 nor Node.js found!"
    echo "Please install Python 3 or Node.js to run the server."
    exit 1
fi

