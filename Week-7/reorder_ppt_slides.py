"""
Reorders PowerPoint slides: moves the 2nd slide to the 1st position.
Run: python reorder_ppt_slides.py "RSA and QA Automation work flow.pptx"
"""
import zipfile
import xml.etree.ElementTree as ET
import shutil
import os
import sys

def reorder_pptx(input_path):
    # Namespace for presentation XML
    ns = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
          'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
    
    # Create temp directory
    temp_dir = input_path + "_temp"
    os.makedirs(temp_dir, exist_ok=True)
    
    try:
        # Unzip the pptx
        with zipfile.ZipFile(input_path, 'r') as zip_ref:
            zip_ref.extractall(temp_dir)
        
        # Parse presentation.xml
        pres_path = os.path.join(temp_dir, 'ppt', 'presentation.xml')
        tree = ET.parse(pres_path)
        root = tree.getroot()
        
        # Register namespaces to preserve them
        ET.register_namespace('', 'http://schemas.openxmlformats.org/presentationml/2006/main')
        ET.register_namespace('r', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
        
        # Find sldIdLst (slide ID list)
        for elem in root.iter('{http://schemas.openxmlformats.org/presentationml/2006/main}sldIdLst'):
            sld_ids = list(elem)
            if len(sld_ids) >= 2:
                # Swap first and second slide
                elem.remove(sld_ids[1])
                elem.insert(0, sld_ids[1])
                break
        
        # Write back
        tree.write(pres_path, default_namespace='http://schemas.openxmlformats.org/presentationml/2006/main',
                   xml_declaration=True, method='xml', encoding='UTF-8', standalone=True)
        
        # Create output (overwrite original with reordered version)
        backup_path = input_path.replace('.pptx', '_backup.pptx')
        shutil.copy(input_path, backup_path)
        
        # Rezip
        with zipfile.ZipFile(input_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root_dir, dirs, files in os.walk(temp_dir):
                for f in files:
                    file_path = os.path.join(root_dir, f)
                    arcname = os.path.relpath(file_path, temp_dir)
                    zipf.write(file_path, arcname)
        
        print(f"Done! Second slide is now first. Backup saved as: {backup_path}")
        
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        ppt_file = "RSA and QA Automation work flow.pptx"
        print(f"No file specified. Using: {ppt_file}")
    else:
        ppt_file = sys.argv[1]
    
    if not os.path.exists(ppt_file):
        print(f"Error: File not found: {ppt_file}")
        sys.exit(1)
    
    reorder_pptx(ppt_file)
