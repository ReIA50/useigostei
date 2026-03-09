import os
import shutil
import subprocess
import time

root_dir = r"C:\Users\rebra\OneDrive\Documentos\2026\04_Projetos\Usei Gostei\00_Sistema"
frontend_dir = os.path.join(root_dir, "frontend")

def move_dashboard():
    src = os.path.join(frontend_dir, "src", "app", "(dashboard)", "page.tsx")
    dst_dir = os.path.join(frontend_dir, "src", "app", "(dashboard)", "dashboard")
    dst = os.path.join(dst_dir, "page.tsx")
    
    print(f"Targeting: {src}")
    
    if not os.path.exists(dst_dir):
        print(f"Creating directory: {dst_dir}")
        os.makedirs(dst_dir, exist_ok=True)
    
    if os.path.exists(src):
        print(f"Moving {src} to {dst}")
        try:
            # Try copy then delete if move fails
            shutil.copy2(src, dst)
            os.remove(src)
            print("Successfully moved dashboard page (via copy/delete).")
        except Exception as e:
            print(f"Error moving file: {e}")
    else:
        print(f"Source file {src} not found (might already be moved).")

def init_git():
    os.chdir(root_dir)
    try:
        # Check if .git exists
        if os.path.exists(".git"):
            print("Found existing .git folder.")
        
        print("Running git init...")
        subprocess.run(["git", "init"], check=True)
        print("Running git add .")
        subprocess.run(["git", "add", "."], check=True)
        print("Running git commit...")
        subprocess.run(["git", "commit", "-m", "Initial commit - UseiGostei system"], check=False)
        print("Running git remote add...")
        subprocess.run(["git", "remote", "add", "origin", "https://github.com/renatabragamkt-a11y/useigostei.git"], check=False)
        print("Git initialized and committed.")
    except Exception as e:
        print(f"Error during Git init: {e}")

if __name__ == "__main__":
    # Give some time for processes to die
    time.sleep(2)
    move_dashboard()
    init_git()
