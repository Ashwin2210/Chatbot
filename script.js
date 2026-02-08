let excelData = [];
let pdfText = "";
let fileLoaded = false;

const chatBox = document.getElementById("chatBox");
const fileInput = document.getElementById("fileInput");

// BACKGROUND PARTICLES
const particleBox = document.getElementById("particles");
for (let i = 0; i < 40; i++) {
  const p = document.createElement("span");
  p.style.left = Math.random() * 100 + "vw";
  p.style.animationDuration = 6 + Math.random() * 8 + "s";
  particleBox.appendChild(p);
}

// FILE UPLOAD
fileInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const ext = file.name.split(".").pop().toLowerCase();
  addBot("📂 File uploaded: " + file.name);

  if (ext.includes("xls")) readExcel(file);
  else if (ext === "pdf") readPDF(file);
  else addBot("❌ Unsupported file type");
});

// READ EXCEL
function readExcel(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
    excelData = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    fileLoaded = true;
    addBot(`✅ Excel loaded (${excelData.length} records)`);
  };
  reader.readAsArrayBuffer(file);
}

// READ PDF
async function readPDF(file) {
  const reader = new FileReader();
  reader.onload = async () => {
    const pdf = await pdfjsLib.getDocument(new Uint8Array(reader.result)).promise;
    pdfText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      text.items.forEach(t => pdfText += t.str + " ");
    }
    fileLoaded = true;
    addBot("✅ PDF indexed successfully");
  };
  reader.readAsArrayBuffer(file);
}

// SEND MESSAGE
function sendMessage() {
  const input = document.getElementById("userInput");
  const q = input.value.trim();
  if (!q) return;
  addUser(q);
  input.value = "";
  setTimeout(() => addBot(answer(q)), 400);
}

// CHAT LOGIC
function answer(q) {
  q = q.toLowerCase();
  if (!fileLoaded) return "📌 Please upload a document first";

  if (excelData.length) {
    if (q.includes("highest")) {
      const t = excelData.reduce((a,b)=>b.Marks>a.Marks?b:a);
      return `🏆 Topper: ${t.Name} (${t.Marks})`;
    }
    if (q.includes("heading")) {
      return "📊 Columns: " + Object.keys(excelData[0]).join(", ");
    }
    if (q.includes("tell me about")) {
      const name = q.replace("tell me about","").trim();
      const s = excelData.find(r=>r.Name.toLowerCase()===name);
      return s ? `👤 ${s.Name}\n📚 ${s.Subject}\n🎯 ${s.Marks}` : "❌ Student not found";
    }
    return "🤖 Ask something related to the document";
  }
  return "📄 PDF processed";
}

// UI HELPERS
function addUser(t){
  const d=document.createElement("div");
  d.className="user-msg";
  d.innerText=t;
  chatBox.appendChild(d);
  chatBox.scrollTop=chatBox.scrollHeight;
}
function addBot(t){
  const d=document.createElement("div");
  d.className="bot-msg";
  d.innerText=t;
  chatBox.appendChild(d);
  chatBox.scrollTop=chatBox.scrollHeight;
}
