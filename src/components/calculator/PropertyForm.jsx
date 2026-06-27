import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, Home, MapPin, Hash, CalendarDays, KeyRound, Building } from "lucide-react";

function formatNumber(value, fixedDecimals = false) {
  if (value === "" || value === null || value === undefined) return "";

  const numericValue = String(value).replace(/,/g, "").trim();
  if (numericValue === "") return "";

  if (fixedDecimals) {
    const parsedValue = Number(numericValue);
    return Number.isFinite(parsedValue)
      ? parsedValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : "";
  }

  const [integerPart, decimalPart] = numericValue.split(".");
  const formattedInteger = Number(integerPart || 0).toLocaleString("en-IN");

  if (decimalPart === undefined) return formattedInteger;

  return `${formattedInteger}.${decimalPart.slice(0, 2)}`;
}

function sanitizeNumberInput(value) {
  if (value === "") return "";

  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "");
  const [integerPart = "", ...decimalParts] = cleaned.split(".");

  if (decimalParts.length === 0) {
    return integerPart;
  }

  return `${integerPart}.${decimalParts.join("").slice(0, 2)}`;
}

export default function PropertyForm({ onCalculate }) {
  const [formData, setFormData] = useState({
    property: "",
    community: "",
    unit: "",
    q1: "",
    q2: "",
    q3: "",
    q4: "",
    transferDate: "",
    annualRent: "",
    rentalStartDate: "",
    rentalEndDate: "",
    securityDeposit: "",
    isCommercial: false,
    applyVat: false,
  });

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleNumberChange(field, value) {
    handleChange(field, formatNumber(sanitizeNumberInput(value)));
  }

  function handleNumberBlur(field) {
    setFormData((prev) => ({
      ...prev,
      [field]: formatNumber(prev[field], true),
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!formData.transferDate) return;
    onCalculate({
      ...formData,
      q1: parseFloat(formData.q1) || 0,
      q2: parseFloat(formData.q2) || 0,
      q3: parseFloat(formData.q3) || 0,
      q4: parseFloat(formData.q4) || 0,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-2xl border border-border shadow-sm p-5 sm:p-8">
      {/* Property Details */}
      <div className="mb-8">
        <h2 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Property Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5" /> Property Name
            </Label>
            <Input
              placeholder="e.g. Marina Heights"
              value={formData.property}
              onChange={(e) => handleChange("property", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Community
            </Label>
            <Input
              placeholder="e.g. Dubai Marina"
              value={formData.community}
              onChange={(e) => handleChange("community", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" /> Unit Number
            </Label>
            <Input
              placeholder="e.g. 1205"
              value={formData.unit}
              onChange={(e) => handleChange("unit", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Quarterly Fees */}
      <div className="mb-8">
        <h2 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Service Fees Paid by Seller
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { key: "q1", label: "Q1 · Jan–Mar" },
            { key: "q2", label: "Q2 · Apr–Jun" },
            { key: "q3", label: "Q3 · Jul–Sep" },
            { key: "q4", label: "Q4 · Oct–Dec" },
          ].map(({ key, label }) => (
            <div key={key} className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">{label}</Label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={formData[key]}
                onChange={(e) => handleNumberChange(key, e.target.value)}
                onBlur={() => handleNumberBlur(key)}
                min="0"
                step="0.01"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Rental Details */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider">
            Rental Details (Optional)
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.isCommercial}
              onChange={(e) => {
                handleChange("isCommercial", e.target.checked);
                if (!e.target.checked) handleChange("applyVat", false);
              }}
              className="w-4 h-4 rounded accent-primary"
            />
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Building className="w-3.5 h-3.5" /> Commercial Property
            </span>
          </label>
        </div>
        {formData.isCommercial && (
          <div className="mb-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <input
              type="checkbox"
              id="applyVat"
              checked={formData.applyVat}
              onChange={(e) => handleChange("applyVat", e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
            <label htmlFor="applyVat" className="text-xs font-medium text-amber-800 cursor-pointer">
              Apply 5% VAT on rental refund (commercial property)
            </label>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" /> Rental Start Date
            </Label>
            <Input
              type="date"
              value={formData.rentalStartDate}
              onChange={(e) => handleChange("rentalStartDate", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" /> Rental End Date
            </Label>
            <Input
              type="date"
              value={formData.rentalEndDate}
              onChange={(e) => handleChange("rentalEndDate", e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Annual Rent Paid by Seller
            </Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.annualRent}
              onChange={(e) => handleNumberChange("annualRent", e.target.value)}
              onBlur={() => handleNumberBlur("annualRent")}
              min="0"
              step="0.01"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Security Deposit
            </Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.securityDeposit}
              onChange={(e) => handleNumberChange("securityDeposit", e.target.value)}
              onBlur={() => handleNumberBlur("securityDeposit")}
              min="0"
              step="0.01"
            />
          </div>
        </div>
      </div>

      {/* Transfer Date */}
      <div className="mb-8">
        <h2 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Transfer Date
        </h2>
        <div className="max-w-xs">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" /> Date of Ownership Transfer
            </Label>
            <Input
              type="date"
              value={formData.transferDate}
              onChange={(e) => handleChange("transferDate", e.target.value)}
              required
            />
          </div>
        </div>
      </div>

      {/* Submit */}
      <Button type="submit" size="lg" className="w-full text-base font-heading font-semibold gap-2">
        <Calculator className="w-5 h-5" />
        Calculate
      </Button>
    </form>
  );
}