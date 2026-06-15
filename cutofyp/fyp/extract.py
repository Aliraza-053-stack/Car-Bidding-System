import PyPDF2
import os

def extract_pdf_to_text(pdf_path, text_path):
    print(f"Extracting {pdf_path}...")
    try:
        with open(pdf_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            text = ''
            for page_num in range(len(reader.pages)):
                page = reader.pages[page_num]
                text += page.extract_text() + '\n\n'
                
        with open(text_path, 'w', encoding='utf-8') as text_file:
            text_file.write(text)
        print(f"Extraction complete for {pdf_path}. Saved to {text_path}")
    except Exception as e:
        print(f"Error extracting {pdf_path}: {e}")

if __name__ == "__main__":
    sdd_path = r"C:\Users\Chaudhry Traders\Desktop\cutofyp\fyp\sdd car bidding (1).pdf"
    srs_path = r"C:\Users\Chaudhry Traders\Desktop\cutofyp\fyp\SRS car bidding(1) (2).pdf"
    
    extract_pdf_to_text(sdd_path, "sdd_parsed.txt")
    extract_pdf_to_text(srs_path, "srs_parsed.txt")
