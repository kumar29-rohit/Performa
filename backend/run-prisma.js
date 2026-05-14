const { execSync } = require('child_process');

try {
  console.log('Running prisma generate...');
  execSync('npx prisma generate --schema=src/prisma/schema.prisma', { stdio: 'inherit' });
  console.log('Running prisma db push...');
  execSync('npx prisma db push --schema=src/prisma/schema.prisma --accept-data-loss', { stdio: 'inherit' });
  console.log('Done!');
} catch (err) {
  console.error('Error running prisma:', err.message);
}
