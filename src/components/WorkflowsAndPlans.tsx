import { ArrowUpRight } from 'lucide-react';
import {
  PLAN_TIERS,
  PREMIUM_WORKFLOWS,
  type ToolKey,
} from '../data/civilData';
import { renderCalculatorByKey } from './calculators/EngineeringCalculators';

interface WorkflowsAndPlansProps {
  activeTool: ToolKey;
  onChangeTool: (tool: ToolKey) => void;
  onSelectPlan: (planName: string) => void;
  onInquireWorkflow: (workflowName: string) => void;
}

const TOOL_TABS: { key: ToolKey; label: string; index: string }[] = [
  { key: 'concrete', index: '01', label: 'Concrete Calculator' },
  { key: 'steel', index: '02', label: 'Steel Calculator' },
  { key: 'brick', index: '03', label: 'Brick Calculator' },
  { key: 'boq', index: '04', label: 'BOQ Generator' },
];

export default function WorkflowsAndPlans({
  activeTool,
  onChangeTool,
  onSelectPlan,
  onInquireWorkflow,
}: WorkflowsAndPlansProps) {
  return (
    <>
      {/* Open-Access Engineering Calculators Deck */}
      <section
        id="calculators"
        className="blueprint-grid border-t border-white/10 bg-[#0A0F12] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="no-print mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#7DD3FC] uppercase">
                Open Access · Ready Now
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.04] font-normal text-[#F4F1EA]">
                Everyday engineering <em className="italic text-[#D8E6EA]">calculators.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#9BA7AF]">
              Run nominal concrete mix estimates, reinforcement bar weights, brick
              deductions, and printable BOQ schedules directly in your browser.
            </p>
          </div>

          {/* Segmented tool tabs */}
          <div
            role="tablist"
            aria-label="Engineering calculators"
            className="no-print mb-8 flex gap-1 overflow-x-auto border-b border-white/12 pb-px"
          >
            {TOOL_TABS.map((tab) => {
              const isActive = activeTool === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onChangeTool(tab.key)}
                  className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#7DD3FC] text-[#F4F1EA]'
                      : 'border-transparent text-[#8E9BA3] hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-70 tabular-nums">
                    {tab.index}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Calculator on Architectural Drafting Paper */}
          <div className="drafting-paper border border-[#CFCBC0] p-6 text-[#181A18] sm:p-10">
            {renderCalculatorByKey(activeTool, 'paper')}
          </div>
        </div>
      </section>

      {/* 8 Premium Workflows */}
      <section
        id="workflows"
        className="no-print border-t border-white/10 bg-[#070B0E] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-14 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.22em] text-[#7DD3FC] uppercase">
                Professional Workflows
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.04] font-normal text-[#F4F1EA]">
                From drawing to delivery.
                <br />
                <em className="italic text-[#D8E6EA]">One engineering workspace.</em>
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#9BA7AF] lg:col-span-5">
              Eight connected modules built for real civil engineering practice — from
              bill of quantities and IS 10262 mix design records to structural checks
              and project reporting.
            </p>
          </div>

          <div className="grid border-t border-white/12 sm:grid-cols-2 lg:grid-cols-4">
            {PREMIUM_WORKFLOWS.map((wf) => (
              <button
                key={wf.index}
                type="button"
                onClick={() => {
                  if (wf.toolKey) {
                    onChangeTool(wf.toolKey);
                    document
                      .getElementById('calculators')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onInquireWorkflow(wf.title);
                  }
                }}
                className="group flex flex-col justify-between border-b border-white/12 py-8 pr-6 text-left transition-colors hover:bg-white/[0.025] sm:odd:border-r lg:border-r lg:px-6 lg:[&:nth-child(4n)]:border-r-0 lg:[&:nth-child(4n+1)]:pl-0"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#8E9BA3]">
                    <span className="font-mono tabular-nums text-[#7DD3FC]">
                      {wf.index}
                    </span>
                    <span className="text-[11px]">
                      {wf.status ? wf.status : wf.category}
                    </span>
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-normal text-[#F4F1EA] transition-colors group-hover:text-white">
                    {wf.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9BA7AF]">
                    {wf.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4 text-xs text-[#CBD4DA]">
                  <span className="truncate">{wf.outputs[0]}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7DD3FC] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Plans (Exact INR Pricing from civil-ai.pages.dev) */}
      <section
        id="plans"
        className="no-print border-t border-white/10 bg-[#0A0F12] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#7DD3FC] uppercase">
                Premium Access
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.04] font-normal text-[#F4F1EA]">
                Choose your engineering <em className="italic text-[#D8E6EA]">capacity.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#9BA7AF]">
              Three monthly plans built for independent civil engineers, active
              consultancies, and engineering teams.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PLAN_TIERS.map((plan) => (
              <article
                key={plan.id}
                className={`flex flex-col justify-between border p-8 transition-colors ${
                  plan.featured
                    ? 'border-[#7DD3FC]/60 bg-[#0F1A20]'
                    : 'border-white/12 bg-[#0C1317]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#8E9BA3]">
                    <span className="font-mono tabular-nums text-[#7DD3FC]">
                      {plan.index}
                    </span>
                    <span>{plan.audience}</span>
                  </div>
                  <h3 className="mt-6 font-serif text-3xl font-normal text-[#F4F1EA]">
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-serif text-5xl font-normal text-[#F4F1EA] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[#9BA7AF]">{plan.period}</span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#AEB9C0]">
                    {plan.description}
                  </p>

                  <ul className="mt-7 space-y-2.5 border-t border-white/10 pt-6 text-sm text-[#D5DCE0]">
                    {plan.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 bg-[#7DD3FC]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(`${plan.name} (${plan.price}${plan.period})`)}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-xs font-medium tracking-wide transition-colors ${
                    plan.featured
                      ? 'bg-[#F4F1EA] text-[#0A0F12] hover:bg-white'
                      : 'border border-white/25 text-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#0A0F12]'
                  }`}
                >
                  {plan.ctaLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>

          <p className="mt-6 text-xs text-[#8E9BA3]">
            International pricing and exact monthly feature limits are shared during workspace onboarding.
          </p>
        </div>
      </section>
    </>
  );
}
