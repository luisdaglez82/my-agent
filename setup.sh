#!/bin/bash
set -e

# 1. Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Install PM2 globally
sudo npm install -g pm2

# 3. Clone your GitHub repo
git clone https://github.com/luisdaglez82/my-agent.git claude-agent
cd claude-agent

# 4. Install dependencies
npm install

# 5. Set your API key (replace with your actual key)
echo "ANTHROPIC_API_KEY=your_key_here" > .env

# 6. Start with PM2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup # ← run the command it outputs to survive reboots

echo ""
echo "✅ Agent deployed! Useful commands:"
echo "  pm2 status              - check agent status"
echo "  pm2 logs claude-agent   - view logs"
echo "  pm2 restart claude-agent - restart agent"
echo ""
echo "To pull updates:"
echo "  git pull && npm install && pm2 restart claude-agent"
