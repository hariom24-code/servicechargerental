import React, { useState } from "react";
import PropertyForm from "@/components/calculator/PropertyForm";
import ResultsBreakdown from "@/components/calculator/ResultsBreakdown";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Share2, ExternalLink, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

function parseFormattedNumber(value) {
  if (value === "" || value === null || value === undefined) return 0;
  const numericValue = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(numericValue) ? numericValue : 0;
}


export default function Home() {
  const [results, setResults] = useState(null);
  const [embedOpen, setEmbedOpen] = useState(false);
  const appUrl = window.location.origin;

  function calculateQuarter(year, startMonth, endMonth, fee, transferDate) {
    const start = new Date(year, startMonth, 1);
    const end = new Date(year, endMonth + 1, 0);
    const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    let usedDays = 0;
    let remainingDays = 0;

    if (transferDate <= start) {
      usedDays = 0;
      remainingDays = totalDays;
    } else if (transferDate > end) {
      usedDays = totalDays;
      remainingDays = 0;
    } else {
      usedDays = Math.floor((transferDate - start) / (1000 * 60 * 60 * 24));
      remainingDays = totalDays - usedDays;
    }

    const daily = fee / totalDays;
    const refund = remainingDays * daily;

    return { totalDays, usedDays, remainingDays, daily, fee, refund };
  }

  function handleCalculate(formData) {
    const transferDate = new Date(formData.transferDate);
    const year = transferDate.getFullYear();

    const quarters = [
      calculateQuarter(year, 0, 2, parseFormattedNumber(formData.q1), transferDate),
      calculateQuarter(year, 3, 5, parseFormattedNumber(formData.q2), transferDate),
      calculateQuarter(year, 6, 8, parseFormattedNumber(formData.q3), transferDate),
      calculateQuarter(year, 9, 11, parseFormattedNumber(formData.q4), transferDate),
    ];


    const totalRefund = quarters.reduce((sum, q) => sum + q.refund, 0);

    // Rental refund: annual rent / rental period days * remaining days from transfer date
    const annualRent = parseFormattedNumber(formData.annualRent);
    let rentalRefund = 0;
    let rentalPeriodDays = 0;
    let rentalDailyRate = 0;
    let rentalRemainingDays = 0;
    if (annualRent > 0 && formData.rentalStartDate && formData.rentalEndDate) {
      const rentalStart = new Date(formData.rentalStartDate);
      const rentalEnd = new Date(formData.rentalEndDate);
      rentalPeriodDays = Math.floor((rentalEnd - rentalStart) / (1000 * 60 * 60 * 24)) + 1;
      rentalDailyRate = annualRent / rentalPeriodDays;
      // remaining days = days from transfer date to end of rental period (inclusive)
      const transferDayIndex = Math.floor((transferDate - rentalStart) / (1000 * 60 * 60 * 24));
      rentalRemainingDays = rentalPeriodDays - transferDayIndex;
      if (rentalRemainingDays < 0) rentalRemainingDays = 0;
      const rentalOnlyRefund = rentalRemainingDays * rentalDailyRate;
      const vatAmount = formData.applyVat ? rentalOnlyRefund * 0.05 : 0;
      rentalRefund = rentalOnlyRefund + vatAmount + parseFormattedNumber(formData.securityDeposit);
    }

    setResults({
      property: formData.property,
      community: formData.community,
      unit: formData.unit,
      transferDate: formData.transferDate,
      annualRent,
      rentalStartDate: formData.rentalStartDate,
      rentalEndDate: formData.rentalEndDate,
      securityDeposit: parseFormattedNumber(formData.securityDeposit),
      isCommercial: formData.isCommercial,
      applyVat: formData.applyVat,
      quarters,
      totalRefund,
      rentalRefund,
      rentalPeriodDays,
      rentalDailyRate,
      rentalRemainingDays
    });
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:py-12">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="flex justify-center mb-4">
            <img
              src="https://media.base44.com/images/public/6a38e9e1eff27672626bad3c/506f28c8f_LOGO.jpeg"
              alt="Noor Al Dunia Logo"
              className="h-24 w-auto object-contain mix-blend-multiply" />
            
          </div>

          

          
        </div>

        {/* Calculator Form */}
        <PropertyForm onCalculate={handleCalculate} />

        {/* Results */}
        {results && <ResultsBreakdown results={results} />}
      </div>

      {/* Embed Dialog */}
      <Dialog open={embedOpen} onOpenChange={setEmbedOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Embed Calculator on Your Website</DialogTitle>
            <DialogDescription>
              Add this calculator to www.noorconveyancing.com using one of these methods:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Option 1: Direct Link</h4>
              <p className="text-xs text-muted-foreground">Add a link button on your website</p>
              <code className="block bg-muted p-3 rounded-md text-xs break-all">{appUrl}</code>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Option 2: iframe Embed</h4>
              <p className="text-xs text-muted-foreground">Embed the calculator directly in a page</p>
              <code className="block bg-muted p-3 rounded-md text-xs break-all">{`<iframe src="${appUrl}" width="100%" height="800px" style="border:none;"></iframe>`}</code>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}