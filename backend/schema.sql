-- Create users table
CREATE TABLE IF NOT EXISTS koduser (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'customer',
    balance DECIMAL(15,2) DEFAULT 100000.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user tokens table
CREATE TABLE IF NOT EXISTS UserToken (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL REFERENCES koduser(username) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_user_token_username ON UserToken(username);
CREATE INDEX IF NOT EXISTS idx_koduser_username ON koduser(username);
