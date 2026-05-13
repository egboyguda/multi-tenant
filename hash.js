const bcrypt = require('bcryptjs');
const fs = require('fs');
fs.writeFileSync('hash.txt', bcrypt.hashSync('password123', 10));
