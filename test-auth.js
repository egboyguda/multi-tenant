const http = require('http');

const testLogin = () => {
  const data = JSON.stringify({ email: 'customer@uepbite.com', password: 'password123' });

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
      console.log('Login Status:', res.statusCode);
      console.log('Login Body:', body);
    });
  });

  req.on('error', error => console.error(error));
  req.write(data);
  req.end();
};

const testRegister = () => {
  const data = JSON.stringify({ name: 'New User', email: 'new@uepbite.com', password: 'password123' });

  const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/auth/register',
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
      console.log('Register Status:', res.statusCode);
      console.log('Register Body:', body);
    });
  });

  req.on('error', error => console.error(error));
  req.write(data);
  req.end();
};

testLogin();
setTimeout(testRegister, 1000);
