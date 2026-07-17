import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, Percent, Calendar } from 'lucide-react';

interface EMICalculatorProps {
  initialCarPrice: number;
}

export default function EMICalculator({ initialCarPrice }: EMICalculatorProps) {
  const [carPrice, setCarPrice] = useState(initialCarPrice);
  const [downPayment, setDownPayment] = useState(Math.round(initialCarPrice * 0.2)); // 20% down default
  const [interestRate, setInterestRate] = useState(5.5); // 5.5% average
  const [tenure, setTenure] = useState(60); // 5 years default

  const [monthlyEMI, setMonthlyEMI] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  // Sync with initial price if car page changes
  useEffect(() => {
    setCarPrice(initialCarPrice);
    setDownPayment(Math.round(initialCarPrice * 0.2));
  }, [initialCarPrice]);

  useEffect(() => {
    const loanAmount = carPrice - downPayment;
    if (loanAmount <= 0) {
      setMonthlyEMI(0);
      setTotalInterest(0);
      setTotalAmount(0);
      return;
    }

    const r = interestRate / 12 / 100; // monthly rate
    const n = tenure; // months

    // EMI formula = [P x R x (1+R)^N]/[((1+R)^N)-1]
    const emi = (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const emiVal = isNaN(emi) || !isFinite(emi) ? 0 : emi;

    const totalAmt = emiVal * n;
    const interest = totalAmt - loanAmount;

    setMonthlyEMI(Math.round(emiVal));
    setTotalInterest(Math.round(interest));
    setTotalAmount(Math.round(totalAmt + downPayment));
  }, [carPrice, downPayment, interestRate, tenure]);

  return (
    <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-6 space-y-8 select-none">
      
      {/* Title block */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-white">Luxury Financing Estimator</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Calculate your customized payment breakdowns</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Sliders / Inputs */}
        <div className="space-y-6">
          
          {/* Price Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-zinc-400">Vehicle Cost</span>
              <span className="text-white font-mono">${carPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={15000}
              max={300000}
              step={1000}
              value={carPrice}
              onChange={(e) => setCarPrice(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400 bg-zinc-900 rounded-lg h-1.5 appearance-none cursor-pointer"
            />
          </div>

          {/* Down Payment Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-zinc-400">Down Payment</span>
              <span className="text-white font-mono">${downPayment.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={carPrice}
              step={500}
              value={downPayment}
              onChange={(e) => setDownPayment(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400 bg-zinc-900 rounded-lg h-1.5 appearance-none cursor-pointer"
            />
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-zinc-400">Annual Interest Rate</span>
              <span className="text-amber-400 font-mono">{interestRate}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(parseFloat(e.target.value))}
              className="w-full accent-amber-400 bg-zinc-900 rounded-lg h-1.5 appearance-none cursor-pointer"
            />
          </div>

          {/* Loan Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-zinc-400">Finance Tenure</span>
              <span className="text-white font-mono">{tenure} Months ({Math.round(tenure/12)} Years)</span>
            </div>
            <input
              type="range"
              min={12}
              max={84}
              step={12}
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400 bg-zinc-900 rounded-lg h-1.5 appearance-none cursor-pointer"
            />
          </div>

        </div>

        {/* Output Display Card */}
        <div className="rounded-xl bg-zinc-900/40 border border-zinc-900/80 p-6 flex flex-col justify-between">
          
          <div className="space-y-6">
            
            {/* Monthly Payment */}
            <div className="text-center pb-6 border-b border-zinc-900">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block mb-1">
                Estimated Monthly Payment
              </span>
              <span className="font-mono font-bold text-3xl text-amber-400">
                ${monthlyEMI.toLocaleString()}
                <span className="text-xs font-medium text-zinc-500 font-sans">/mo</span>
              </span>
            </div>

            {/* Financial Details Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-zinc-500 block">Principal Amount</span>
                <span className="text-zinc-300 font-mono font-semibold mt-0.5 block">
                  ${(carPrice - downPayment).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Total Interest</span>
                <span className="text-zinc-300 font-mono font-semibold mt-0.5 block">
                  ${totalInterest.toLocaleString()}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-zinc-900/60">
                <span className="text-zinc-500 block">Total Cost of Ownership</span>
                <span className="text-white font-mono font-bold text-sm mt-0.5 block">
                  ${totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

          </div>

          <div className="mt-6 p-3 rounded-lg bg-amber-400/5 border border-amber-400/10 text-[10px] text-amber-400 leading-relaxed text-center">
            *Rates shown are based on tier 1 excellent credit profiles. Tax, title, and licensing fees vary by city.
          </div>

        </div>

      </div>
    </div>
  );
}
