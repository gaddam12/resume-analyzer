let resumeText = "";

// Drag & Drop
const dropArea = document.getElementById("dropArea");
const input = document.getElementById("resumeInput");

dropArea.addEventListener("click", () => input.click());

dropArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropArea.style.background = "#eef";
});

dropArea.addEventListener("dragleave", () => {
    dropArea.style.background = "";
});

dropArea.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
});

input.addEventListener("change", (e) => {
    handleFile(e.target.files[0]);
});

async function handleFile(file) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = async function() {
        const pdf = await pdfjsLib.getDocument(new Uint8Array(this.result)).promise;
        resumeText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            resumeText += content.items.map(item => item.str).join(" ");
        }

        dropArea.innerHTML = "✅ Resume Uploaded Successfully";
    };

    reader.readAsArrayBuffer(file);
}

// Analysis
function analyzeResume() {
    const jobDesc = document.getElementById("jobDesc").value.toLowerCase();
    const resume = resumeText.toLowerCase();

    if (!jobDesc || !resume) {
        document.getElementById("scoreText").innerText = "⚠ Upload resume & add job description";
        return;
    }

    const skills = ["html","css","javascript","react","node","python","sql","git"];

    let matched = [];
    let missing = [];

    skills.forEach(skill => {
        if (jobDesc.includes(skill)) {
            if (resume.includes(skill)) matched.push(skill);
            else missing.push(skill);
        }
    });

    let score = (matched.length / skills.length) * 100;

    updateUI(score, matched, missing);
}

function updateUI(score, matched, missing) {
    document.getElementById("progressBar").style.width = score + "%";
    document.getElementById("scoreText").innerText = `Match Score: ${score.toFixed(1)}%`;

    const matchedList = document.getElementById("matchedList");
    const missingList = document.getElementById("missingList");

    matchedList.innerHTML = "";
    missingList.innerHTML = "";

    matched.forEach(skill => {
        matchedList.innerHTML += `<li>✔ ${skill}</li>`;
    });

    missing.forEach(skill => {
        missingList.innerHTML += `<li>✖ ${skill}</li>`;
    });
}