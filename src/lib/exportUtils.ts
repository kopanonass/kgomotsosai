import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import PptxGenJS from "pptxgenjs";

const generatePDFDoc = (text: string) => {
  const doc = new jsPDF();
  const margin = 15;
  let cursorY = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - (margin * 2);

  // Helper to clean markdown artifacts
  const cleanLine = (line: string) => {
    // Remove hashtags, bold markers, italic markers, and list markers
    return line
      .replace(/^#+\s+/, "") // Remove # Headings
      .replace(/^\s*[-*+]\s+/, "") // Remove list bullets
      .replace(/^\d+\.\s+/, "") // Remove numbered lists
      .replace(/\*\*\*/g, "") // Remove bold italics
      .replace(/\*\*/g, "") // Remove bold
      .replace(/\*/g, "") // Remove italics
      .replace(/__/g, "") // Remove alternate bold
      .replace(/_/g, "") // Remove alternate italics
      .replace(/`/g, "") // Remove code markers
      .trim();
  };

  const lines = text.split("\n");

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      cursorY += 5;
      return;
    }

    // Check for page overflow
    if (cursorY > 270) {
      doc.addPage();
      cursorY = 20;
    }

    if (line.match(/^#+\s+/)) {
      // Main Heading or Subheading
      const level = (line.match(/^#+/)?.[0].length) || 1;
      const content = cleanLine(line);
      
      if (level === 1) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(20);
        const splitTitle = doc.splitTextToSize(content, maxWidth);
        splitTitle.forEach((titleLine: string, index: number) => {
          const lineY = cursorY + (index * 8);
          doc.text(titleLine, margin, lineY);
          const lineWidth = doc.getTextWidth(titleLine);
          doc.line(margin, lineY + 1, margin + lineWidth, lineY + 1);
        });
        cursorY += (splitTitle.length * 8) + 4;
      } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(16);
        const splitSub = doc.splitTextToSize(content, maxWidth);
        splitSub.forEach((subLine: string, index: number) => {
          const lineY = cursorY + (index * 7);
          doc.text(subLine, margin, lineY);
          const lineWidth = doc.getTextWidth(subLine);
          doc.line(margin, lineY + 1, margin + lineWidth, lineY + 1);
        });
        cursorY += (splitSub.length * 7) + 3;
      }
    } else {
      // Regular Text or Lists
      let content = cleanLine(line);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(14);

      // Handle list bullets by indentation
      const isListItem = line.trim().startsWith("- ") || line.trim().startsWith("* ") || /^\d+\./.test(line.trim());
      
      if (isListItem) {
        // Add a manual bullet symbol in PDF
        const bullet = "• ";
        const splitText = doc.splitTextToSize(content, maxWidth - 8);
        doc.text(bullet, margin + 5, cursorY);
        doc.text(splitText, margin + 10, cursorY);
        cursorY += (splitText.length * 6) + 2;
      } else {
        const splitText = doc.splitTextToSize(content, maxWidth);
        doc.text(splitText, margin, cursorY);
        cursorY += (splitText.length * 6) + 2;
      }
    }
  });

  // Add watermark to all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(35);
    doc.setTextColor(240, 240, 240); // Extremely light grey
    
    // Save current state for transformation
    // Note: angle is in degrees
    doc.text("Powered by Self-Made Go", pageWidth / 2, doc.internal.pageSize.getHeight() / 2, {
      align: "center",
      angle: 45
    });
  }

  return doc;
};

export const exportToPDF = (text: string, filename: string = "summary.pdf") => {
  const doc = generatePDFDoc(text);
  doc.save(filename);
};

export const exportToExcel = (text: string, filename: string = "summary.xlsx") => {
  const rows = text.split("\n").map(line => [line]);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Summary");
  XLSX.writeFile(wb, filename);
};

export const exportToWord = async (text: string, filename: string = "summary.docx") => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: text.split("\n").map(line => 
          new Paragraph({
            children: [new TextRun(line)],
          })
        ),
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename);
};

export const exportToPPT = (text: string, filename: string = "summary.pptx") => {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();
  
  slide.addText("Generated Summary", { x: 0.5, y: 0.5, w: "90%", fontSize: 24, bold: true, color: "363636" });
  
  // Split text into chunks that fit on the slide
  const lines = text.split("\n");
  let y = 1.2;
  lines.forEach(line => {
    if (line.trim()) {
      slide.addText(line, { x: 0.5, y: y, w: "90%", fontSize: 12, color: "666666" });
      y += 0.4;
    }
  });
  
  pptx.writeFile({ fileName: filename });
};

export const shareToWhatsApp = (text: string) => {
  const url = `https://wa.me/?text=${encodeURIComponent(text.substring(0, 1000))}`;
  window.open(url, "_blank");
};

export const shareAsPDF = async (text: string) => {
  const doc = generatePDFDoc(text);
  const pdfBlob = doc.output("blob");
  
  if (navigator.share) {
    const file = new File([pdfBlob], "summary.pdf", { type: "application/pdf" });
    try {
      await navigator.share({
        files: [file],
        title: "AI Summary",
        text: "Here is the summary generated by NexusAI",
      });
    } catch (error) {
      console.error("Share failed", error);
      // Fallback to download if share fails
      doc.save("summary.pdf");
    }
  } else {
    doc.save("summary.pdf");
  }
};
