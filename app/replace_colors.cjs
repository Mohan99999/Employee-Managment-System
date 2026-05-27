const fs = require('fs');
const path = require('path');

const colorMap = {
  '#4F7F45': '#22C55E',
  '#6F9B63': '#4ADE80',
  '#3E6436': '#16A34A',
  '#3F6B36': '#16A34A',
  '#EEF7EA': '#DCFCE7',
  '#DDEFD6': '#BBF7D0',
  '#F7FAF3': '#F0FDF4',
  '#DDE7D5': '#BBF7D0',
  // lowercase versions just in case
  '#4f7f45': '#22C55E',
  '#6f9b63': '#4ADE80',
  '#3e6436': '#16A34A',
  '#3f6b36': '#16A34A',
  '#eef7ea': '#DCFCE7',
  '#ddefd6': '#BBF7D0',
  '#f7faf3': '#F0FDF4',
  '#dde7d5': '#BBF7D0'
};

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  for (const [oldColor, newColor] of Object.entries(colorMap)) {
    // Escape and replace globally, case-insensitive is not needed if we mapped lowercase too,
    // but let's use regex for safety
    const regex = new RegExp(oldColor, 'gi');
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
console.log('Color replacement complete.');
