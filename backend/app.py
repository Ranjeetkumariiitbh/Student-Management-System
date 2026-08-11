from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector


# ==========================================
# FLASK APP
# ==========================================

app = Flask(__name__)

CORS(app)


# ==========================================
# MYSQL CONNECTION
# ==========================================

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password=os.getenv("MYSQL_PASSWORD"),
    database="student_management"
)


# ==========================================
# HOME
# ==========================================

@app.route("/")
def home():

    return "Student Management System Backend is Running!"


# ==========================================
# READ ALL STUDENTS
# GET /students
# ==========================================

@app.route("/students", methods=["GET"])
def get_students():

    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM students"
    )

    students = cursor.fetchall()

    cursor.close()

    return jsonify(students)


# ==========================================
# CREATE STUDENT
# POST /students
# ==========================================

@app.route("/students", methods=["POST"])
def add_student():

    data = request.json

    name = data["name"]
    age = data["age"]
    city = data["city"]


    cursor = db.cursor()


    query = """
        INSERT INTO students (name, age, city)
        VALUES (%s, %s, %s)
    """


    cursor.execute(
        query,
        (name, age, city)
    )


    db.commit()

    cursor.close()


    return jsonify({

        "message": "Student added successfully!"

    }), 201


# ==========================================
# GET SINGLE STUDENT
# GET /students/2
# ==========================================

@app.route("/students/<int:id>", methods=["GET"])
def get_student(id):

    cursor = db.cursor(
        dictionary=True
    )


    query = """
        SELECT *
        FROM students
        WHERE id = %s
    """


    cursor.execute(
        query,
        (id,)
    )


    student = cursor.fetchone()


    cursor.close()


    if student is None:

        return jsonify({

            "message": "Student not found"

        }), 404


    return jsonify(student)


# ==========================================
# UPDATE STUDENT
# PUT /students/2
# ==========================================

@app.route("/students/<int:id>", methods=["PUT"])
def update_student(id):

    data = request.json

    name = data["name"]
    age = data["age"]
    city = data["city"]


    cursor = db.cursor()


    query = """
        UPDATE students
        SET name = %s,
            age = %s,
            city = %s
        WHERE id = %s
    """


    cursor.execute(

        query,

        (
            name,
            age,
            city,
            id
        )

    )


    db.commit()


    cursor.close()


    return jsonify({

        "message": "Student updated successfully!"

    })


# ==========================================
# DELETE STUDENT
# DELETE /students/2
# ==========================================

@app.route("/students/<int:id>", methods=["DELETE"])
def delete_student(id):

    cursor = db.cursor()


    query = """
        DELETE FROM students
        WHERE id = %s
    """


    cursor.execute(

        query,

        (id,)

    )


    db.commit()


    cursor.close()


    return jsonify({

        "message": "Student deleted successfully!"

    })


# ==========================================
# START FLASK SERVER
# ==========================================

if __name__ == "__main__":

    app.run(
        debug=True
    )