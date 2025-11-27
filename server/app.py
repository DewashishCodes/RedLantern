from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import os

app = Flask(__name__)

# 1. ALLOW ALL ORIGINS (Fixes CORS)
CORS(app, resources={r"/*": {"origins": "*"}})

# 2. ALLOW PRIVATE NETWORK ACCESS (Fixes 403 Error in Chrome)
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response

local_model_path = "./local_model"
print(f"⏳ Loading Model from: {local_model_path}...")

if not os.path.exists(local_model_path):
    print("❌ Error: 'local_model' folder not found!")
    exit(1)

try:
    tokenizer = AutoTokenizer.from_pretrained(local_model_path, local_files_only=True)
    model = AutoModelForSeq2SeqLM.from_pretrained(local_model_path, local_files_only=True)
    print("✅ Model Loaded! Server is ready on http://127.0.0.1:5000")
except Exception as e:
    print(f"❌ Critical Error: {e}")
    exit(1)

@app.route('/translate', methods=['POST'])
def translate():
    try:
        data = request.json
        text = data.get('text', '')
        if not text: return jsonify({'error': 'No text provided'}), 400

        # Tokenize
        batch = tokenizer(text, return_tensors="pt", padding=True, truncation=True)
        # Generate
        gen = model.generate(**batch)
        translated_text = tokenizer.batch_decode(gen, skip_special_tokens=True)[0]

        print(f"🔹 En: {text[:15]}... -> Zh: {translated_text[:15]}...")
        return jsonify({'translated': translated_text})

    except Exception as e:
        print(f"❌ Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)