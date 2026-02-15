
const fs = require('fs');
const mysql = require('mysql2');
const path = require('path');

pathJson = {path: path.resolve(__dirname,'../.env')}

require('dotenv').config(pathJson);

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,  
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: {
        rejectUnauthorized: false
    }
});

connection.connect(async (err) => {
    if (err) {
        console.error("Error connecting : "+err.stack);
        return;
    }
    await console.log("Connected as Id "+connection.threadId);
});

module.exports = connection;