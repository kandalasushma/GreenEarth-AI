import os
import shutil

SOURCE = r"C:\Users\SUSHMA\Downloads\Custom Bangladeshi E-Waste Image Dataset for Objec\Custom Bangladeshi E-Waste Image Dataset for Objec\E-Waste Dataset (2)"

DEST = r"C:\Users\SUSHMA\OneDrive\Desktop\GreenEarth-AI\ai\dataset"

# Class numbers from data.yaml
CLASS_MAP = {
    0: "e_waste",
    1: "glass",
    5: "metal",
    8: "organic",
    10: "paper",
    11: "plastic"
}

for folder in CLASS_MAP.values():
    os.makedirs(os.path.join(DEST, folder), exist_ok=True)

total = 0

for split in ["train", "valid", "test"]:

    images_path = os.path.join(SOURCE, split, "images")
    labels_path = os.path.join(SOURCE, split, "labels")

    print("\nChecking:", split)

    if not os.path.exists(images_path):
        print("Images folder not found")
        continue

    if not os.path.exists(labels_path):
        print("Labels folder not found")
        continue

    # Create dictionary of all images
    image_files = {}

    for filename in os.listdir(images_path):
        name, extension = os.path.splitext(filename)
        image_files[name] = os.path.join(images_path, filename)

    print("Images found:", len(image_files))

    for label_filename in os.listdir(labels_path):

        if not label_filename.endswith(".txt"):
            continue

        label_name = os.path.splitext(label_filename)[0]

        if label_name not in image_files:
            continue

        image_file = image_files[label_name]

        label_path = os.path.join(labels_path, label_filename)

        with open(label_path, "r") as file:
            lines = file.readlines()

        classes = set()

        for line in lines:

            parts = line.strip().split()

            if len(parts) > 0:

                try:
                    class_id = int(parts[0])
                    classes.add(class_id)

                except ValueError:
                    pass

        for class_id in classes:

            if class_id not in CLASS_MAP:
                continue

            category = CLASS_MAP[class_id]

            destination = os.path.join(
                DEST,
                category,
                os.path.basename(image_file)
            )

            if not os.path.exists(destination):

                shutil.copy2(
                    image_file,
                    destination
                )

                total += 1

print("\n================================")
print("DATASET SORTING COMPLETED")
print("Images copied:", total)
print("================================")