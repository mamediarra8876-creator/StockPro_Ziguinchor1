const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const userUploadedDir = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\.user_uploaded';
const files = fs.readdirSync(userUploadedDir);
console.log('User uploaded files:', files);

// Let's find any docx file
const docxFile = files.find(f => f.endsWith('.docx'));
if (docxFile) {
  const fullPath = path.join(userUploadedDir, docxFile);
  console.log('Found docx:', fullPath);
  
  // A docx is a zip file. Let's inspect its document.xml
  // We can use powershell Expand-Archive to extract word/document.xml to a temp dir
  const tempExtract = path.join(__dirname, 'temp_docx_extract');
  if (fs.existsSync(tempExtract)) fs.rmSync(tempExtract, { recursive: true, force: true });
  fs.mkdirSync(tempExtract);
  
  // Copy to .zip so Expand-Archive accepts it
  const zipCopy = path.join(__dirname, 'temp_copy.zip');
  fs.copyFileSync(fullPath, zipCopy);

  execSync(`powershell -command "Expand-Archive -Path '${zipCopy}' -DestinationPath '${tempExtract}' -Force"`);
  console.log('Extracted docx archive!');
  
  const docXmlPath = path.join(tempExtract, 'word', 'document.xml');
  if (fs.existsSync(docXmlPath)) {
    const xml = fs.readFileSync(docXmlPath, 'utf8');
    // Extract text from <w:t> tags
    const paragraphs = [];
    const pRegex = /<w:p[\s>](.*?)<\/w:p>/gs;
    let match;
    while ((match = pRegex.exec(xml)) !== null) {
      const pXml = match[1];
      const tRegex = /<w:t[\s>](.*?)<\/w:t>/gs;
      let text = '';
      let tMatch;
      while ((tMatch = tRegex.exec(pXml)) !== null) {
        text += tMatch[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      }
      if (text.trim()) {
        paragraphs.push(text.trim());
      }
    }
    console.log(`Total paragraphs found: ${paragraphs.length}`);
    fs.writeFileSync(path.join(__dirname, 'original_doc_paragraphs.json'), JSON.stringify(paragraphs, null, 2));
    console.log('First 40 paragraphs:');
    console.log(paragraphs.slice(0, 40).join('\n---\n'));
  }
}
