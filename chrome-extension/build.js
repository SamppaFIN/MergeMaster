// Simple build script for Chrome extension
const fs = require('fs');
const path = require('path');

// Function to get all files in a directory recursively
function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  
  arrayOfFiles = arrayOfFiles || [];
  
  files.forEach((file) => {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      arrayOfFiles.push(path.join(dirPath, "/", file));
    }
  });
  
  return arrayOfFiles;
}

// Function to create a manifest for the build
function createBuildManifest() {
  const manifest = {
    "manifest_version": 3,
    "name": "Car Merge Game",
    "version": "1.0.0",
    "description": "A fun merge game where you combine cars to create ultimate vehicles. Play directly from your browser toolbar!",
    "icons": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    },
    "action": {
      "default_popup": "popup.html",
      "default_title": "Play Car Merge Game"
    },
    "permissions": [
      "storage"
    ]
  };
  
  return manifest;
}

// Main build function
function buildExtension() {
  console.log('Building Chrome extension...');
  
  // Create build directory
  const buildDir = './build';
  if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir);
  }
  
  // Copy all files except node_modules, build directory, and this script
  const allFiles = getAllFiles('.');
  const excludePatterns = [
    'node_modules',
    'build',
    'build.js',
    '.git'
  ];
  
  allFiles.forEach(file => {
    const shouldExclude = excludePatterns.some(pattern => file.includes(pattern));
    
    if (!shouldExclude) {
      const relativePath = path.relative('.', file);
      const destPath = path.join(buildDir, relativePath);
      
      // Skip debug test files
      if (relativePath === 'debug-test.html' || relativePath === 'shop-test.html') {
        return;
      }
      
      // Create directories if they don't exist
      const destDir = path.dirname(destPath);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      
      // Copy file
      fs.copyFileSync(file, destPath);
      console.log(`Copied ${relativePath}`);
    }
  });
  
  // Create or update manifest in build directory
  const manifest = createBuildManifest();
  fs.writeFileSync(
    path.join(buildDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );
  console.log('Created manifest.json');
  
  console.log('Build complete! Extension files are in the "build" directory.');
  console.log('To load in Chrome:');
  console.log('1. Open chrome://extensions');
  console.log('2. Enable "Developer mode"');
  console.log('3. Click "Load unpacked"');
  console.log('4. Select the "build" directory');
}

// Run build
buildExtension();