const http = require('http');

const testLoginNew = () => {
  const data = JSON.stringify({ email: 'new@uepbite.com', password: 'password123' });

  const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, res => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => {
      console.log('New User Login Status:', res.statusCode);
      console.log('New User Login Body:', body);
    });
  });

  req.on('error', error => console.error(error));
  req.write(data);
  req.end();
};

testLoginNew();
