// Check if hardhat node is running
import http from 'http';

const checkHardhatNode = () => {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: 8545,
      path: '/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 400);
    });

    req.on('error', () => {
      resolve(false);
    });

    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });

    req.end();
  });
};

const isRunning = await checkHardhatNode();
if (!isRunning) {
  console.error('Hardhat node is not running. Please start it with: npx hardhat node');
  process.exit(1);
}

