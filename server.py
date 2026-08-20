import http.server
import os
import sys
import webbrowser
import socket
import mimetypes

# Set project root to the exact directory where this script is located
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(PROJECT_ROOT)

# Ensure proper MIME types are recognized
mimetypes.init()
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('application/javascript', '.mjs')
mimetypes.add_type('text/css', '.css')
mimetypes.add_type('image/svg+xml', '.svg')
mimetypes.add_type('image/png', '.png')
mimetypes.add_type('image/jpeg', '.jpg')
mimetypes.add_type('image/jpeg', '.jpeg')
mimetypes.add_type('application/json', '.json')

# Ensure UTF-8 output encoding on Windows
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

DEFAULT_PORT = 8000

class SafeRoamRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PROJECT_ROOT, **kwargs)

    def end_headers(self):
        # Enable CORS and disable caching for development updates
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'

def find_available_port(start_port=8000, max_attempts=20):
    for port in range(start_port, start_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(('127.0.0.1', port)) != 0:
                return port
    return start_port

def run_server():
    port = find_available_port(DEFAULT_PORT)
    local_ip = get_local_ip()

    # Use multi-threaded HTTP server for high-performance concurrent asset loading
    server_address = ("", port)
    httpd = http.server.ThreadingHTTPServer(server_address, SafeRoamRequestHandler)
    httpd.daemon_threads = True
    
    url = f"http://localhost:{port}"
    network_url = f"http://{local_ip}:{port}"
    
    print("=" * 60)
    print("[*] SafeRoam Localhost Server is Running (Multi-Threaded)!")
    print("=" * 60)
    print(f"[*] Local Access:   {url}/")
    print(f"[*] Home Page:      {url}/index.html")
    print(f"[*] Network Access: {network_url}/")
    print(f"[*] Root Directory: {PROJECT_ROOT}")
    print("=" * 60)
    print("Press Ctrl+C in this terminal to stop the server.\n")

    if len(sys.argv) > 1 and sys.argv[1] == "--open":
        webbrowser.open(f"{url}/index.html")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server gracefully...")
        httpd.shutdown()
        print("Server stopped.")

if __name__ == "__main__":
    run_server()
