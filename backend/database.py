import os
import pymysql
from dotenv import load_dotenv

load_dotenv()

def get_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "employee_db"),
        port=int(os.getenv("DB_PORT", "3306")),
        cursorclass=pymysql.cursors.DictCursor,
    )

if __name__ == "__main__":
    try:
        with get_connection() as connection:

            print("MySQL Connected Successfully")

            with connection.cursor() as cursor:

                cursor.execute(
                    "SELECT * FROM employees ORDER BY id"
                )

                employees = cursor.fetchall()

                print("Employee Details:")

                for employee in employees:
                    print(employee)

    except pymysql.MySQLError as error:
        print("Database Error:", error)
