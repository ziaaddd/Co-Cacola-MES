const dns = require('node:dns');

function configureDnsServers() {
  const configuredServers = process.env.DNS_SERVERS;
  if (!configuredServers) return;

  const servers = configuredServers
    .split(',')
    .map((server) => server.trim())
    .filter(Boolean);

  if (servers.length) dns.setServers(servers);
}

module.exports = configureDnsServers;
