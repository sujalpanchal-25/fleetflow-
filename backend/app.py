from flask import Flask, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from flask_mail import Mail, Message
from itsdangerous import URLSafeTimedSerializer
from functools import wraps
from datetime import timedelta
import mysql.connector

app = Flask(__name__)
app.secret_key = "super_secret_key_change_this"
app.permanent_session_lifetime = timedelta(hours=5)

# Cookie security for cross-origin local development
app.config["SESSION_COOKIE_SAMESITE"] = "LAX"
app.config["SESSION_COOKIE_SECURE"] = False

# Updated CORS to handle standard Next.js ports
CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:3000", "http://localhost:3001"]
)

# ================= EMAIL CONFIG =================
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'sujalpanchall25072005@gmail.com'
app.config['MAIL_PASSWORD'] = 'pnht ldaj ahbl jtwg'

mail = Mail(app)
serializer = URLSafeTimedSerializer(app.secret_key)

# ================= DATABASE =================
def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="sujal@2575",
        database="fleetflow"
    )

# ================= ROLE DECORATOR =================
def role_required(roles):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if "role" not in session:
                return jsonify({"message": "Unauthorized"}), 401
            if session["role"] not in roles:
                return jsonify({"message": "Access denied"}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator

# ================= AUTH =================
@app.route("/register", methods=["POST"])
def register():
    data = request.json
    hashed = generate_password_hash(data["password"])
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO users (name,email,password,role)
        VALUES (%s,%s,%s,%s)
    """, (data["name"], data["email"], hashed, data.get("role","dispatcher")))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"message": "User registered"}), 201

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM users WHERE email=%s", (data["email"],))
    user = cur.fetchone()
    cur.close()
    conn.close()
    if user and check_password_hash(user["password"], data["password"]):
        session.permanent = True
        session["user_id"] = user["id"]
        session["role"] = user["role"]
        session["name"] = user["name"]
        return jsonify({
            "logged_in": True,
            "name": user["name"],
            "role": user["role"]
        })
    return jsonify({"message": "Invalid credentials"}), 401

@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})

@app.route("/check-auth")
def check_auth():
    if "user_id" in session:
        return jsonify({
            "logged_in": True,
            "name": session["name"],
            "role": session["role"]
        })
    return jsonify({"logged_in": False})

# ================= FORGOT PASSWORD =================
@app.route("/forgot-password", methods=["POST"])
def forgot_password():
    email = request.json.get("email")
    token = serializer.dumps(email, salt="reset-salt")
    reset_link = f"http://localhost:3000/reset/{token}"
    msg = Message("Password Reset", sender=app.config['MAIL_USERNAME'], recipients=[email])
    msg.body = f"Click link to reset password:\n{reset_link}\nExpires in 10 minutes."
    mail.send(msg)
    return jsonify({"message": "Reset email sent"})

@app.route("/reset-password/<token>", methods=["POST"])
def reset_password(token):
    try:
        email = serializer.loads(token, salt="reset-salt", max_age=600)
    except:
        return jsonify({"error": "Invalid or expired token"}), 400
    new_password = generate_password_hash(request.json["password"])
    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE users SET password=%s WHERE email=%s", (new_password, email))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"message": "Password updated"})

# ================= VEHICLES =================
@app.route('/vehicles', methods=['POST'])
def add_vehicle():
    db = get_db()
    data = request.json
    cursor = db.cursor()
    cursor.execute("""
        INSERT INTO vehicles (license_plate, model, type, payload, odometer)
        VALUES (%s, %s, %s, %s, %s)
    """, (data['license_plate'], data['model'], data['type'], data['payload'], data['odometer']))
    db.commit()
    return jsonify({"message": "Vehicle added"})

@app.route('/vehicles', methods=['GET'])
def get_vehicles():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM vehicles")
    vehicles = cursor.fetchall()
    return jsonify(vehicles)

# ================= DRIVERS =================
@app.route("/drivers", methods=["GET"])
def get_drivers():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM drivers")
    drivers = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify(drivers)

@app.route("/drivers", methods=["POST"])
@role_required(["admin","manager"])
def add_driver():
    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO drivers (name,license_no,expiry_date)
        VALUES (%s,%s,%s)
    """,(data["name"],data["licenseNo"],data["expiryDate"]))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"message":"Driver added"})

# ================= TRIPS (Trip Dispatcher Screen) =================
@app.route("/trips", methods=["GET"])
def get_trips():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM trips")
    trips = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify(trips)

@app.route("/trips", methods=["POST"])
@role_required(["admin", "manager", "dispatcher"])
def create_trip():
    data = request.json

    if not data:
        return jsonify({"message": "No data provided"}), 400

    v_id = data.get("vehicleId")
    d_id = data.get("driverId")
    cargo_weight = data.get("cargoWeight")

    if not v_id or not d_id:
        return jsonify({"message": "Please select both a vehicle and a driver"}), 400

    if not cargo_weight:
        return jsonify({"message": "Cargo weight is required"}), 400

    db = get_db()
    cur = db.cursor(dictionary=True)

    # Get vehicle details
    cur.execute("SELECT capacity, status FROM vehicles WHERE id=%s", (v_id,))
    vehicle = cur.fetchone()

    if not vehicle:
        db.close()
        return jsonify({"message": "Vehicle not found"}), 404

    if vehicle["status"] != "Available":
        db.close()
        return jsonify({"message": f"Vehicle is currently {vehicle['status']}"}), 400

    # Check cargo weight
    if float(cargo_weight) > float(vehicle["capacity"]):
        db.close()
        return jsonify({
            "message": f"Cargo weight exceeds vehicle capacity ({vehicle['capacity']}kg)!"
        }), 400

    # Insert trip
    cur.execute("""
        INSERT INTO trips (vehicle_id, driver_id, cargo_weight, status)
        VALUES (%s, %s, %s, %s)
    """, (v_id, d_id, cargo_weight, "Ongoing"))

    # Update vehicle status
    cur.execute("UPDATE vehicles SET status='On Trip' WHERE id=%s", (v_id,))

    db.commit()
    db.close()

    return jsonify({"message": "Trip created successfully"}), 201

# ================= MAINTENANCE (Maintenance Screen) =================
@app.route("/maintenance", methods=["GET"])
def get_maintenance():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM maintenance")
    logs = cursor.fetchall()
    db.close()
    return jsonify(logs)

@app.route("/maintenance", methods=["POST"])
@role_required(["admin", "manager"])
def add_maintenance():
    data = request.json
    db = get_db()
    cursor = db.cursor()
    cursor.execute("""
        INSERT INTO maintenance (vehicle_id, issue, service_date, cost, status)
        VALUES (%s, %s, %s, %s, 'Open')
    """, (data["vehicleId"], data["issue"], data["date"], data["cost"]))
    # PDF Rule: Set vehicle to 'In Shop'
    cursor.execute("UPDATE vehicles SET status='In Shop' WHERE id=%s", (data["vehicleId"],))
    db.commit()
    db.close()
    return jsonify({"message": "Service Entry Saved"})

# ================= EXPENSES (Trip & Expense Screen) =================
@app.route("/expenses", methods=["GET"])
def get_expenses():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM expenses")
    data = cursor.fetchall()
    db.close()
    return jsonify(data)

@app.route("/expenses", methods=["POST"])
def add_expense():
    data = request.json
    db = get_db()
    cursor = db.cursor()
    cursor.execute("""
        INSERT INTO expenses (vehicle_id, expense_type, amount, distance, expense_date)
        VALUES (%s, %s, %s, %s, %s)
    """, (data["vehicleId"], data[" type"], data["amount"], data["distance"], data["date"]))
    db.commit()
    db.close()
    return jsonify({"message": "Expense Saved"})

# ================= DASHBOARD & ANALYTICS (Analytics Screen) =================
# ================= DASHBOARD STATS API =================
@app.route('/api/dashboard-stats', methods=['GET'])
def dashboard_stats():
    db = get_db()
    cur = db.cursor(dictionary=True)
    
    # 1. Active Fleet (Vehicles currently 'On Trip')
    cur.execute("SELECT COUNT(*) as total FROM vehicles WHERE status='On Trip'")
    active_fleet = cur.fetchone()['total']
    
    # 2. Maintenance Alerts (Service logs with 'Open' status)
    cur.execute("SELECT COUNT(*) as total FROM maintenance WHERE status='Open'")
    maint_alerts = cur.fetchone()['total']
    
    # 3. Pending Cargo (Trips with 'In Transit' status)
    cur.execute("SELECT COUNT(*) as total FROM trips WHERE status='In Transit'")
    pending_trips = cur.fetchone()['total']

    # 4. Total Drivers
    cur.execute("SELECT COUNT(*) as total FROM drivers")
    total_drivers = cur.fetchone()['total']

    cur.close()
    db.close()
    
    return jsonify({
        "activeFleet": active_fleet,
        "maintenanceAlerts": maint_alerts,
        "pendingCargo": pending_trips,
        "totalDrivers": total_drivers
    })

# ================= PERFORMANCE & ANALYTICS API =================
@app.route("/api/performance-stats", methods=["GET"])
def get_performance():
    db = get_db()
    cur = db.cursor(dictionary=True)
    
    # 1. Real Fleet Utilization (Available vs Total)
    cur.execute("SELECT COUNT(*) as total, SUM(CASE WHEN status='On Trip' THEN 1 ELSE 0 END) as active FROM vehicles")
    fleet = cur.fetchone()
    utilization = (fleet['active'] / fleet['total'] * 100) if fleet['total'] > 0 else 0
    
    # 2. On-Time Delivery (Example logic using status)
    cur.execute("SELECT COUNT(*) as total, SUM(CASE WHEN status='Completed' THEN 1 ELSE 0 END) as done FROM trips")
    trips = cur.fetchone()
    on_time = (trips['done'] / trips['total'] * 100) if trips['total'] > 0 else 94 # Default 94% if no data
    
    db.close()
    return jsonify({
        "fleetUtilization": round(utilization, 1),
        "onTimeDelivery": round(on_time, 1),
        "avgFuelEfficiency": 8.1, # Placeholder for complex logic
        "topRating": 4.9
    })

@app.route("/api/analytics-summary")
def get_analytics_summary():
    db = get_db()
    cur = db.cursor(dictionary=True)

    # Revenue
    cur.execute("SELECT IFNULL(SUM(revenue),0) as monthlyRevenue FROM trips")
    revenue = cur.fetchone()["monthlyRevenue"]

    # Expenses
    cur.execute("SELECT IFNULL(SUM(amount),0) as totalExpenses FROM expenses")
    expenses = cur.fetchone()["totalExpenses"]

    net_profit = revenue - expenses

    db.close()

    return jsonify({
        "monthlyRevenue": float(revenue),
        "totalExpenses": float(expenses),
        "netProfit": float(net_profit),
        "fuelEfficiency": 8.3
    })

if __name__ == "__main__":
    app.run(debug=True)