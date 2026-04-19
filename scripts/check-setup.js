const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const logFile = path.join(process.cwd(), 'install.log');

function log(message, type = 'INFO') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${type}] ${message}\n`;
  fs.appendFileSync(logFile, logMessage);
  console.log(logMessage.trim());
}

async function checkSetup() {
  // Clear old log
  if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
  
  log('Starting Installation Diagnostic Check...');

  // 1. Check .env file
  if (!fs.existsSync(path.join(process.cwd(), '.env'))) {
    log('.env file is MISSING!', 'ERROR');
  } else {
    log('.env file detected.');
  }

  // 2. Check Database Connectivity
  const prisma = new PrismaClient();
  try {
    log('Attempting to connect to the database...');
    await prisma.$connect();
    log('Database connection successful.');
    
    // Quick check on User count
    const userCount = await prisma.user.count();
    log(`Current user count in database: ${userCount}`);
    
  } catch (err) {
    log(`Database connection FAILED: ${err.message}`, 'ERROR');
  } finally {
    await prisma.$disconnect();
  }

  // 3. Check public directories
  const uploadsDir = path.join(process.cwd(), 'public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    log('Public uploads directory missing, creating it...', 'WARN');
    fs.mkdirSync(uploadsDir, { recursive: true });
  } else {
    log('Public uploads directory detected.');
  }

  log('Diagnostic Check Completed.');
}

checkSetup().catch(err => {
  log(`Unexpected error during diagnostic: ${err.message}`, 'CRITICAL');
  process.exit(1);
});
