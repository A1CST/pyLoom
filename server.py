# server.py
# This is a Python backend server built with Flask.
# It receives node graph data from the front-end and processes it.
#
# To run this server:
# 1. Ensure you have Python installed.
# 2. Install Flask and Flask-CORS: pip install Flask Flask-CORS
# 3. Run the script from your terminal: python server.py
#
# The server will start on http://127.0.0.1:5000/
# You will also need to open your front-end HTML file in a browser.

import os
import json
import webbrowser
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS to allow the front-end (running locally as a file)
# to communicate with this server.
CORS(app, origins=['*'], supports_credentials=True)

# This is a placeholder for your node library.
# In a future version, this would be dynamically loaded from a database or file system.
# For now, it contains a hardcoded list of available nodes.
NODE_LIBRARY = {
    "basic/const": "A constant value node.",
    "basic/watch": "A node to display a value.",
    "math/sum": "Adds two numbers together.",
    # You will add your custom nodes here as you create them.
}

# This is where we will store the generated Python script from the front-end.
# For now, it's just a placeholder.
GENERATED_SCRIPT_PATH = "generated_script.py"

# --- Backend State Variables ---
# In a real application, this would be a database.
# For this simple demo, we'll use a dictionary to simulate data persistence.
backend_state = {
    "first_run": True,
    "last_run_timestamp": None,
    "current_graph_data": None,
}

@app.route('/api/status', methods=['GET', 'OPTIONS'])
def get_status():
    """
    Endpoint to check the status of the backend, including first run info.
    """
    if request.method == 'OPTIONS':
        response = jsonify({})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        return response
    
    response = jsonify({
        "status": "online",
        "message": "Backend server is running.",
        "first_run": backend_state["first_run"],
        "node_library": NODE_LIBRARY,
    })
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
    response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    return response

@app.route('/run_workflow', methods=['POST', 'OPTIONS'])
def run_workflow():
    """
    Receives the graph data from the front-end, logs it, and
    simulates running a workflow.
    """
    if request.method == 'OPTIONS':
        response = jsonify({})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        return response
    
    backend_state["first_run"] = False
    
    try:
        # The 'request.json' object automatically parses the JSON data
        # sent from the front-end.
        graph_data = request.json
        backend_state["current_graph_data"] = graph_data
        
        # Log the received data to the console for debugging
        print("--- Received New Workflow ---")
        print(json.dumps(graph_data, indent=2))
        print("----------------------------")

        # In the next iteration, we will add the logic to process this graph data
        # and execute the corresponding Python methods.
        
        response = jsonify({
            "status": "success",
            "message": "Workflow data received and logged successfully.",
            "result": "Processing completed. Check the server console for details.",
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        return response

    except Exception as e:
        error_response = jsonify({
            "status": "error",
            "message": "An error occurred during workflow processing.",
            "error_details": str(e),
        })
        error_response.headers.add('Access-Control-Allow-Origin', '*')
        error_response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        error_response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        return error_response, 500

if __name__ == '__main__':
    # When the server starts, check if it's the first run.
    if backend_state["first_run"]:
        print("--- Server Starting for the First Time ---")
        print("To connect the front-end, open your HTML file in a web browser.")
        print("The server is listening on http://127.0.0.1:5000/")
        print("Awaiting workflow data from the front-end...")
        webbrowser.open('node_graph_editor.html')
    
    # Run the Flask app
    app.run(debug=False, port=5000)
