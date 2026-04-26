import fs from 'fs';
import path from 'path';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.resolve(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
}

const files = walk('src/app');

files.forEach(file => {
  if (file.endsWith('.tsx') || file.endsWith('.ts')) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Fix imports
    content = content.replace(/import\s+{[^}]*useNavigate[^}]*}\s+from\s+['"]react-router-dom['"];?/g, '');
    
    // Ensure useRouter is imported from next/navigation
    if (content.includes('navigate') || content.includes('useRouter')) {
      if (!content.includes('next/navigation')) {
        content = content.replace(/import\s+{(.*?)}\s+from\s+['"]react-router-dom['"];?/g, (match, p1) => {
           return `import { ${p1}, useRouter } from "next/navigation";`;
        });
      }
    }

    // Fix variable declaration
    content = content.replace(/const navigate = useNavigate\(\);?/g, 'const router = useRouter();');
    
    // Fix calls
    content = content.replace(/\bnavigate\(-1\)/g, 'router.back()');
    content = content.replace(/\bnavigate\(/g, 'router.push(');
    
    // Clean up any remaining react-router-dom imports
    content = content.replace(/import\s+{[^}]*}\s+from\s+['"]react-router-dom['"];?/g, '');

    fs.writeFileSync(file, content);
  }
});
