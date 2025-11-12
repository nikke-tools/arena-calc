import json

import pandas as pd

# Weapon type to attack interval mapping
weapon_frames = {
    1: 42,  # Shotgun
    2: 60,  # RocketLauncher
    3: 60,  # SniperRifle
    4: 6,   # AssaultRifle
    5: 4,   # SMG
    6: 2,   # MG
}

def main():
    # Read JSON data
    with open('data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Process global-nikkes data
    nikkes_data = []
    for nikke in data['global-nikkes']:
        # Get hits per shot (first value from hitOneTarget)
        hits_per_shot = 0

        # Get attack interval based on weapon type
        weapon_type = nikke.get('weapon', 1)
        attack_interval = weapon_frames.get(weapon_type, 42)  # Default to shotgun frames

        nikkes_data.append({
            'id': nikke['id'],
            'name_zh': nikke['name'].get('zh', '') if nikke.get('name') else '',
            'name_en': nikke['name'].get('en', '') if nikke.get('name') else '',
            'base_charge_rate': nikke.get('baseChargeRate', ''),
            'charge_multiplier': nikke.get('chargeMultiplier', ''),
            'pvp_priority': nikke.get('pvpPriority', ''),
            'visible': True,
            'hits_per_character': hits_per_shot,
            'target_locations': '',
            'attack_interval': attack_interval
        })

    # Create DataFrame and export to Excel
    df = pd.DataFrame(nikkes_data)

    # Save to Excel file
    output_file = 'nikkes_data.xlsx'
    df.to_excel(output_file, index=False, engine='openpyxl')

    print(f"Excel file created successfully: {output_file}")
    print(f"Total characters processed: {len(nikkes_data)}")

if __name__ == "__main__":
    main()
