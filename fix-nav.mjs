import fs from 'fs';
import path from 'path';

const basePath = path.normalize(path.resolve('src/app'));

function walk(dir) {
  let results = [];
  const normalizedDir = path.normalize(path.resolve(dir));
  if (!normalizedDir.startsWith(basePath)) {
    console.error(`Access denied to path: ${normalizedDir}`);
    return results;
  }
  const list = fs.readdirSync(normalizedDir);
  list.forEach(file => {
    const joinedPath = path.join(normalizedDir, file);
    const fullPath = path.normalize(joinedPath);
    if (!fullPath.startsWith(basePath)) {
      console.warn(`Skipping path outside restricted directory: ${fullPath}`);
      return;
    }
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk(basePath);

files.forEach(file => {
  const resolvedPath = path.normalize(path.resolve(file));
  if (!resolvedPath.startsWith(basePath)) {
    console.error(`Access denied to file: ${resolvedPath}`);
    return;
  }
  if (resolvedPath.endsWith('.tsx') || resolvedPath.endsWith('.ts')) {
    let content = fs.readFileSync(resolvedPath, 'utf8');
    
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

    fs.writeFileSync(resolvedPath, content);
  }
});
