import { existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Checking build output...\n');

const distPath = join(__dirname, 'dist');

if (!existsSync(distPath)) {
  console.error('❌ ERROR: dist directory does not exist!');
  console.error('The build may have failed or not run yet.');
  process.exit(1);
}

console.log('✅ dist directory exists');

const files = readdirSync(distPath);
console.log(`📁 Found ${files.length} files/folders in dist:`);
files.forEach(file => console.log(`   - ${file}`));

const indexPath = join(distPath, 'index.html');
if (!existsSync(indexPath)) {
  console.error('\n❌ ERROR: index.html not found in dist!');
  process.exit(1);
}

console.log('\n✅ index.html exists');
console.log('✅ Build output looks good!\n');

