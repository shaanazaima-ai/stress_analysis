#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  NeuroSync — AI Stress Predictor  |  Setup Script
# ─────────────────────────────────────────────────────────────
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}╔══════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   NeuroSync — AI Stress Predictor    ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════╝${NC}"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo -e "${YELLOW}⚠  Node.js not found. Please install Node.js v18+ from https://nodejs.org${NC}"
  exit 1
fi

NODE_VER=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VER" -lt 16 ]; then
  echo -e "${YELLOW}⚠  Node.js v16+ required. Current: $(node -v)${NC}"
  exit 1
fi

echo -e "${GREEN}✔  Node.js $(node -v) detected${NC}"
echo ""

# Install deps
echo -e "${BLUE}📦  Installing dependencies...${NC}"
npm install

echo ""
echo -e "${GREEN}✔  All packages installed${NC}"
echo ""
echo -e "${BLUE}🚀  Starting dev server...${NC}"
echo -e "    Local:   ${GREEN}http://localhost:5173${NC}"
echo -e "    API URL: ${YELLOW}http://127.0.0.1:8099/predict${NC} (optional)"
echo ""

npm run dev
