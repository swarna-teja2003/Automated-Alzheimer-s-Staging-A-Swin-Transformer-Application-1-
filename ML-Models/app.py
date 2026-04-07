# --- 1. IMPORTS ---
import streamlit as st
import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
import timm
import pandas as pd

# --- 2. PAGE CONFIGURATION ---
st.set_page_config(
    page_title="Alzheimer's MRI Classifier",
    page_icon="🧠",
    layout="centered"
)

# --- 3. MODEL CLASS DEFINITION ---
# This must be defined before it can be used to load the model
class SwinTransformerAlzheimer(nn.Module):
    """Swin Transformer for Alzheimer's Classification"""
    def __init__(self, num_classes=4, model_name='swin_tiny_patch4_window7_224', pretrained=True):
        super(SwinTransformerAlzheimer, self).__init__()
        self.backbone = timm.create_model(model_name, pretrained=pretrained, num_classes=0)
        num_features = self.backbone.num_features
        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool1d(1),
            nn.Flatten(),
            nn.Dropout(0.3),
            nn.Linear(num_features, 512),
            nn.ReLU(inplace=True),
            nn.Dropout(0.2),
            nn.Linear(512, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.1),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)
        output = self.classifier(features.unsqueeze(-1))
        return output

# --- 4. CONSTANTS AND HELPER FUNCTIONS ---
MODEL_PATH = 'best_alzheimer_swin_model.pth'
CLASS_NAMES = {
    0: 'Non-Demented',
    1: 'Very Mild Demented',
    2: 'Mild Demented',
    3: 'Moderate Demented'
}
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

@st.cache_resource # Cache the model to avoid reloading on every interaction
def load_model(model_path):
    """Loads the pre-trained Swin Transformer model."""
    try:
        model = SwinTransformerAlzheimer(num_classes=len(CLASS_NAMES), pretrained=False)
        model.load_state_dict(torch.load(model_path, map_location=DEVICE))
        model.to(DEVICE)
        model.eval()
        return model
    except FileNotFoundError:
        st.error(f"Error: Model file not found at '{model_path}'.")
        st.error("Please ensure the 'best_alzheimer_swin_model.pth' file is in the same directory as this script.")
        return None
    except Exception as e:
        st.error(f"An error occurred while loading the model: {e}")
        return None

def transform_image(image: Image.Image):
    """Applies the validation transformation to an image."""
    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    return val_transform(image).unsqueeze(0)

def predict(model, image_tensor):
    """Makes a prediction on a single image tensor."""
    with torch.no_grad():
        image_tensor = image_tensor.to(DEVICE)
        outputs = model(image_tensor)
        probabilities = torch.softmax(outputs, dim=1)[0]
        confidence, predicted_idx = torch.max(probabilities, 0)
    return predicted_idx.item(), confidence.item(), probabilities.cpu().numpy()


# --- 5. STREAMLIT APP LAYOUT ---

# --- Sidebar ---
st.sidebar.subheader("How to Use")
st.sidebar.markdown(
    """
    1. **Upload an MRI scan** using the file uploader.
    2. The app will analyze the image and display the predicted dementia stage.
    3. A confidence score and a chart showing probabilities for each class will be provided.
    """
)
st.sidebar.write("---")
st.sidebar.warning("This app is for educational purposes only and is not a substitute for professional medical advice.")


# --- Main Page ---
st.title("🧠 Alzheimer's Disease MRI Classifier")
st.markdown("Upload an MRI scan to predict the stage of dementia.")

# Load the model once at the start
model = load_model(MODEL_PATH)

# File uploader
uploaded_file = st.file_uploader("Choose an MRI image...", type=["jpg", "jpeg", "png"])

if uploaded_file is not None:
    if model:
        # Display the uploaded image
        image = Image.open(uploaded_file).convert("RGB")
        st.image(image, caption='Uploaded MRI Scan', use_column_width=True)
        st.write("")

        # Perform prediction on button click
        if st.button('Classify Image', type="primary"):
            with st.spinner('Analyzing the image...'):
                try:
                    # Preprocess the image and get prediction
                    image_tensor = transform_image(image)
                    predicted_idx, confidence, probabilities = predict(model, image_tensor)
                    predicted_class = CLASS_NAMES[predicted_idx]
                    confidence_score = confidence * 100

                    # Display the result
                    st.success(f"**Prediction: {predicted_class}**")
                    st.info(f"**Confidence: {confidence_score:.2f}%**")

                    # Display probabilities in a bar chart
                    st.write("### Prediction Probabilities")
                    prob_df = pd.DataFrame({
                        'Class': list(CLASS_NAMES.values()),
                        'Probability (%)': [p * 100 for p in probabilities]
                    })
                    st.bar_chart(prob_df.set_index('Class'), use_container_width=True)

                except Exception as e:
                    st.error(f"An error occurred during prediction: {e}")
else:
    st.info("Please upload an image file to get a prediction.")