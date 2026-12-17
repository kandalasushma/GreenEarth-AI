import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
import json

DATASET = "dataset"
IMG_SIZE = (160, 160)
BATCH = 16

# ==============================
# LOAD DATASET
# ==============================

train = tf.keras.utils.image_dataset_from_directory(
    DATASET,
    validation_split=0.2,
    subset="training",
    seed=123,
    image_size=IMG_SIZE,
    batch_size=BATCH
)

val = tf.keras.utils.image_dataset_from_directory(
    DATASET,
    validation_split=0.2,
    subset="validation",
    seed=123,
    image_size=IMG_SIZE,
    batch_size=BATCH
)

classes = train.class_names

print("Classes:", classes)

# Save class names
with open("class_names.json", "w") as f:
    json.dump(classes, f)

# ==============================
# MOBILENETV2
# ==============================

base_model = tf.keras.applications.MobileNetV2(
    input_shape=(160, 160, 3),
    include_top=False,
    weights="imagenet"
)

base_model.trainable = False

# ==============================
# PREPROCESS DATA
# ==============================

def preprocess_dataset(image, label):
    image = preprocess_input(
        tf.cast(image, tf.float32)
    )
    return image, label


train = train.map(
    preprocess_dataset,
    num_parallel_calls=tf.data.AUTOTUNE
)

val = val.map(
    preprocess_dataset,
    num_parallel_calls=tf.data.AUTOTUNE
)

# ==============================
# CREATE MODEL
# ==============================

model = models.Sequential([
    layers.Input(shape=(160, 160, 3)),

    base_model,

    layers.GlobalAveragePooling2D(),

    layers.Dense(
        128,
        activation="relu"
    ),

    layers.Dropout(0.3),

    layers.Dense(
        len(classes),
        activation="softmax"
    )
])

# ==============================
# COMPILE MODEL
# ==============================

model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

# ==============================
# MODEL SUMMARY
# ==============================

model.summary()

# ==============================
# TRAIN MODEL
# ==============================

model.fit(
    train,
    validation_data=val,
    epochs=10
)

# ==============================
# SAVE MODEL
# ==============================

model.save("waste_model.keras")

print("MODEL TRAINING COMPLETED!")