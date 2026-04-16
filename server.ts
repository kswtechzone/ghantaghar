const path = require('path');
process.chdir(path.join(__dirname, '.next', 'standalone'));
require('./.next/standalone/server.js');