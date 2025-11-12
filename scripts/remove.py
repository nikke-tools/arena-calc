import json


def remove_fields_from_global_nikkes():
    """Remove specified fields from all global-nikkes"""
    # Fields to remove
    fields_to_remove = [
        "burstGeneration",
        "specials",
        "skills",
        "hitOneTarget",
        "hitTwoTargets",
        "searchTerms"
    ]

    # Read JSON data
    with open('data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Remove fields from each global nikke
    removed_count = 0
    for nikke in data['global-nikkes']:
        for field in fields_to_remove:
            if field in nikke:
                del nikke[field]
                removed_count += 1

    # Write back to file
    with open('data.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Removed {removed_count} fields from global-nikkes")
    print("Removal completed!")


if __name__ == "__main__":
    remove_fields_from_global_nikkes()
