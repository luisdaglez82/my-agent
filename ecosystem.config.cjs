module.exports = {
  apps: [{
    name: "claude-agent",
    script: "src/agent.js",
    watch: false,
    restart_delay: 3000,
    max_restarts: 10,
    env: {
      NODE_ENV: "production",
      ANTHROPIC_API_KEY: "your_key_here"
    },
    log_file: "logs/agent.log",
    error_file: "logs/error.log",
    out_file: "logs/out.log"
  }]
};
