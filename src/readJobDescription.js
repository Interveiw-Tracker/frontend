// Reads the text of a job description file in the browser. The file itself goes nowhere.
// The PDF and Word readers are large, so they are only loaded when such a file is picked.
export const JD_FILE_TYPES = ".pdf,.docx,.txt,.md";

async function readPdf(file) {
  const [pdfjs, { default: workerSrc }] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const loading = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const document = await loading.promise;
    const pages = [];
    for (let number = 1; number <= document.numPages; number++) {
      const { items } = await (await document.getPage(number)).getTextContent();
      pages.push(items.map((item) => (item.str ?? "") + (item.hasEOL ? "\n" : "")).join(""));
    }
    return pages.join("\n");
  } finally {
    await loading.destroy();
  }
}

async function readDocx(file) {
  const { default: mammoth } = await import("mammoth");
  return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
}

const READERS = { pdf: readPdf, docx: readDocx, txt: (file) => file.text(), md: (file) => file.text() };

export async function readJobDescription(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  if (!Object.hasOwn(READERS, extension)) throw new Error("Unsupported file type");
  // The database cannot store the NUL characters that some PDFs carry.
  return (await READERS[extension](file)).replaceAll("\0", "").trim();
}

export const appendText = (existing, added) => [existing, added].filter(Boolean).join("\n\n");
