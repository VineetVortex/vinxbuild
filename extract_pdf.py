import fitz
import sys

def extract_text(pdf_path, output_path):
    print(f"Extracting text from {pdf_path} to {output_path}...")
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text()
    
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(text)
    print("Done extracting.")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python extract_pdf.py <input.pdf> <output.txt>")
        sys.exit(1)
    extract_text(sys.argv[1], sys.argv[2])
