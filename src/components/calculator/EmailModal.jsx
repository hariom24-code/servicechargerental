import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { jsPDF } from "jspdf";

// Re-import the exportPDF logic to generate base64 instead of saving
async function generatePDFBase64(results) {
  const { property, community, unit, transferDate, quarters, totalRefund, annualRent, rentalStartDate, rentalEndDate, securityDeposit, rentalPeriodDays, rentalDailyRate, rentalRemainingDays, applyVat } = results;
  const doc = new jsPDF();
  const AED = "AED";

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = "https://media.base44.com/images/public/6a38e9e1eff27672626bad3c/506f28c8f_LOGO.jpeg";
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const imgData = canvas.toDataURL("image/jpeg");
    const logoH = 20;
    const logoW = (img.width / img.height) * logoH;
    doc.addImage(imgData, "JPEG", 196 - logoW, 8, logoW, logoH);
  } catch (e) {}

  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(20);
  doc.text("Service Fee Calculation", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  const parts = [];
  if (property) parts.push(`Property: ${property}`);
  if (community) parts.push(`Community: ${community}`);
  if (unit) parts.push(`Unit: ${unit}`);
  if (transferDate) {
    const dateStr = new Date(transferDate).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" });
    parts.push(`Transfer Date: ${dateStr}`);
  }
  let py = 29;
  parts.forEach((line) => { doc.text(line, 14, py); py += 6; });
  const dividerY = parts.length > 0 ? py + 1 : 33;

  doc.setDrawColor(200);
  doc.line(14, dividerY, 196, dividerY);

  let y = dividerY + 7;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(80);
  const cols = [14, 60, 90, 115, 140, 163, 185];
  doc.text("Quarter", cols[0], y);
  doc.text("Total Days", cols[1], y, { align: "center" });
  doc.text("Used", cols[2], y, { align: "center" });
  doc.text("Remaining", cols[3], y, { align: "center" });
  doc.text(`${AED}/Day`, cols[4], y, { align: "right" });
  doc.text("Fee Paid", cols[5], y, { align: "right" });
  doc.text("Refund", cols[6], y, { align: "right" });
  doc.setDrawColor(180);
  doc.line(14, y + 2.5, 196, y + 2.5);
  y += 8;

  const labels = ["Q1  Jan-Mar", "Q2  Apr-Jun", "Q3  Jul-Sep", "Q4  Oct-Dec"];
  doc.setFont("helvetica", "normal");
  doc.setTextColor(40);
  quarters.forEach((q, i) => {
    doc.setFontSize(8.5);
    doc.text(labels[i], cols[0], y);
    doc.text(String(q.totalDays), cols[1], y, { align: "center" });
    doc.text(String(q.usedDays), cols[2], y, { align: "center" });
    doc.text(String(q.remainingDays), cols[3], y, { align: "center" });
    doc.text(`${AED} ${q.daily.toFixed(2)}`, cols[4], y, { align: "right" });
    doc.text(`${AED} ${q.fee.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, cols[5], y, { align: "right" });
    doc.setFont("helvetica", "bold");
    if (q.refund > 0) doc.setTextColor(5, 150, 105); else doc.setTextColor(100, 100, 100);
    doc.text(`${AED} ${q.refund.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, cols[6], y, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(40);
    doc.setDrawColor(230);
    doc.line(14, y + 2.5, 196, y + 2.5);
    y += 9;
  });

  y += 3;
  doc.setFillColor(236, 253, 245);
  doc.roundedRect(14, y - 4, 182, 12, 2, 2, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(4, 120, 87);
  doc.text("Provisional Service Fee on Pro-rata from buyer to seller", 20, y + 3.5);
  doc.text(`${AED} ${totalRefund.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });

  if (annualRent > 0 && rentalStartDate && rentalEndDate) {
    y += 18;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20);
    doc.text("Rental Refund Calculation", 14, y);
    y += 5;
    doc.setDrawColor(200);
    doc.line(14, y, 196, y);
    y += 7;
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    const fmtD = (d) => new Date(d).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" });
    const rentalRows = [
      ["Rental Period", `${fmtD(rentalStartDate)} – ${fmtD(rentalEndDate)}`],
      ["Annual Rent", `${AED} ${annualRent.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ...(securityDeposit > 0 ? [["Security Deposit", `${AED} ${securityDeposit.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]] : []),
      ["Rental Period Days", `${rentalPeriodDays} days`],
      ["Daily Rate", `${AED} ${rentalDailyRate.toFixed(2)}`],
      ["Remaining Days (transfer to rental end)", `${rentalRemainingDays} days`],
    ];
    rentalRows.forEach(([label, val]) => {
      doc.setTextColor(100);
      doc.text(label, 14, y);
      doc.setTextColor(40);
      doc.text(val, 196, y, { align: "right" });
      doc.setDrawColor(230);
      doc.line(14, y + 2.5, 196, y + 2.5);
      y += 8;
    });
    const rentalOnlyRefund = rentalRemainingDays * rentalDailyRate;
    const baseTotal = rentalOnlyRefund + securityDeposit;
    const vatAmt = applyVat ? rentalOnlyRefund * 0.05 : 0;
    y += 4;
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(14, y - 4, 182, 12, 2, 2, "F");
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(4, 120, 87);
    doc.text("Rental Refund on Pro-rata from seller to buyer", 20, y + 3.5);
    doc.text(`${AED} ${baseTotal.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });
    y += 14;
    if (applyVat) {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100);
      doc.text("5% VAT (Commercial)", 14, y);
      doc.setTextColor(180, 100, 0);
      doc.text(`${AED} ${vatAmt.toFixed(2)}`, 192, y, { align: "right" });
      doc.setDrawColor(230);
      doc.line(14, y + 2.5, 196, y + 2.5);
      y += 10;
      doc.setFillColor(255, 251, 235);
      doc.roundedRect(14, y - 4, 182, 12, 2, 2, "F");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(180, 100, 0);
      doc.text("Rental Refund Grand Total (incl. VAT)", 20, y + 3.5);
      doc.text(`${AED} ${(baseTotal + vatAmt).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });
    }
  }

  const fY = 255;
  doc.setDrawColor(200);
  doc.line(14, fY, 196, fY);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30);
  doc.text("Noor Al Dunia", 14, fY + 7);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text("www.noorconveyancing.com  |  moona@noorconveyancing.com  |  +971 50 2333780", 14, fY + 14);
  doc.setTextColor(150);
  doc.setFontSize(7.5);
  doc.text(`Generated on ${new Date().toLocaleDateString("en-AE")}`, 196, fY + 14, { align: "right" });

  // Flatten PDF into raster image so watermark/content can't be edited
  const pdfBlob = doc.output("blob");
  const pdfUrl = URL.createObjectURL(pdfBlob);

  await new Promise((resolve) => {
    if (window.pdfjsLib) { resolve(); return; }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = resolve;
    document.head.appendChild(script);
  });
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const scale = 3;
  const pdfDoc2 = await window.pdfjsLib.getDocument(pdfUrl).promise;
  const flatDoc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = flatDoc.internal.pageSize.getWidth();
  const pageH = flatDoc.internal.pageSize.getHeight();

  for (let i = 1; i <= pdfDoc2.numPages; i++) {
    const page = await pdfDoc2.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    const imgData2 = canvas.toDataURL("image/jpeg", 0.95);
    if (i > 1) flatDoc.addPage();
    flatDoc.addImage(imgData2, "JPEG", 0, 0, pageW, pageH);
  }

  URL.revokeObjectURL(pdfUrl);
  const base64 = flatDoc.output("datauristring").split(",")[1];
  return base64;
}

function buildDefaultBody(clientName) {
  const name = clientName ? clientName : "[Name]";
  return `Dear ${name},\n\nPlease find attached the provisional service fee and rental refund calculation prepared on a pro-rata basis for your records and record.\n\nShould you require any clarification, please do not hesitate to contact me.`;
}

export default function EmailModal({ results, open, onClose }) {
  const [email, setEmail] = useState("");
  const [clientName, setClientName] = useState("");
  const [body, setBody] = useState(buildDefaultBody(""));
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleNameChange(name) {
    setClientName(name);
    setBody(buildDefaultBody(name));
  }

  async function handleSend() {
    if (!email) return;
    setStatus("sending");
    try {
      const pdfBase64 = await generatePDFBase64(results);
      const response = await base44.functions.invoke("sendEmail", {
        to: email,
        subject: `Service Fee & Rental Refund Calculation – ${results.property || "Property"}`,
        body,
        pdfBase64,
        pdfFilename: "Service Charges • Rent • Pro-Rata Refunds.pdf",
      });
      if (response.data?.error) throw new Error(response.data.error);
      setStatus("sent");
    } catch (e) {
      console.error("Email send error:", e);
      setErrorMsg(e?.message || e?.response?.data?.detail || JSON.stringify(e) || "Unknown error");
      setStatus("error");
    }
  }

  function handleClose() {
    setStatus("idle");
    setEmail("");
    setClientName("");
    setBody(buildDefaultBody(""));
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading">
            <Mail className="w-4 h-4" /> Send Calculation via Email
          </DialogTitle>
        </DialogHeader>

        {status === "sent" ? (
          <div className="py-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
              <Mail className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="font-semibold text-foreground">Email sent!</p>
            <p className="text-sm text-muted-foreground mt-1">Delivered to <strong>{email}</strong> with PDF attached.</p>
          </div>
        ) : (
          <>
            <div className="py-2 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Client Name</Label>
                  <Input
                    placeholder="e.g. Ahmed Al Mansouri"
                    value={clientName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    disabled={status === "sending"}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Client Email Address</Label>
                  <Input
                    type="email"
                    placeholder="client@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "sending"}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Email Body</Label>
                <Textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={6}
                  disabled={status === "sending"}
                  className="text-sm resize-none"
                />
              </div>
              <p className="text-xs text-muted-foreground">The PDF calculation will be attached automatically.</p>
              {status === "error" && (
                <p className="text-sm text-destructive">Failed to send: {errorMsg}</p>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose} disabled={status === "sending"}>Cancel</Button>
              <Button onClick={handleSend} disabled={!email || status === "sending"} className="gap-2">
                {status === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {status === "sending" ? "Sending…" : "Send with PDF"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}