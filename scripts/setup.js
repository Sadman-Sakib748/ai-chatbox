import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.join(__dirname, '..');
const envPath = path.join(rootDir, '.env.local');
const envExamplePath = path.join(rootDir, '.env.example');
const dataDir = path.join(rootDir, 'data');

console.log('\n╔════════════════════════════════════════════════════╗');
console.log('║     AIChat Backend Setup                           ║');
console.log('╚════════════════════════════════════════════════════╝\n');

// Create data directory
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✓ Created data directory');
}

// Check if .env.local exists
if (fs.existsSync(envPath)) {
  console.log('✓ .env.local already exists');
} else {
  // Copy from .env.example
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✓ Created .env.local from .env.example');
  }
}

// Generate JWT_SECRET if not set
const envContent = fs.readFileSync(envPath, 'utf-8');
if (envContent.includes('JWT_SECRET=your_jwt_secret_key_here_change_this')) {
  const crypto = await import('crypto');
  const jwtSecret = crypto.randomBytes(32).toString('base64');
  const updatedEnv = envContent.replace(
    'JWT_SECRET=your_jwt_secret_key_here_change_this',
    `JWT_SECRET=${jwtSecret}`
  );
  fs.writeFileSync(envPath, updatedEnv);
  console.log('✓ Generated JWT_SECRET');
}

console.log('\n✓ Setup complete!\n');
console.log('Next steps:');
console.log('  1. npm install');
console.log('  2. npm run dev\n');
