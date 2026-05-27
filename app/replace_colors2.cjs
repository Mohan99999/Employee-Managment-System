const fs = require('fs');
const path = require('path');

const colorMap = {
  '#22C55E': '#658354',
  '#22c55e': '#658354',
  '#16A34A': '#4b6043',
  '#16a34a': '#4b6043',
  '#4ADE80': '#87ab69',
  '#4ade80': '#87ab69',
  '#DCFCE7': '#ddead1',
  '#dcfce7': '#ddead1',
  '#BBF7D0': '#c7ddb5',
  '#bbf7d0': '#c7ddb5',
  '#F0FDF4': '#f2f6ee',
  '#f0fdf4': '#f2f6ee'
};

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  for (const [oldColor, newColor] of Object.entries(colorMap)) {
    const regex = new RegExp(oldColor, 'g');
    content = content.replace(regex, newColor);
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated:', filePath);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      replaceInFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, 'src'));
console.log('Second color replacement complete.');
