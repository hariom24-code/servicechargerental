import React, { useState } from "react";
import { Building2, ArrowRight, Mail, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import DirhamSymbol from "./DirhamSymbol";
import EmailModal from "./EmailModal";
import { jsPDF } from "jspdf";

const QUARTER_LABELS = ["Q1 · Jan–Mar", "Q2 · Apr–Jun", "Q3 · Jul–Sep", "Q4 · Oct–Dec"];

function formatNum(value) {
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function Money({ value, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      <DirhamSymbol />
      {formatNum(value)}
    </span>
  );
}

function QuarterRow({ label, data }) {
  const hasRefund = data.refund > 0;
  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-muted/40 transition-colors">
      <td className="py-3 px-3 text-left font-medium text-foreground text-sm">{label}</td>
      <td className="py-3 px-3 text-center text-sm text-muted-foreground">{data.totalDays}</td>
      <td className="py-3 px-3 text-center text-sm text-muted-foreground">{data.usedDays}</td>
      <td className="py-3 px-3 text-center text-sm text-muted-foreground">{data.remainingDays}</td>
      <td className="py-3 px-3 text-right text-sm text-muted-foreground"><Money value={data.daily} /></td>
      <td className="py-3 px-3 text-right text-sm text-muted-foreground"><Money value={data.fee} /></td>
      <td className={`py-3 px-3 text-right text-sm font-semibold ${hasRefund ? "text-emerald-600" : "text-muted-foreground"}`}>
        <Money value={data.refund} />
      </td>
    </tr>
  );
}

function MobileQuarterCard({ label, data }) {
  const hasRefund = data.refund > 0;
  return (
    <div className="bg-muted/30 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-heading font-semibold text-sm text-foreground">{label}</span>
        <span className={`text-sm font-bold ${hasRefund ? "text-emerald-600" : "text-muted-foreground"}`}>
          <Money value={data.refund} />
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
        <div className="space-y-0.5">
          <div className="font-medium text-foreground/70">Total Days</div>
          <div>{data.totalDays}</div>
        </div>
        <div className="space-y-0.5">
          <div className="font-medium text-foreground/70">Used</div>
          <div>{data.usedDays}</div>
        </div>
        <div className="space-y-0.5">
          <div className="font-medium text-foreground/70">Remaining</div>
          <div>{data.remainingDays}</div>
        </div>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground pt-1 border-t border-border/60">
        <span>Rate: <Money value={data.daily} />/day</span>
        <span>Fee Paid: <Money value={data.fee} /></span>
      </div>
    </div>
  );
}

async function exportPDF(results) {
  const { property, community, unit, transferDate, quarters, totalRefund, annualRent, rentalRefund, rentalStartDate, rentalEndDate, securityDeposit, rentalPeriodDays, rentalDailyRate, rentalRemainingDays, applyVat } = results;
  const doc = new jsPDF();
  const AED = "AED";

  // Load and embed logo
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
    // Place logo top-right, height ~20mm
    const logoH = 20;
    const logoW = (img.width / img.height) * logoH;
    doc.addImage(imgData, "JPEG", 196 - logoW, 8, logoW, logoH);

    // Store watermark data for rendering after all content
    doc._wmData = { imgData, w: img.width, h: img.height };
  } catch (e) {
    // logo failed to load, continue without it
  }

  // Title
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(20);
  doc.text("Service Fee Calculation", 14, 20);

  // Property details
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
  parts.forEach((line) => {
    doc.text(line, 14, py);
    py += 6;
  });
  const dividerY = parts.length > 0 ? py + 1 : 33;

  // Divider
  doc.setDrawColor(200);
  doc.line(14, dividerY, 196, dividerY);

  // Table header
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

  // Rows
  const labels = ["Q1  Jan-Mar", "Q2  Apr-Jun", "Q3  Jul-Sep", "Q4  Oct-Dec"];
  doc.setFont("helvetica", "normal");
  doc.setTextColor(40);
  quarters.forEach((q, i) => {
    doc.setFontSize(8.5);
    doc.text(labels[i], cols[0], y);
    doc.text(String(q.totalDays), cols[1], y, { align: "center" });
    doc.text(String(q.usedDays), cols[2], y, { align: "center" });
    doc.text(String(q.remainingDays), cols[3], y, { align: "center" });
    doc.text(`${AED} ${q.daily.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, cols[4], y, { align: "right" });
    doc.text(`${AED} ${q.fee.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, cols[5], y, { align: "right" });
    doc.setFont("helvetica", "bold");
    if (q.refund > 0) doc.setTextColor(5, 150, 105); else doc.setTextColor(100, 100, 100);
    doc.text(`${AED} ${q.refund.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, cols[6], y, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(40);
    doc.setDrawColor(230);
    doc.line(14, y + 2.5, 196, y + 2.5);
    y += 9;
  });

  // Total service fee box
  y += 3;
  doc.setFillColor(236, 253, 245);
  doc.roundedRect(14, y - 4, 182, 12, 2, 2, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(4, 120, 87);
  doc.text("Provisional Service Fee on Pro-rata from buyer to seller", 20, y + 3.5);
  doc.text(`${AED} ${totalRefund.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });

  // Rental Refund Section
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
      ["Annual Rent", `${AED} ${annualRent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ...(securityDeposit > 0 ? [["Security Deposit", `${AED} ${securityDeposit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]] : []),
      ["Rental Period Days", `${rentalPeriodDays} days`],
      ["Daily Rate", `${AED} ${rentalDailyRate.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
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
    doc.text(`${AED} ${baseTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });
    y += 14;
    if (applyVat) {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100);
      doc.text("5% VAT (Commercial)", 14, y);
      doc.setTextColor(180, 100, 0);
      doc.text(`${AED} ${vatAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y, { align: "right" });
      doc.setDrawColor(230);
      doc.line(14, y + 2.5, 196, y + 2.5);
      y += 10;
      doc.setFillColor(255, 251, 235);
      doc.roundedRect(14, y - 4, 182, 12, 2, 2, "F");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(180, 100, 0);
      doc.text("Rental Refund Grand Total (incl. VAT)", 20, y + 3.5);
      doc.text(`${AED} ${(baseTotal + vatAmt).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 192, y + 3.5, { align: "right" });
      y += 14;
    }
  }

  // Footer always at fixed position near bottom
  const fY = 255;

  // Footer divider
  doc.setDrawColor(200);
  doc.line(14, fY, 196, fY);

  // Footer content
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

  // Draw watermark on top of all content as a final pass
  if (doc._wmData) {
    const { imgData, w, h } = doc._wmData;
    const wmH = 60;
    const wmW = (w / h) * wmH;
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: 0.25 }));
    doc.addImage(imgData, "JPEG", (pageW - wmW) / 2, (pageH - wmH) / 2, wmW, wmH);
    doc.restoreGraphicsState();
  }

  // Flatten the PDF into a single raster image so no element can be removed by a PDF editor
  const pdfBlob = doc.output("blob");
  const pdfUrl = URL.createObjectURL(pdfBlob);

  // Render via an offscreen iframe + canvas using PDF.js from CDN
  await new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = resolve;
    // If already loaded, resolve immediately
    if (window.pdfjsLib) { resolve(); return; }
    document.head.appendChild(script);
  });

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const scale = 3; // high resolution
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
  flatDoc.save(`Service Charges • Rent • Pro-Rata Refunds.pdf`);
}

export default function ResultsBreakdown({ results }) {
  const [emailOpen, setEmailOpen] = useState(false);
  const { property, community, unit, quarters, totalRefund, annualRent, rentalRefund, rentalStartDate, rentalEndDate, securityDeposit, rentalPeriodDays, rentalDailyRate, rentalRemainingDays, applyVat } = results;

  return (
    <div className="mt-6 sm:mt-8">
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Property Summary Header */}
      <div className="bg-primary/5 border-b border-border px-5 sm:px-8 py-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
            <Building2 className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-heading font-bold text-foreground text-lg leading-tight">
              {property || "Unnamed Property"}
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-muted-foreground">
              {community && <span>{community}</span>}
              {community && unit && <ArrowRight className="w-3 h-3" />}
              {unit && <span>Unit {unit}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block px-5 sm:px-8 py-5">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-border">
              <th className="py-2.5 px-3 text-left text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Quarter</th>
              <th className="py-2.5 px-3 text-center text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Total Days</th>
              <th className="py-2.5 px-3 text-center text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Used</th>
              <th className="py-2.5 px-3 text-center text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Remaining</th>
              <th className="py-2.5 px-3 text-right text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">
                <span className="inline-flex items-center gap-0.5"><DirhamSymbol />/Day</span>
              </th>
              <th className="py-2.5 px-3 text-right text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Fee Paid</th>
              <th className="py-2.5 px-3 text-right text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider">Refund</th>
            </tr>
          </thead>
          <tbody>
            {quarters.map((q, i) => (
              <QuarterRow key={i} label={QUARTER_LABELS[i]} data={q} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="sm:hidden px-5 py-5 space-y-3">
        {quarters.map((q, i) => (
          <MobileQuarterCard key={i} label={QUARTER_LABELS[i]} data={q} />
        ))}
      </div>

      {/* Total Refund */}
      <div className="border-t border-border bg-emerald-50 dark:bg-emerald-950/20 px-5 sm:px-8 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-heading font-semibold text-foreground text-sm uppercase tracking-wider">
            Provisional Service Fee on Pro-rata from buyer to seller
          </span>
          <span className="font-display font-bold text-xl sm:text-2xl text-emerald-600">
            <Money value={totalRefund} />
          </span>
        </div>
      </div>
    </div>

      <EmailModal results={results} open={emailOpen} onClose={() => setEmailOpen(false)} />

      {annualRent > 0 && rentalStartDate && rentalEndDate && (() => {
        const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-AE", { day: "2-digit", month: "long", year: "numeric" }) : "—";
        return (
          <div className="mt-6 bg-card rounded-2xl border border-border shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-primary/5 border-b border-border px-5 sm:px-8 py-4">
              <h3 className="font-heading font-bold text-foreground text-base">Rental Refund Calculation</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Pro-rata from transfer date to end of rental period</p>
            </div>
            <div className="px-5 sm:px-8 py-5 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rental Period</span>
                <span className="font-medium">{fmtDate(rentalStartDate)} – {fmtDate(rentalEndDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Annual Rent</span>
                <span className="font-medium"><Money value={annualRent} /></span>
              </div>
              {securityDeposit > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Security Deposit</span>
                  <span className="font-medium"><Money value={securityDeposit} /></span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rental Period Days</span>
                <span className="font-medium">{rentalPeriodDays} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Daily Rate</span>
                <span className="font-medium"><Money value={rentalDailyRate} /></span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Remaining Days (from transfer to rental end)</span>
                <span className="font-medium">{rentalRemainingDays} days</span>
              </div>
            </div>
            {(() => {
              const rentalOnlyRefund = rentalRemainingDays * rentalDailyRate;
              const vatAmt = applyVat ? rentalOnlyRefund * 0.05 : 0;
              const baseTotal = rentalOnlyRefund + (securityDeposit || 0);
              return (
                <>
                  <div className="border-t border-border bg-emerald-50 dark:bg-emerald-950/20 px-5 sm:px-8 py-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="font-heading font-semibold text-foreground text-sm uppercase tracking-wider">
                        Rental Refund on Pro-rata from seller to buyer
                      </span>
                      <span className="font-display font-bold text-xl sm:text-2xl text-emerald-600">
                        <Money value={baseTotal} />
                      </span>
                    </div>
                  </div>
                  {applyVat && (
                    <>
                      <div className="border-t border-border px-5 sm:px-8 py-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="text-sm text-muted-foreground">5% VAT (Commercial)</span>
                          <span className="font-semibold text-amber-600"><Money value={vatAmt} /></span>
                        </div>
                      </div>
                      <div className="border-t-2 border-amber-300 bg-amber-50 dark:bg-amber-950/20 px-5 sm:px-8 py-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <span className="font-heading font-semibold text-foreground text-sm uppercase tracking-wider">
                            Rental Refund Grand Total (incl. VAT)
                          </span>
                          <span className="font-display font-bold text-xl sm:text-2xl text-amber-600">
                            <Money value={baseTotal + vatAmt} />
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </>
              );
            })()}
          </div>
        );
      })()}

      {/* Bottom Actions */}
      <div className="mt-6 flex justify-end gap-3">
        <Button size="lg" variant="outline" className="gap-2" onClick={() => exportPDF(results).catch(console.error)}>
          <FileDown className="w-5 h-5" /> Download PDF
        </Button>
        <Button size="lg" className="gap-2" onClick={() => setEmailOpen(true)}>
          <Mail className="w-5 h-5" /> Send via Email
        </Button>
      </div>
    </div>
  );
}