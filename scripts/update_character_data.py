#!/usr/bin/env python3
import json
import os
import sys
from typing import Any, Dict, List


def load_data(file_path: str) -> Dict[str, Any]:
    """Load data from JSON file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Error: File {file_path} not found!")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON format in {file_path}: {e}")
        sys.exit(1)

def save_data(data: Dict[str, Any], file_path: str) -> None:
    """Save data to JSON file with proper formatting"""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"✅ Data saved to {file_path}")
    except Exception as e:
        print(f"Error saving file: {e}")

def get_user_input(prompt: str, field_type: str = "float") -> Any:
    """Get user input with validation"""
    while True:
        try:
            user_input = input(prompt).strip()

            # Allow user to quit
            if user_input.lower() in ['q', 'quit', 'exit']:
                return None

            if field_type == "float":
                return float(user_input)
            elif field_type == "int":
                return int(user_input)
            else:
                return user_input
        except ValueError:
            print(f"❌ Invalid input. Please enter a valid {field_type} value.")
        except KeyboardInterrupt:
            print("\n👋 Exiting...")
            return None

def convert_existing_integers(data: Dict[str, Any]) -> None:
    """Convert existing integer chargeMultiplier values to float"""
    nikkes = data.get('nikkes', [])
    converted_count = 0

    for character in nikkes:
        if 'chargeMultiplier' in character:
            if isinstance(character['chargeMultiplier'], int):
                character['chargeMultiplier'] = float(character['chargeMultiplier'])
                converted_count += 1

    if converted_count > 0:
        print(f"🔄 Converted {converted_count} existing integer chargeMultiplier values to float")

def update_character_fields(data: Dict[str, Any]) -> bool:
    """Update missing character fields"""
    required_fields = {
        'baseChargeRate': ('Base Charge Rate (per bullet)', 'float'),
        'chargeMultiplier': ('Charge Multiplier (per shot)', 'float'),
        'pvpPriority': ('PVP Priority (1-10)', 'int')
    }

    nikkes = data.get('nikkes', [])
    total_characters = len(nikkes)
    updated_count = 0

    print(f"📊 Found {total_characters} characters to process\n")

    for i, character in enumerate(nikkes):
        character_name = character.get('name', {}).get('en', f"Character {character.get('id', 'Unknown')}")
        missing_fields = []

        # Check which fields are missing
        for field_name in required_fields.keys():
            if field_name not in character:
                missing_fields.append(field_name)

        if not missing_fields:
            print(f"✅ {character_name} - All fields present ({i+1}/{total_characters})")
            continue

        print(f"\n🔧 Processing: {character_name} ({i+1}/{total_characters})")
        print(f"Missing fields: {', '.join(missing_fields)}")

        # Ask user for missing field values
        for field_name in missing_fields:
            field_desc, field_type = required_fields[field_name]
            prompt = f"Enter {field_desc} for {character_name} (or 'q' to quit): "

            value = get_user_input(prompt, field_type)
            if value is None:  # User wants to quit
                print(f"\n💾 Saving progress... Updated {updated_count} characters so far.")
                return False

            character[field_name] = value
            print(f"✅ Set {field_name} = {value}")

        updated_count += 1
        print(f"✅ {character_name} updated successfully!")

    print(f"\n🎉 All done! Updated {updated_count} characters.")
    return True

def main():
    """Main function"""
    file_path = "src/data/data.json"

    print("🚀 Character Data Updater")
    print("=" * 50)
    print("This tool will help you add missing fields to character data.")
    print("You can quit anytime by typing 'q', 'quit', or 'exit'.")
    print("Progress will be saved automatically.\n")

    # Check if file exists
    if not os.path.exists(file_path):
        print(f"❌ File {file_path} not found!")
        print("Please make sure you're running this script from the project root directory.")
        sys.exit(1)

    # Load data
    print(f"📖 Loading data from {file_path}...")
    data = load_data(file_path)

    try:
        # Convert existing integer values to float
        convert_existing_integers(data)

        # Update character fields
        completed = update_character_fields(data)

        # Save data
        save_data(data, file_path)

        if completed:
            print("\n🎊 All characters have been processed successfully!")
        else:
            print("\n👋 Session ended early. You can run this script again to continue.")

    except KeyboardInterrupt:
        print("\n\n💾 Saving current progress...")
        save_data(data, file_path)
        print("👋 Goodbye!")
        sys.exit(0)

if __name__ == "__main__":
    main()
