# Assignment 2 - Expenses API (Express 5, MVC)

- **Full name:** Nazar Baktybay
- **Group:** SE-2530
- **Last digit of student ID:** 9
- **Variant:** 9 - Expenses, `/api/expenses`, filter by `category`

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start      # http://localhost:3000 (or the PORT variable)
npm run dev    # restarts on file changes
```

## Endpoints

| Method | Path | Success | Errors |
|--------|------|---------|--------|
| GET | `/` | 200 | - |
| GET | `/api/expenses?category=food` | 200 | - |
| GET | `/api/expenses/:id` | 200 | 404 |
| POST | `/api/expenses` | 201 + `Location` | 400 |
| PUT | `/api/expenses/:id` | 200 | 400, 404 |
| PATCH | `/api/expenses/:id` | 200 | 400, 404 |
| DELETE | `/api/expenses/:id` | 204 | 404 |

Unsupported method on a known path: 405 with `Allow`. Unknown path: 404.

## Architecture

Each request first gets an ID, then the logger starts timing it and `express.json()` parses the body.
The router matches the method and path, and for POST, PUT and PATCH runs the validation middleware with the model's rules.
The controller reads `req`, calls the model and sends the JSON response with the status code.
The model is the only layer that reads or writes `data/expenses.json`.
Unknown paths reach the 404 middleware, and errors (also from async code) reach the single error handler.

## What Express replaced

1. My own route table and `:id` matching (`router.js`): now `express.Router()` and `req.params`.
2. Reading the body stream and `JSON.parse`: now `express.json()`.
3. `sendJson()` with `writeHead` and `Content-Length`: now `res.status().json()`.
4. Parsing the query string with `new URL()`: now `req.query`.
5. The `try/catch` around every handler: Express 5 passes rejected promises to the error handler.

## Testing

Start the server, import `postman/assignment2.postman_collection.json` into Postman and run the collection from top to bottom (7 endpoint requests and 5 error cases).

## AI usage statement

Claude (Anthropic) was used to write the code, the Postman collection and this README, based on my Assignment 1.
