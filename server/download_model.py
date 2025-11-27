import os
from huggingface_hub import snapshot_download

# 1. Define the model and where to save it locally
REPO_ID = "Helsinki-NLP/opus-mt-en-zh"
LOCAL_DIR = "./local_model"

print(f" Starting download of {REPO_ID}...")
print(f" Saving to: {os.path.abspath(LOCAL_DIR)}")
print("This might take a while. If it fails, run this script again to resume.")

try:
    # 2. Download with resume capability
    snapshot_download(
        repo_id=REPO_ID,
        local_dir=LOCAL_DIR,
        local_dir_use_symlinks=False, # Important for Windows
        resume_download=True,         # Resume if internet cuts out
        max_workers=8                 # Use multiple connections to speed it up
    )
    print("\n✅ DOWNLOAD COMPLETE!")
    print("You can now run app.py")

except Exception as e:
    print(f"\n❌ Download Failed: {e}")

if __name__ == '__main__':
    pass