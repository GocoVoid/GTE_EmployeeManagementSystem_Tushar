const connection = require('../util/dbconnect.js').promise();

//Check User
const checkUser = async (user) => {
    const sql = "SELECT COUNT(*) FROM users WHERE id=? and password=?";
    const params = [user.id, user.password];
    try {
        const [result] = await connection.query(sql, params);
        return result;
    } catch(err) {
        return null;
    }
}

//Add User
const addUser = async (user) => {
    const sql = "INSERT INTO users (id, password, name, city, role) VALUES (?,?,?,?,?)";
    const params = [user.id, user.password, user.name, user.city, user.role];
    try {
        const [result] = await connection.query(sql, params);
        return result;
    } catch(err)  {
        return null;
    }
}

//Delete User
const deleteUser = async (id) => {
    const sql = "DELETE FROM users WHERE id = ?";
    try {
        const [result] = await connection.query(sql, id);
        return result;
    } catch(err)  {
        return null;
    }
}

//Get Employee Details by ID
const getEmployeeById = async (id) => {
    const sql = "SELECT name,city,role FROM users WHERE id=?";
    try {
        const [result] = await connection.query(sql, id);
        return result;
    } catch(err)  {
        return null;
    }
}

//Get All Employees
const getEmployees = async () => {
    const sql = "SELECT id,name,role,city FROM users";
    try {
        const [result] = await connection.query(sql);
        return result;
    } catch(err)  {
        return null;
    }
}

//Update user data
const updateUser = async (user) => {
    const sql = "UPDATE users SET name=?, city=?, role=? WHERE id=?";
    const params = [user.name,user.city,user.role,user.id];
    try {
        const [result] = await connection.query(sql,params);
        return result;
    } catch(err)  {
        return null;
    }
}

module.exports = {checkUser,addUser,deleteUser,getEmployeeById,getEmployees,updateUser};
