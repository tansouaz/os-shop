#!/bin/bash

echo "Starting OS Project..."

echo "Starting Backend..."
cd backup || exit 1
source venv/bin/activate || exit 1
python app.py &
BACKEND_PID=$!

echo "Starting Frontend..."
cd ../web/frontend || exit 1
npm run dev &
FRONTEND_PID=$!

wait $BACKEND_PID $FRONTEND_PID