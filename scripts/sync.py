import json


def sync_global_to_china():
    """Sync specified fields from global-nikkes to china-nikkes"""
    # Fields to copy from global to china
    fields_to_sync = [
        "rarity",
        "class", 
        "weapon",
        "manufacturer",
        "burst",
        "element"
    ]
    
    # Read data.json
    with open('data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Create mapping of global nikkes by ID
    global_nikkes_map = {}
    for global_nikke in data['global-nikkes']:
        global_nikkes_map[global_nikke['id']] = global_nikke
    
    # Sync fields from global to china
    synced_count = 0
    synced_nikkes = []
    
    for china_nikke in data['china-nikkes']:
        china_id = china_nikke['id']
        
        # Find corresponding global nikke
        if china_id in global_nikkes_map:
            global_nikke = global_nikkes_map[china_id]
            
            # Copy specified fields from global to china
            fields_copied = []
            for field in fields_to_sync:
                if field in global_nikke:
                    china_nikke[field] = global_nikke[field]
                    fields_copied.append(field)
            
            if fields_copied:
                synced_count += 1
                synced_nikkes.append(f"{china_id} ({', '.join(fields_copied)})")
        else:
            print(f"Warning: China nikke {china_id} not found in global nikkes")
    
    # Write back to file
    with open('data.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"Synced {synced_count} china nikkes with global data:")
    for nikke_info in synced_nikkes:
        print(f"  - {nikke_info}")
    print("Sync completed!")


if __name__ == "__main__":
    sync_global_to_china()
