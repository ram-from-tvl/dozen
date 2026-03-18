import os
import time
from pydo import Client
from dotenv import load_dotenv, set_key

# Load existing environment variables
load_dotenv()

DO_TOKEN = os.getenv("DO_API_TOKEN")

if not DO_TOKEN:
    print("❌ ERROR: DO_API_TOKEN is missing from your .env file!")
    exit(1)

client = Client(token=DO_TOKEN)

print("🚀 Starting provisioning of a real 'Test Droplet' on DigitalOcean...")

# Specify the tiny Droplet configuration
droplet_req = {
    "name": "dozen-demo-target",
    "region": "nyc3",
    "size": "s-1vcpu-1gb",
    "image": "ubuntu-24-04-x64",
    "tags": ["dozen-demo"]
}

try:
    print("⏳ Calling DO API to create droplet...")
    resp = client.droplets.create(body=droplet_req)
    droplet = resp.get("droplet", resp)
    droplet_id = str(droplet["id"])
    print(f"✅ Droplet created! ID: {droplet_id}")

    # Wait for the droplet to be active so restarting it actually works during the demo
    print(f"⏳ Waiting for Droplet {droplet_id} to become 'active' (~60 seconds)...")
    while True:
        status_resp = client.droplets.get(droplet_id=droplet_id)
        current_status = status_resp.get("droplet", status_resp).get("status")
        if current_status == "active":
            print("🟢 Droplet is now ACTIVE and ready for the demo!")
            break
        time.sleep(10)

    # Save the real ID to the .env file so demo_chaos_test.py can use it
    env_file = ".env"
    set_key(env_file, "DEMO_DROPLET_ID", droplet_id)
    print(f"\n🎉 SUCCESS! Added DEMO_DROPLET_ID={droplet_id} to your .env file.")
    print("➡️  During the demo, when you run 'python3 demo_chaos_test.py',")
    print("   DOzen will TRULY RESTART this exact Droplet. You can toggle to your")
    print("   DigitalOcean web console and watch it happen live!")
    print("\n⚠️  Remember to delete this Droplet after your demo to avoid charges:")
    print("   python3 -c \"from pydo import Client; Client(token='YOUR_TOKEN').droplets.destroy(droplet_id='YOUR_ID')\"")

except Exception as e:
    print(f"❌ Failed to create Droplet: {e}")
