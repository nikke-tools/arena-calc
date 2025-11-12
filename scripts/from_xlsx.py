import json

import pandas as pd


def read_excel_data(excel_file, sheet_name):
    """Read data from specified Excel worksheet and return as a mapping by ID"""
    print(f"Reading Excel file: {excel_file}, sheet: {sheet_name}")
    df = pd.read_excel(excel_file, sheet_name=sheet_name, engine='openpyxl')

    excel_data_map = {}
    for _, row in df.iterrows():
        # Format ID as 3-digit string with zero padding, but skip if already ends with 'T'
        raw_id = str(row['id'])
        if raw_id.endswith('T'):
            formatted_id = raw_id
        else:
            formatted_id = str(int(row['id'])).zfill(3)
        excel_data_map[formatted_id] = {
            'name_zh': row['name_zh'],
            'name_en': row['name_en'],
            'base_charge_rate': row['base_charge_rate'],
            'charge_multiplier': row['charge_multiplier'],
            'pvp_priority': row['pvp_priority'],
            'visible': row['visible'],
            'hits_per_character': row['hits_per_character'],
            'hit_characters_count': row['hit_characters_count'],
            'attack_interval': row['attack_interval']
        }

    return excel_data_map


def get_existing_ids(nikkes_list):
    """Get set of existing IDs from nikkes list"""
    return {nikke['id'] for nikke in nikkes_list}


def update_existing_nikkes(nikkes_list, excel_data_map):
    """Update existing nikkes data with Excel data"""
    updated_count = 0
    for nikke in nikkes_list:
        nikke_id = nikke['id']

        if nikke_id in excel_data_map:
            excel_row = excel_data_map[nikke_id]

            # Update/add name fields
            if 'name' not in nikke:
                nikke['name'] = {}

            if excel_row['name_zh']:
                nikke['name']['zh'] = excel_row['name_zh']
            if excel_row['name_en']:
                nikke['name']['en'] = excel_row['name_en']

            # Update/add base charge rate
            if pd.notna(excel_row['base_charge_rate']) and excel_row['base_charge_rate'] != '':
                nikke['baseChargeRate'] = excel_row['base_charge_rate']

            # Update/add charge multiplier
            if pd.notna(excel_row['charge_multiplier']) and excel_row['charge_multiplier'] != '':
                nikke['chargeMultiplier'] = excel_row['charge_multiplier']

            # Update/add PVP priority
            if pd.notna(excel_row['pvp_priority']) and excel_row['pvp_priority'] != '':
                nikke['pvpPriority'] = int(excel_row['pvp_priority'])

            # Add visible field (new field)
            nikke['visible'] = excel_row['visible']

            # Update hits per shot (update first value of hitOneTarget array)
            if pd.notna(excel_row['hits_per_character']) and excel_row['hits_per_character'] != '':
                hits_value = int(excel_row['hits_per_character'])
                nikke['hitsPerCharacter'] = hits_value

            # Update/add hit characters count
            if pd.notna(excel_row['hit_characters_count']) and excel_row['hit_characters_count'] != '':
                nikke['hitCharactersCount'] = excel_row['hit_characters_count']

            # Update/add attack interval
            if pd.notna(excel_row['attack_interval']) and excel_row['attack_interval'] != '':
                nikke['attackInterval'] = excel_row['attack_interval']

            updated_count += 1

    return updated_count


def insert_new_nikkes_global(nikkes_list, excel_data_map, existing_ids):
    """Insert new nikkes from Excel to global nikkes list"""
    inserted_nikkes = []

    for nikke_id, excel_row in excel_data_map.items():
        if nikke_id not in existing_ids:
            # Create new nikke record with full data
            new_nikke = {
                'id': nikke_id,
                'name': {},
                'visible': excel_row['visible']
            }

            # Add name fields
            if excel_row['name_zh']:
                new_nikke['name']['zh'] = excel_row['name_zh']
            if excel_row['name_en']:
                new_nikke['name']['en'] = excel_row['name_en']

            # Add other fields if available
            if pd.notna(excel_row['base_charge_rate']) and excel_row['base_charge_rate'] != '':
                new_nikke['baseChargeRate'] = excel_row['base_charge_rate']

            if pd.notna(excel_row['charge_multiplier']) and excel_row['charge_multiplier'] != '':
                new_nikke['chargeMultiplier'] = excel_row['charge_multiplier']

            if pd.notna(excel_row['pvp_priority']) and excel_row['pvp_priority'] != '':
                new_nikke['pvpPriority'] = int(excel_row['pvp_priority'])

            if pd.notna(excel_row['hits_per_character']) and excel_row['hits_per_character'] != '':
                new_nikke['hitsPerCharacter'] = int(excel_row['hits_per_character'])

            if pd.notna(excel_row['hit_characters_count']) and excel_row['hit_characters_count'] != '':
                new_nikke['hitCharactersCount'] = excel_row['hit_characters_count']

            if pd.notna(excel_row['attack_interval']) and excel_row['attack_interval'] != '':
                new_nikke['attackInterval'] = excel_row['attack_interval']

            nikkes_list.append(new_nikke)
            inserted_nikkes.append(nikke_id)

    return inserted_nikkes


def insert_new_nikkes_china(nikkes_list, excel_data_map, existing_ids):
    """Insert new nikkes from Excel to china nikkes list (only if pvp_priority != -1)"""
    inserted_nikkes = []

    for nikke_id, excel_row in excel_data_map.items():
        if nikke_id not in existing_ids:
            # Only insert if pvp_priority is not -1
            pvp_priority = excel_row['pvp_priority']
            if pd.notna(pvp_priority) and int(pvp_priority) != -1:
                # Create full record for china nikkes (same as global)
                new_nikke = {
                    'id': nikke_id,
                    'name': {},
                    'visible': excel_row['visible']
                }

                # Add name fields
                if excel_row['name_zh']:
                    new_nikke['name']['zh'] = excel_row['name_zh']
                if excel_row['name_en']:
                    new_nikke['name']['en'] = excel_row['name_en']

                # Add other fields if available
                if pd.notna(excel_row['base_charge_rate']) and excel_row['base_charge_rate'] != '':
                    new_nikke['baseChargeRate'] = excel_row['base_charge_rate']

                if pd.notna(excel_row['charge_multiplier']) and excel_row['charge_multiplier'] != '':
                    new_nikke['chargeMultiplier'] = excel_row['charge_multiplier']

                if pd.notna(excel_row['pvp_priority']) and excel_row['pvp_priority'] != '':
                    new_nikke['pvpPriority'] = int(excel_row['pvp_priority'])

                if pd.notna(excel_row['hits_per_character']) and excel_row['hits_per_character'] != '':
                    new_nikke['hitsPerCharacter'] = int(excel_row['hits_per_character'])

                if pd.notna(excel_row['hit_characters_count']) and excel_row['hit_characters_count'] != '':
                    new_nikke['hitCharactersCount'] = excel_row['hit_characters_count']

                if pd.notna(excel_row['attack_interval']) and excel_row['attack_interval'] != '':
                    new_nikke['attackInterval'] = excel_row['attack_interval']

                nikkes_list.append(new_nikke)
                inserted_nikkes.append(nikke_id)

    return inserted_nikkes


def main():
    # File paths (hardcoded)
    excel_file = 'nikkes_data.xlsx'
    json_file = 'data.json'

    # Read existing JSON data
    print(f"Reading JSON file: {json_file}")
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Read Excel data from different worksheets
    global_excel_data = read_excel_data(excel_file, 'nikkes_data_global')
    china_excel_data = read_excel_data(excel_file, 'nikkes_data_zh')

    # Get existing IDs
    global_existing_ids = get_existing_ids(data['global-nikkes'])
    china_existing_ids = get_existing_ids(data['china-nikkes'])

    # Update existing nikkes
    global_updated_count = update_existing_nikkes(data['global-nikkes'], global_excel_data)
    print(f"Updated {global_updated_count} existing global characters")

    china_updated_count = update_existing_nikkes(data['china-nikkes'], china_excel_data)
    print(f"Updated {china_updated_count} existing china characters")

    # Insert new nikkes from Excel
    global_inserted = insert_new_nikkes_global(data['global-nikkes'], global_excel_data, global_existing_ids)
    print(f"Inserted {len(global_inserted)} new global characters: {global_inserted}")

    china_inserted = insert_new_nikkes_china(data['china-nikkes'], china_excel_data, china_existing_ids)
    print(f"Inserted {len(china_inserted)} new china characters (pvp_priority != -1): {china_inserted}")

    # Write updated JSON back to file
    print(f"Writing updated data back to: {json_file}")
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    total_updated = global_updated_count + china_updated_count
    total_inserted = len(global_inserted) + len(china_inserted)
    print(f"Successfully updated {total_updated} characters and inserted {total_inserted} new characters")
    print("Update completed!")

if __name__ == "__main__":
    main()


