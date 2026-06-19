require('dotenv').config();

const config = {
  port: process.env.PORT || 80,
  databaseUrl: process.env.DATABASE_URL || 'sqlite:./database.sqlite',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = config;
