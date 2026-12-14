
export async function extractPdfText(
  file: File
): Promise<string> {

  // Validate PDF file

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please select a PDF file.");
  }

  // Maximum file size: 5 MB

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("PDF size must be under 5 MB.");
  }

  // Import PDF.js

  const pdfjs = await import("pdfjs-dist");

  // Configure PDF worker

  pdfjs.GlobalWorkerOptions.workerSrc =
    "/pdf.worker.min.mjs";

  // Convert PDF into an array buffer

  const buffer = await file.arrayBuffer();

  // Load PDF document

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
  });

  try {

    const pdf = await loadingTask.promise;

    // Validate number of pages

    if (pdf.numPages > 30) {
      throw new Error(
        "Please upload a resume with 30 pages or fewer."
      );
    }

    const pages: string[] = [];

    // Extract text from every page

    for (
      let pageNumber = 1;
      pageNumber <= pdf.numPages;
      pageNumber++
    ) {

      const page = await pdf.getPage(pageNumber);

      const content = await page.getTextContent();

      const text = content.items
        .map((item) => {

          if ("str" in item) {

            return (
              item.str +
              (item.hasEOL ? "\n" : " ")
            );

          }

          return "";

        })
        .join("");

      pages.push(text);

    }

    // Combine all extracted text

    const extractedText = pages
      .join("\n\n")
      .trim();

    // Validate minimum text length

    if (extractedText.length < 50) {
      throw new Error(
        "No readable resume text found. Use a text-based PDF or paste your resume manually."
      );
    }

    // Validate maximum text length

    if (extractedText.length > 30000) {
      throw new Error(
        "Resume text is too long. Please use a shorter resume."
      );
    }

    return extractedText;

  } finally {

    await loadingTask.destroy();

  }
}
