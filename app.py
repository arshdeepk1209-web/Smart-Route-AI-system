from flask import Flask, request, jsonify, send_from_directory
from graph import dijkstra, dfs

app = Flask(__name__)

# Serve index.html
@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')

# Serve other static files (JS, CSS, images)
@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('../frontend', path)

@app.route('/route', methods=['POST'])
def route():
    data = request.get_json()
    start = data.get('start')
    end = data.get('end')
    algo = data.get('algo', 'dijkstra')

    if algo == "dfs":
        path, dist = dfs(start, end)
    else:
        path, dist = dijkstra(start, end)

    return jsonify({
        "path": path,
        "distance": dist,
        "algorithm": algo
    })

if __name__ == '__main__':
    app.run(debug=True)
