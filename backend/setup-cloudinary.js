#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔧 Cloudinary Setup Helper');
console.log('========================');
console.log('');
console.log('This script will help you configure Cloudinary for HealthMate.');
console.log('');
console.log('📋 Steps to get your credentials:');
console.log('1. Go to: https://cloudinary.com/console');
console.log('2. Sign up for a free account');
console.log('3. Copy your credentials from the dashboard');
console.log('');

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function setupCloudinary() {
  try {
    console.log('📝 Please enter your Cloudinary credentials:');
    console.log('');
    
    const cloudName = await askQuestion('Cloud Name: ');
    const apiKey = await askQuestion('API Key: ');
    const apiSecret = await askQuestion('API Secret: ');
    
    if (!cloudName || !apiKey || !apiSecret) {
      console.log('❌ All fields are required. Please try again.');
      process.exit(1);
    }
    
    // Read current .env file
    const envPath = path.join(__dirname, '.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    
    // Update Cloudinary credentials
    envContent = envContent.replace(
      /CLOUDINARY_CLOUD_NAME=.*/,
      `CLOUDINARY_CLOUD_NAME=${cloudName}`
    );
    envContent = envContent.replace(
      /CLOUDINARY_API_KEY=.*/,
      `CLOUDINARY_API_KEY=${apiKey}`
    );
    envContent = envContent.replace(
      /CLOUDINARY_API_SECRET=.*/,
      `CLOUDINARY_API_SECRET=${apiSecret}`
    );
    
    // Write updated .env file
    fs.writeFileSync(envPath, envContent);
    
    console.log('');
    console.log('✅ Cloudinary credentials updated successfully!');
    console.log('');
    console.log('🔄 Please restart your server:');
    console.log('   npm run dev');
    console.log('');
    console.log('🧪 Test the setup:');
    console.log('   curl http://localhost:5000/api/health');
    console.log('');
    
  } catch (error) {
    console.error('❌ Error setting up Cloudinary:', error.message);
  } finally {
    rl.close();
  }
}

setupCloudinary();
