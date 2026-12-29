from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from database import get_connection
import pymysql

app = FastAPI(title="Employee Management System")


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"]
)


# Employee Validation Model
class Employee(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    email: EmailStr = Field(max_length=150)
    department: str = Field(min_length=1, max_length=100)


# Home API
@app.get("/")
def home():
    return {"message": "Employee API Running"}


# GET - Retrieve all employees
@app.get("/employees")
def get_employees():

    with get_connection() as connection:

        with connection.cursor() as cursor:

            cursor.execute(
                "SELECT * FROM employees ORDER BY id"
            )

            employees = cursor.fetchall()

            return employees


# POST - Add new employee
@app.post("/employees", status_code=201)
def add_employee(employee: Employee):

    try:
        with get_connection() as connection:

            with connection.cursor() as cursor:

                query = """
                    INSERT INTO employees
                    (name, email, department)
                    VALUES (%s, %s, %s)
                """

                values = (
                    employee.name,
                    employee.email,
                    employee.department
                )

                cursor.execute(query, values)

                connection.commit()

                return {
                    "message": "Employee added successfully",
                    "id": cursor.lastrowid
                }

    except pymysql.err.IntegrityError as error:

        if error.args[0] == 1062:

            raise HTTPException(
                status_code=409,
                detail="Email already exists"
            )

        raise

# UPDATE EMPLOYEE

@app.put("/employees/{employee_id}")
def update_employee(employee_id: int, employee: Employee):

    try:
        with get_connection() as connection:

            with connection.cursor() as cursor:

                cursor.execute(
                    "SELECT id FROM employees WHERE id = %s FOR UPDATE",
                    (employee_id,)
                )

                existing_employee = cursor.fetchone()

                if not existing_employee:
                    raise HTTPException(
                        status_code=404,
                        detail="Employee not found"
                    )

                query = """
                    UPDATE employees
                    SET name = %s,
                        email = %s,
                        department = %s
                    WHERE id = %s
                """

                values = (
                    employee.name,
                    employee.email,
                    employee.department,
                    employee_id
                )

                cursor.execute(query, values)

                connection.commit()

                return {
                    "message": "Employee updated successfully"
                }

    except pymysql.err.IntegrityError as error:

        if error.args[0] == 1062:
            raise HTTPException(
                status_code=409,
                detail="Email already exists"
            )

        raise
# DELETE EMPLOYEE

@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int):

    with get_connection() as connection:

        with connection.cursor() as cursor:

            query = """
                DELETE FROM employees
                WHERE id = %s
            """

            cursor.execute(query, (employee_id,))

            if cursor.rowcount == 0:

                raise HTTPException(
                    status_code=404,
                    detail="Employee not found"
                )

            connection.commit()

            return {
                "message": "Employee deleted successfully"
            }