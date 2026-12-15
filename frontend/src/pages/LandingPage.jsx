import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  PackageCheck,
  TrendingDown,
  HeartHandshake,
  Store,
  ShoppingBag,
  ShieldCheck,
  Clock,
  Sparkles,
  CheckCircle2,
  BarChart3,
  KeyRound,
} from 'lucide-react';
import Logo from '../components/Logo';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: PackageCheck,
    title: 'Inward & Track Batches',
    description:
      'Store managers log perishable batches with manufacture and expiry dates. ResQStock monitors shelf life automatically in real time.',
  },
  {
    step: '02',
    icon: TrendingDown,
    title: 'Tiered Dynamic Markdown',
    description:
      'As expiry approaches, the pricing engine applies automated discounts so local shoppers can claim fresh deals before stock goes unsold.',
  },
  {
    step: '03',
    icon: HeartHandshake,
    title: 'OTP-Verified NGO Rescue',
    description:
      'Unsold critical batches (< 48h) route to verified NGOs. Every donation handover is sealed with a secure 6-digit OTP for full ESG auditability.',
  },
];

const PORTALS = [
  {
    role: 'Store Manager',
    badge: 'Retail Operations',
    icon: Store,
    description:
      'Eliminate manual expiry checks, recover revenue from near-expiry stock, and export real-time ESG metrics.',
    features: [
      'Live inventory grids & freshness bars',
      'One-click dynamic pricing engine',
      'Claim ticket & NGO handover tracking',
    ],
    cta: 'Open Store Portal',
  },
  {
    role: 'Shopper Deals',
    badge: 'Local Customers',
    icon: ShoppingBag,
    description:
      'Discover steep flash discounts on quality dairy, bakery, and produce from nearby stores before it expires.',
    features: [
      'Up to 60% off near-expiry batches',
      'Instant boarding-pass claim tickets',
      'Track personal savings & food rescued',
    ],
    cta: 'Browse Flash Deals',
  },
  {
    role: 'NGO Rescue Network',
    badge: 'Verified Partners',
    icon: HeartHandshake,
    description:
      'Claim donation-ready surplus food directly from partner retailers with zero friction and transparent dispatch logs.',
    features: [
      'Real-time surplus feed (< 48h window)',
      '6-digit OTP handover verification',
      'Traceable dispatch & meal impact logs',
    ],
    cta: 'Open NGO Portal',
  },
];

const ESG_METRICS = [
  { label: 'Food Waste Diverted', value: '12,480 kg', sub: 'Redirected from landfills' },
  { label: 'Retail Revenue Recovered', value: '₹18.6L', sub: 'Via automated flash markdowns' },
  { label: 'CO₂e Emissions Averted', value: '31.2 t', sub: 'Aligned with UN SDG #12.3' },
  { label: 'Meals Rescued via NGOs', value: '24,900+', sub: '100% OTP-verified handovers' },
];

export default function LandingPage({ onLogin, onRegister }) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* 1. Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="page-container flex h-16 items-center justify-between">
          <a href="#" className="flex items-center">
            <Logo height={40} />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-anchor">
              How It Works
            </a>
            <a href="#portals" className="transition-colors hover:text-anchor">
              Portals
            </a>
            <a href="#impact" className="transition-colors hover:text-anchor">
              ESG Impact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLogin}
              className="btn-secondary px-4 py-2 text-sm"
            >
              Login
            </button>
            <button
              type="button"
              onClick={onRegister}
              className="btn-primary px-4 py-2 text-sm"
            >
              Register
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="page-container py-14 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-anchor/20 bg-ice px-3.5 py-1.5 text-xs font-semibold text-anchor">
              <Sparkles className="h-3.5 w-3.5 text-amberbrand" />
              Perishable Lifecycle & Surplus Redistribution Engine
            </div>

            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Stop perishable waste{' '}
              <span className="text-anchor">before it hits the shelf deadline.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              ResQStock connects retailers, local shoppers, and verified NGOs in one
              automated loop—converting expiring inventory into recovered revenue and
              OTP-verified community meals.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onRegister}
                className="btn-primary px-6 py-3 text-sm sm:text-base"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onLogin}
                className="btn-anchor px-6 py-3 text-sm sm:text-base"
              >
                Sign In to Portal
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amberbrand" />
                Batch-level expiry tracking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amberbrand" />
                Automated tiered discounts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amberbrand" />
                6-digit OTP NGO handovers
              </span>
            </div>
          </motion.div>

          {/* Right Live Lifecycle Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="card-anchor relative overflow-hidden">
              <div className="mb-5 flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ice">
                    Live Batch Lifecycle
                  </p>
                  <p className="num mt-0.5 text-sm font-semibold text-white">
                    DAIRY-042 · Organic Greek Yogurt
                  </p>
                </div>
                <span className="num rounded-full bg-amberbrand px-2.5 py-1 text-xs font-semibold text-white">
                  -40% FLASH
                </span>
              </div>

              <div className="space-y-3.5">
                {/* Stage 1 */}
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-ice" />
                    <div>
                      <p className="text-xs font-semibold text-white">Stage 1 · Fresh Stock</p>
                      <p className="text-[11px] text-ice/80">&gt; 7 days remaining</p>
                    </div>
                  </div>
                  <span className="num text-xs font-semibold text-ice">₹120</span>
                </div>

                {/* Stage 2 (Active) */}
                <div className="flex items-center justify-between rounded-xl border border-amberbrand/60 bg-amberbrand/20 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <TrendingDown className="h-4 w-4 text-amberbrand-tint" />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Stage 2 · Shopper Flash Deal
                      </p>
                      <p className="text-[11px] text-amberbrand-tint">
                        3–7 days left · Claim Code Active
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="num block text-xs font-bold text-white">₹72</span>
                    <span className="num text-[10px] text-ice/75 line-through">₹120</span>
                  </div>
                </div>

                {/* Stage 3 */}
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <KeyRound className="h-4 w-4 text-ice" />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Stage 3 · NGO Surplus Rescue
                      </p>
                      <p className="text-[11px] text-ice/80">&lt; 48h · 6-digit OTP Handover</p>
                    </div>
                  </div>
                  <span className="num rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                    ₹0 / ESG
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-ice/90">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-amberbrand" />
                  Zero-waste automated routing
                </span>
                <span className="num font-semibold text-white">UN SDG #12</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="border-y border-line bg-surface py-16">
        <div className="page-container">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amberbrand">
              How It Works
            </p>
            <h2 className="mt-1.5 text-3xl font-bold text-ink">
              Three automated stages from shelf to rescue
            </h2>
            <p className="mt-2.5 text-sm text-muted sm:text-base">
              No spreadsheets or manual markdown stickers—ResQStock orchestrates every batch
              automatically.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card bg-canvas/40">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ice text-anchor">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="num text-2xl font-bold text-line">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Dedicated Portals Section */}
      <section id="portals" className="page-container py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amberbrand">
              Role-Based Architecture
            </p>
            <h2 className="mt-1.5 text-3xl font-bold text-ink">
              Dedicated portals for every stakeholder
            </h2>
          </div>
          <button
            type="button"
            onClick={onRegister}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-anchor hover:text-amberbrand"
          >
            Create your account
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <div key={portal.role} className="card flex flex-col justify-between">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amberbrand-tint text-amberbrand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-ice-soft px-3 py-1 text-xs font-semibold text-anchor">
                      {portal.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-ink">{portal.role}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {portal.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
                    {portal.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-sm text-ink">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-anchor" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onLogin}
                  className="btn-secondary mt-6 w-full justify-between"
                >
                  <span>{portal.cta}</span>
                  <ArrowRight className="h-4 w-4 text-amberbrand" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. ESG Impact Banner */}
      <section id="impact" className="page-container pb-16">
        <div className="card-anchor p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-ice">
                <BarChart3 className="h-3.5 w-3.5 text-amberbrand" />
                Measurable Sustainability · UN SDG #12
              </div>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Turn expiring inventory into measurable ESG impact.
              </h2>
              <p className="mt-2 text-sm text-ice/85">
                Every rescued batch automatically updates your store&apos;s food waste
                diversion, revenue recovery, and CO₂e averted dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={onRegister}
              className="btn-primary shrink-0 px-6 py-3"
            >
              Join ResQStock Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {ESG_METRICS.map((metric) => (
              <div key={metric.label} className="rounded-xl bg-white/10 p-4">
                <p className="num text-2xl font-bold text-white">{metric.value}</p>
                <p className="mt-1 text-xs font-semibold text-ice">{metric.label}</p>
                <p className="mt-0.5 text-[11px] text-ice/70">{metric.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="border-t border-line bg-surface py-8">
        <div className="page-container flex flex-col items-center justify-between gap-4 text-xs text-muted sm:flex-row">
          <div className="flex items-center gap-2.5">
            <Logo height={28} />
            <span>· Automated Stock Rescue Engine</span>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={onLogin} className="hover:text-anchor">
              Login
            </button>
            <button type="button" onClick={onRegister} className="hover:text-anchor">
              Register
            </button>
            <span>UN SDG #12 Zero-Waste</span>
          </div>
        </div>
      </footer>
    </div>
  );
}