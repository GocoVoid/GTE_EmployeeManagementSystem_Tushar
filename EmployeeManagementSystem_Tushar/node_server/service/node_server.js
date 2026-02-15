const http = require('http');
const port = (process.env.NODE_SERVER_PORT || 3001);
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');
const { response } = require('express');
require('dotenv').config();

const server = http.createServer(async (req,res) => {
    if (req.url=="/" && req.method=='GET') {
        fs.readFile(path.join(__dirname, '../view/index.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading index.html');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    }
    else if (req.url=="/login" && req.method=='GET') {
        fs.readFile(path.join(__dirname, '../view/login.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading login.html');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    }
    else if (req.url=="/register" && req.method=='GET') {
        fs.readFile(path.join(__dirname, '../view/register.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading register.html');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    }
    else if (req.url=="/get-employees" && req.method=='GET') {
        let data = await fetch("http://127.0.0.1/get-employees")
    }
    else if (req.url=="/edit-user-account" && req.method=='POST') {
        fs.readFile(path.join(__dirname, '../view/update-employee.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading login.html');
            } else {
                res.writeHead(200, {'content-type':'text/html'});
                let body = '';

                req.on('data', chunk => {
                    body += chunk.toString();
                });

                req.on('end', async () => {
                    const parsedData = querystring.parse(body);

                    const id = parsedData.id;
                    const name = parsedData.name;
                    const city = parsedData.city;

                    res.end(data.toString().replaceAll("{{id}}",id)
                                .replaceAll("{{name}}",name)
                                .replaceAll("{{city}}",city));

                })
            }
        });
    }
    else if (req.url=='/login' && req.method=='POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedData = querystring.parse(body);
            
            const id = parsedData.id;
            const password = parsedData.password;

            let result = await fetch(`http://127.0.0.1:5050/login?id=${id}&password=${password}`,{
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id,
                password: password
            })});
            
            let response = result.json();
            response.then(async (retrieved_data) => {
                if (retrieved_data[0]['COUNT(*)']==1) {
                    const result = await fetch(`http://127.0.0.1:5050/details`,{
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            id: id
                        })
                    })
                    
                    let employeeData = await result.json();
                    loggedIn_employeeId = employeeData[0].id;
                    if (employeeData[0].role=="Employee") {
                        fs.readFile(path.join(__dirname, '../view/employee-home-page.html'), "utf-8", async (err, data) => {
                            if (err) {
                                res.writeHead(500);
                                res.end('<h1>500 Internal Server Error</h1><a href="/login">Try Again</a>');
                            } else {
                                res.writeHead(200, { 'Content-Type': 'text/html' });
                        
                                res.end(data.replaceAll("{{role}}",employeeData[0].role)
                                                    .replaceAll("{{name}}",employeeData[0].name)
                                                    .replaceAll("{{id}}",id)
                                                    .replaceAll("{{city}}",employeeData[0].city));
                            }
                        });
                    } else if (employeeData[0].role=="Admin") {
                        let allEmpResponse = await fetch("http://127.0.0.1:5050/get-employees"); 
                        let allEmployees = await allEmpResponse.json();

                        fs.readFile(path.join(__dirname, '../view/admin-home-page.html'), "utf-8", async (err, data) => {
                                if (err) {
                                    res.writeHead(500);
                                    res.end('<h1>500 Internal Server Error</h1><a href="/login">Try Again</a>');
                                } else {
                                    res.writeHead(200, { 'Content-Type': 'text/html' });
                                    
                                    let tableRows = allEmployees.map(emp => {
                                        if (String(emp.id)!==loggedIn_employeeId) {
                                            return `<tr>
                                                <td>${emp.id}</td>
                                                <td>${emp.name}</td>
                                                <td>${emp.city}</td>
                                                <td>${emp.role}</td>
                                                <td>
                                                    <form action="/edit-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="hidden" name="name" value="${emp.name}">
                                                        <input type="hidden" name="city" value="${emp.city}">
                                                        <input type="submit" value="Edit" class="action-btn btn-edit">
                                                    </form>  
                                                    <form action="/delete-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="submit" value="Delete" class="action-btn btn-delete-user">
                                                    </form>   
                                                </td>
                                            </tr>`;
                                        } else {
                                            return `<tr>
                                                <td>${emp.id}</td>
                                                <td>${emp.name}</td>
                                                <td>${emp.city}</td>
                                                <td>${emp.role}</td>
                                                <td>
                                                    <form action="/edit-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="hidden" name="name" value="${emp.name}">
                                                        <input type="hidden" name="city" value="${emp.city}">
                                                        <input type="submit" value="Edit" class="action-btn btn-edit">
                                                    </form>  
                                                </td>
                                            </tr>`;
                                        }
                                    }).join('');
                    
                                    let renderedHtml = data
                                        .replaceAll("{{name}}", employeeData[0].name)
                                        .replaceAll("{{id}}",employeeData[0].id)
                                        .replaceAll("{{tableData}}", tableRows);
                        
                                    res.end(renderedHtml);}
                        });
                    }
                else {
                    res.writeHead(401, { 'Content-Type': 'text/html' });
                    res.end('<h1>401 Unauthorized</h1><p>Invalid Username or Password.</p><a href="/login">Try Again</a>');
                }
            }})
        })
    }
    else if (req.url=='/register' && req.method=='POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedData = querystring.parse(body);

            const id = parsedData.id;
            const password = parsedData.password;
            const name = parsedData.name;
            const role = parsedData.role;
            const city = parsedData.city;

            try {
                let result = await fetch(`http://127.0.0.1:5050/register`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: id,
                    password: password,
                    name: name,
                    role: role,
                    city: city
                })});
                
                if (result!=null) {
                    res.end(`<script>
                        alert("Account successfully created!");
                        window.location.href = "/login";
                    </script>`);
                } else if (result==null) {
                    res.end(`<script>
                        alert("User already exist in the database");
                        window.location.href = "/register";
                    </script>`);
                }
            } catch(err) {
                res.end('<h1 style="text-align:center;">500 Internal Server Error or User Already Exists</h1><p style="text-align:center;"><a href="/register">Try Again</a></p>')
            }
        })
    }
    else if (req.url=='/delete-account' && req.method=='POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedData = querystring.parse(body);

            const id = parsedData.id;

            try {
                let result = await fetch(`http://127.0.0.1:5050/delete-account`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: id
                })});

                let chk = await result.json();
                if (chk!=null) {
                    res.end(`<script>
                        alert("Account successfully deleted!");
                        window.location.href = "/login";
                    </script>`);
                } else {
                    res.end(`<script>
                        alert("Unable to delete user from database, Try Again");
                        window.history.back();
                    </script>`);
                }
            } catch(err) {
                res.end('<h1 style="text-align:center;">500 Internal Server Error</h1><p style="text-align:center;"><a href="/register">Try Again</a></p>')
            }
        })
    }
    else if (req.url=='/delete-user-account' && req.method=='POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedData = querystring.parse(body);

            const id = parsedData.id;

            try {
                let result = await fetch(`http://127.0.0.1:5050/delete-account`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: id
                })});

                if (result!=null) {
                    let allEmpResponse = await fetch("http://127.0.0.1:5050/get-employees"); 
                    let allEmployees = await allEmpResponse.json();
            
                    fs.readFile(path.join(__dirname, '../view/admin-home-page.html'), "utf-8", (err, data) => {
                        if (err) {
                            res.writeHead(500);
                            res.end('Error reloading admin page');
                        } else {
                            res.writeHead(200, { 'Content-Type': 'text/html' });
                            let tableRows = allEmployees.map(emp => {
                                if (emp.id!==loggedIn_employeeId) {
                                    return `<tr>
                                            <td>${emp.id}</td>
                                            <td>${emp.name}</td>
                                            <td>${emp.city}</td>
                                            <td>${emp.role}</td>
                                                <td>
                                                    <form action="/edit-user-account" method="GET">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="hidden" name="name" value="${emp.name}">
                                                        <input type="hidden" name="city" value="${emp.city}">
                                                        <input type="submit" value="Edit" class="action-btn btn-edit">
                                                    </form>  
                                                    <form action="/delete-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="submit" value="Delete" class="action-btn btn-delete-user">
                                                    </form>   
                                                </td>
                                            </tr>`;
                                } else {
                                    return `<tr>
                                                <td>${emp.id}</td>
                                                <td>${emp.name}</td>
                                                <td>${emp.city}</td>
                                                <td>${emp.role}</td>
                                                <td>
                                                    <form action="/edit-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="hidden" name="name" value="${emp.name}">
                                                        <input type="hidden" name="city" value="${emp.city}">
                                                        <input type="submit" value="Edit" class="action-btn btn-edit">
                                                    </form>  
                                                </td>
                                            </tr>`;
                                }
                            }).join('');
        
                            let renderedHtml = data
                                .replaceAll("{{name}}","")
                                .replaceAll("{{id}}",loggedIn_employeeId)
                                .replaceAll("{{tableData}}", tableRows);  
                            
                            res.end(renderedHtml);
                        }})
                } else {
                    res.end(`<script>
                        alert("Unable to delete user from database, Try Again");
                    </script>`);
                }
            } catch(err) {
                res.end('<h1 style="text-align:center;">500 Internal Server Error</h1><p style="text-align:center;"><a href="window.history.back()">Try Again</a></p>')
            }
        })
    }

    else if (req.url=='/update-user-confirm' && req.method=='POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedData = querystring.parse(body);

            const id = parsedData.id;
            const name = parsedData.name;
            const city = parsedData.city;
            const role = parsedData.role;

            try {
                let result = await fetch(`http://127.0.0.1:5050/update-user-confirm`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: id,
                    name: name,
                    city: city,
                    role: role
                })});

                if (result!=null) {
                    let allEmpResponse = await fetch("http://127.0.0.1:5050/get-employees"); 
                    let allEmployees = await allEmpResponse.json();
            
                    fs.readFile(path.join(__dirname, '../view/admin-home-page.html'), "utf-8", (err, data) => {
                        if (err) {
                            res.writeHead(500);
                            res.end('Error reloading admin page');
                        } else {
                            res.writeHead(200, { 'Content-Type': 'text/html' });
                            let tableRows = allEmployees.map(emp => {
                                if (emp.id!==loggedIn_employeeId) {
                                    return `<tr>
                                            <td>${emp.id}</td>
                                            <td>${emp.name}</td>
                                            <td>${emp.city}</td>
                                            <td>${emp.role}</td>
                                            <td>
                                                <form action="/edit-user-account" method="GET">
                                                    <input type="hidden" name="id" value="${emp.id}">
                                                    <input type="hidden" name="name" value="${emp.name}">
                                                    <input type="hidden" name="city" value="${emp.city}">
                                                    <input type="submit" value="Edit" class="action-btn btn-edit">
                                                </form>  
                                                <form action="/delete-user-account" method="POST">
                                                    <input type="hidden" name="id" value="${emp.id}">
                                                    <input type="submit" value="Delete" class="action-btn btn-delete-user">
                                                </form>   
                                            </td>
                                            </tr>`;
                                } else {
                                    return `<tr>
                                                <td>${emp.id}</td>
                                                <td>${emp.name}</td>
                                                <td>${emp.city}</td>
                                                <td>${emp.role}</td>
                                                <td>
                                                    <form action="/edit-user-account" method="POST">
                                                        <input type="hidden" name="id" value="${emp.id}">
                                                        <input type="hidden" name="name" value="${emp.name}">
                                                        <input type="hidden" name="city" value="${emp.city}">
                                                        <input type="submit" value="Edit" class="action-btn btn-edit">
                                                    </form>  
                                                </td>
                                            </tr>`;
                                }
                            }).join('');
        
                            let renderedHtml = data
                                .replaceAll("{{name}}","")
                                .replaceAll("{{tableData}}", tableRows);  
                                
                            res.end(renderedHtml);
                        }
                    })
                } else {
                    res.end(`<script>
                        alert("Unable to add user in the database :( Try Again");
                        window.history.back();
                    </script>`);
                }
            } catch(err) {
                res.end('<h1 style="text-align:center;">500 Internal Server Error or User Already Exists</h1><p style="text-align:center;"><a href="/register">Try Again</a></p>')
            }
        })
    }
})

server.listen(port,"localhost" , () => {
    console.log(`Successfully running at http://localhost:${port}`);
})