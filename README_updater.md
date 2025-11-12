# Character Data Updater

This Python script helps you add missing character fields to your `data.json` file.

## Usage

1. Make sure you're in the project root directory
2. Run the script:
   ```bash
   python update_character_data.py
   ```

## Features

- **Interactive Input**: Prompts you for missing values for each character
- **Progress Tracking**: Shows which character you're currently processing
- **Safe Exit**: Type 'q', 'quit', or 'exit' to stop anytime
- **Auto-Save**: Progress is saved automatically when you exit
- **Resume Support**: Skip characters that already have all required fields

## Required Fields

The script will ask for these fields if they're missing:

- `baseChargeRate` (float): Base charge rate per bullet
- `chargeMultiplier` (float): Charge multiplier per shot
- `pvpPriority` (integer): PVP priority rating (1-10)

## Example Session

```
🚀 Character Data Updater
==================================================
📊 Found 150 characters to process

✅ Rapi - All fields present (1/150)
✅ Anis - All fields present (2/150)

🔧 Processing: Neon (3/150)
Missing fields: baseChargeRate, pvpPriority

Enter Base Charge Rate (per bullet) for Neon (or 'q' to quit): 2.8
✅ Set baseChargeRate = 2.8
Enter PVP Priority (1-10) for Neon (or 'q' to quit): 7
✅ Set pvpPriority = 7
✅ Neon updated successfully!
```
