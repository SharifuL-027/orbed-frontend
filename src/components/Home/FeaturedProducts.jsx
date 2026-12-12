import { useState, useEffect, useRef } from 'react';

const FEATURES_DATA = [
  {
    id: 'agents',
    num: '01',
    tag: 'Autonomous Execution',
    title: 'Autonomous AI agents',
    desc: 'Agents that read, reason, and execute multi-step workflows across your tools—with human-in-the-loop approvals wherever you want control.',
    metric: '99.4% task accuracy',
  },
  {
    id: 'workflow',
    num: '02',
    tag: 'Visual Canvas',
    title: 'Visual workflow builder',
    desc: 'Connect triggers, logic branches, and actions on an infinite canvas. Zero boilerplate, with custom JS hooks when you need full control.',
    metric: '10× faster deployment',
  },
  {
    id: 'docs',
    num: '03',
    tag: 'Structured Parsing',
    title: 'Document intelligence',
    desc: 'Extract line items from messy invoices, PDFs, and contracts with high precision, then route validated JSON straight to your ERP.',
    metric: '1.2s avg parse time',
  },
  {
    id: 'chat',
    num: '04',
    tag: 'Enterprise RAG',
    title: 'Chat with your data',
    desc: 'Ask operational questions in plain English and get instant, source-cited answers grounded in your company’s live knowledge base.',
    metric: 'Zero hallucination citations',
  },
  {
    id: 'security',
    num: '05',
    tag: 'Zero-Retention Vault',
    title: 'Secure by design',
    desc: 'Granular role-based access, immutable audit trails, and end-to-end encryption. Your proprietary data never trains public models.',
    metric: 'SOC2 Type II & ISO 27001',
  },
  {
    id: 'analytics',
    num: '06',
    tag: 'Live Telemetry',
    title: 'Monitor and improve',
    desc: 'Inspect every agent trace, latency breakdown, and hours saved. Tune prompts and confidence thresholds with real-time observability.',
    metric: '12k+ hrs saved weekly',
  },
];

function FeaturePreview({ activeId }) {
  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[440px] rounded-3xl border border-(--line) bg-(--surface) p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-[0_30px_80px_-20px_var(--glow)]">
      {/* Subtle Radial Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(var(--line) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Top Window Chrome */}
      <div className="relative z-10 flex items-center justify-between pb-4 border-b border-(--line)">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-(--accent)" />
          <span className="text-xs font-semibold tracking-wider uppercase text-(--muted)">
            Genesys Runtime · Live Preview
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-(--surface2) border border-(--line) text-(--accent)">
          <span className="w-1.5 h-1.5 rounded-full bg-(--accent) animate-ping" />
          Active
        </span>
      </div>

      {/* Dynamic Stage Content */}
      <div key={activeId} className="relative z-10 my-auto py-6 animate-[stageFade_0.45s_cubic-bezier(0.2,0.8,0.2,1)_forwards]">
        {activeId === 'agents' && (
          <div className="space-y-3.5">
            {[
              { step: 'Trigger', text: 'New vendor email received with attachment', status: 'Done', delay: '0ms' },
              { step: 'Reasoning', text: 'Matched PO #8841 & verified tax compliance', status: 'Done', delay: '100ms' },
              { step: 'Action', text: 'Scheduled payout & notified Finance in Slack', status: 'Running', delay: '200ms' },
            ].map((row) => (
              <div
                key={row.step}
                style={{ animationDelay: row.delay }}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-(--line) bg-(--surface2)/80 backdrop-blur-sm animate-[stageFade_0.4s_ease_forwards]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-(--accent)/15 text-(--accent)">
                    {row.step}
                  </span>
                  <span className="text-sm font-medium text-(--text)">{row.text}</span>
                </div>
                <span className="text-xs font-semibold text-(--accent) shrink-0">{row.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeId === 'workflow' && (
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="px-4 py-2.5 rounded-xl border border-(--accent) bg-(--surface2) text-sm font-semibold shadow-[0_0_20px_var(--glow)]">
              Webhook · Stripe Payment Succeeded
            </div>
            <div className="w-0.5 h-6 bg-gradient-to-b from-(--accent) to-(--line)" />
            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
              <div className="p-3.5 rounded-xl border border-(--line) bg-(--surface2) text-center">
                <div className="text-xs text-(--muted)">Branch A</div>
                <div className="text-sm font-semibold mt-1">Provision Workspace</div>
              </div>
              <div className="p-3.5 rounded-xl border border-(--line) bg-(--surface2) text-center">
                <div className="text-xs text-(--muted)">Branch B</div>
                <div className="text-sm font-semibold mt-1">Update CRM Tier</div>
              </div>
            </div>
          </div>
        )}

        {activeId === 'docs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-2xl border border-(--line) bg-(--surface2) space-y-2.5">
              <div className="flex justify-between text-xs text-(--muted)">
                <span>INV-2026-094.pdf</span>
                <span className="text-(--accent) font-semibold">Scanned</span>
              </div>
              <div className="h-2 w-3/4 rounded bg-(--line)" />
              <div className="h-2 w-full rounded bg-(--line)" />
              <div className="h-2 w-2/3 rounded bg-(--accent)/50 animate-pulse" />
              <div className="h-2 w-5/6 rounded bg-(--line)" />
            </div>
            <div className="p-4 rounded-2xl border border-(--accent)/50 bg-(--bg) font-mono text-xs space-y-1.5 text-(--text)">
              <div className="text-(--muted)">// Extracted Output</div>
              <div>{`{`}</div>
              <div className="pl-3">"vendor": <span className="text-(--accent)">"CloudScale Inc"</span>,</div>
              <div className="pl-3">"total": <span className="text-(--accent)">"$4,280.00"</span>,</div>
              <div className="pl-3">"status": <span className="text-(--accent)">"approved"</span></div>
              <div>{`}`}</div>
            </div>
          </div>
        )}

        {activeId === 'chat' && (
          <div className="space-y-3 max-w-lg mx-auto">
            <div className="ml-auto w-fit max-w-[85%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-(--accent) text-[#10190a] text-sm font-medium">
              What is our Q4 renewal rate for enterprise accounts?
            </div>
            <div className="p-4 rounded-2xl rounded-bl-sm border border-(--line) bg-(--surface2) text-sm space-y-2">
              <p className="m-0 text-(--text) leading-relaxed">
                Enterprise renewal rate reached <strong>94.8%</strong> in Q4, up 3.2% from last quarter across 142 active contracts.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="text-[11px] px-2 py-0.5 rounded bg-(--surface) border border-(--line) text-(--muted)">
                  Source: Q4_RevOps_Sheet
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-(--surface) border border-(--line) text-(--muted)">
                  Salesforce_CRM
                </span>
              </div>
            </div>
          </div>
        )}

        {activeId === 'security' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative w-16 h-16 rounded-2xl border border-(--accent) bg-(--accent)/10 grid place-items-center text-(--accent) shadow-[0_0_30px_var(--glow)]">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="grid grid-cols-3 gap-2.5 w-full max-w-md pt-2">
              {['AES-256 Vault', 'Zero Training', 'RBAC & SSO'].map((badge) => (
                <div key={badge} className="py-2.5 px-2 rounded-xl border border-(--line) bg-(--surface2) text-xs font-semibold">
                  {badge}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeId === 'analytics' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs text-(--muted)">Weekly Automated Runs</div>
                <div className="text-2xl font-extrabold tracking-tight mt-0.5">
                  24,890 <span className="text-xs font-semibold text-(--accent)">+18.4%</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-(--muted)">Avg Latency</div>
                <div className="text-lg font-bold text-(--accent)">340ms</div>
              </div>
            </div>
            <div className="flex items-end gap-2 h-28 pt-2">
              {[42, 58, 51, 74, 68, 86, 79, 95, 88, 100].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-(--accent)/30 to-(--accent) transition-all duration-500"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Footer */}
      <div className="relative z-10 pt-4 border-t border-(--line) flex items-center justify-between text-xs text-(--muted)">
        <span>End-to-end encrypted pipeline</span>
        <span className="font-semibold text-(--text)">{FEATURES_DATA.find((f) => f.id === activeId)?.metric}</span>
      </div>
    </div>
  );
}

export default function Features() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURES_DATA.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [paused]);

  const handleStageMove = (e) => {
    if (!window.matchMedia('(hover: hover)').matches || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    stageRef.current.style.transform = `perspective(1200px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
  };

  const handleStageLeave = () => {
    if (stageRef.current) stageRef.current.style.transform = '';
  };

  return (
    <section id="features" className="relative py-24 overflow-hidden">
      <div className="max-w-280 mx-auto px-5">
        {/* Clean Editorial Header */}
        <div className="rv max-w-2xl">
          <span className="text-(--accent) font-bold text-xs tracking-[0.12em] uppercase">
            Product Architecture
          </span>
          <h2 className="text-[clamp(30px,4.2vw,46px)] font-bold tracking-[-0.03em] leading-[1.1] mt-3 mb-4">
            Everything your office needs,{' '}
            <span className="grad-text">orchestrated</span>
          </h2>
          <p className="text-(--muted) text-lg m-0 leading-relaxed">
            Replace fragmented scripts and manual copy-pasting with unified agents built for speed, accuracy, and control.
          </p>
        </div>

        {/* Interactive Split Showcase */}
        <div
          className="rv mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Left: Sleek Interactive Feature List */}
          <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-(--line) border-y border-(--line)">
            {FEATURES_DATA.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group relative text-left py-5 px-4 transition-all duration-300 cursor-pointer ${
                    isActive ? 'bg-(--surface2)/70' : 'hover:bg-(--surface)/60'
                  }`}
                >
                  {/* Active Left Indicator Bar */}
                  <span
                    className={`absolute left-0 top-0 bottom-0 w-[3px] bg-(--accent) transition-transform duration-300 origin-top ${
                      isActive ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`font-mono text-xs font-bold transition-colors ${
                          isActive ? 'text-(--accent)' : 'text-(--muted)'
                        }`}
                      >
                        {item.num}
                      </span>
                      <h3
                        className={`m-0 text-[17px] font-bold tracking-[-0.01em] transition-colors ${
                          isActive ? 'text-(--text)' : 'text-(--muted) group-hover:text-(--text)'
                        }`}
                      >
                        {item.title}
                      </h3>
                    </div>

                    <span
                      className={`text-sm transition-transform duration-300 ${
                        isActive ? 'text-(--accent) translate-x-0.5' : 'text-(--muted) opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      →
                    </span>
                  </div>

                  {/* Smooth Accordion Description */}
                  <div
                    className={`grid transition-all duration-400 ease-out ${
                      isActive ? 'grid-rows-[1fr] opacity-100 mt-2.5' : 'grid-rows-[0fr] opacity-0 mt-0'
                    }`}
                  >
                    <div className="overflow-hidden pl-8">
                      <p className="m-0 text-sm text-(--muted) leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live 3D Interactive Stage */}
          <div
            ref={stageRef}
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
            className="lg:col-span-7 transition-transform duration-300 ease-out"
          >
            <FeaturePreview activeId={FEATURES_DATA[activeIndex].id} />
          </div>
        </div>
      </div>
    </section>
  );
}