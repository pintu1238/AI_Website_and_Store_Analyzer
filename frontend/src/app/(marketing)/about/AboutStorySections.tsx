"use client";

import {
  ClipboardList,
  Eye,
  Gauge,
  Lock,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { lucideDefaults } from "@/components/icons/lucideDefaults";

import "./about.css";

const FACTS = [
  {
    icon: Users,
    title: "Four groups, one score",
    body: "Urgency, trust, product page, and cart read the same scan — not four exports.",
  },
  {
    icon: ClipboardList,
    title: "Checklist, not charts",
    body: "The report ends on ranked gaps and the next fix, not another metric wall.",
  },
  {
    icon: Eye,
    title: "Public pages only",
    body: "If a shopper cannot open it, it is not in the pass. Admin stays out.",
  },
  {
    icon: ShieldCheck,
    title: "Free to start",
    body: "Create a workspace, run audits, and share the brief without a paid plan.",
  },
];

const TRUST = [
  "Public HTML only",
  "No admin login",
  "Ranked findings",
  "Equal-weight groups",
  "Shareable report",
  "Delete on request",
];

const VALUES = [
  {
    title: "Honest by default",
    body: "A score the checklist cannot stand behind is not shown. Empty groups say what is missing.",
  },
  {
    title: "Derived, not stored",
    body: "The health mark is computed from the groups every time you open the report.",
  },
  {
    title: "The scan decides",
    body: "Findings come from the public page, not from a label someone typed after the fact.",
  },
  {
    title: "Built for the team",
    body: "Founders, design, and engineering read the same brief — the question is just different.",
  },
  {
    title: "Finished, not shipped",
    body: "A finding is done when it is readable on a phone and the next step is something you can ship.",
  },
];

const HABITS = [
  {
    n: "01",
    title: "One scan, nine groups",
    body: "A change in how checkout or trust is scored lands in one checklist. Every surface that reads it stays in step.",
  },
  {
    n: "02",
    title: "Reasons live with the finding",
    body: "Each gap says what was missing and why it matters, so the next person does not have to reverse-engineer the score.",
  },
  {
    n: "03",
    title: "Checked at every width",
    body: "The report is reviewed on phone, tablet, and desktop before it is called finished.",
  },
];

const ROLES = [
  {
    title: "Founder",
    body: "What is costing the next order, in one place.",
    points: ["Overall score", "Top gaps", "What to ship next"],
    preview: [
      { k: "Score", v: "72" },
      { k: "Findings", v: "19" },
    ],
    tabs: ["Overview", "Findings", "Next"],
  },
  {
    title: "Designer",
    body: "Trust and urgency, written without a lab report.",
    points: ["Trust signals", "Urgency", "Product page"],
    preview: [
      { k: "Trust", v: "2/5" },
      { k: "Urgency", v: "1/5" },
    ],
    tabs: ["Trust", "Urgency", "PDP"],
  },
  {
    title: "Developer",
    body: "A sprint list, not a raw dump of metrics.",
    points: ["Checklist codes", "Missing items", "Group weight"],
    preview: [
      { k: "Missing", v: "14" },
      { k: "Groups", v: "9/9" },
    ],
    tabs: ["Codes", "Missing", "Weight"],
  },
  {
    title: "Agency",
    body: "One brief you can send to the store team.",
    points: ["Shareable report", "Store list", "Rescan"],
    preview: [
      { k: "Stores", v: "8" },
      { k: "Scans", v: "26" },
    ],
    tabs: ["Stores", "Reports", "History"],
  },
];

export function AboutStorySections() {
  return (
    <div className="about-ref">
      <section className="about-hero">
        <div className="about-hero__grid" aria-hidden />
        <Container size="wide">
          <div className="about-hero__stage">
            <div className="about-orbit" aria-hidden>
              <span className="about-note about-note--solid">
                One scan,
                <br />
                nine groups
              </span>
              <span className="about-chip about-chip--a">
                <ScanLine className="h-3.5 w-3.5" {...lucideDefaults} />
                Sale urgency
              </span>
              <span className="about-chip about-chip--b">
                <ShieldCheck className="h-3.5 w-3.5" {...lucideDefaults} />
                Social proof
              </span>
              <span className="about-chip about-chip--c">
                <Store className="h-3.5 w-3.5" {...lucideDefaults} />
                Checkout ease
              </span>
              <span className="about-chip about-chip--d">
                <ClipboardList className="h-3.5 w-3.5" {...lucideDefaults} />
                Cart
              </span>
              <span className="about-note about-note--soft">
                Public pages
                <br />
                only
              </span>
            </div>

            <div className="about-hero__copy">
              <p className="about-kicker">
                <Sparkles className="h-3.5 w-3.5" {...lucideDefaults} />
                {toHeadingCase(`About ${APP_NAME}`)}
              </p>
              <h1>
                Built so one storefront scan can be{" "}
                <span>read by everyone who needs it</span>
              </h1>
              <p className="about-hero__lede">
                {APP_NAME} scores public Shopify pages for urgency, trust, product detail, and
                cart — one record the founder, the designer, and the developer can all read.
              </p>
              <div className="about-hero__actions">
                <Button href={ROUTES.home + "#analyze"}>
                  {toHeadingCase("Analyze a storefront")}
                </Button>
                <Button href={ROUTES.contact} variant="secondary">
                  {toHeadingCase("Talk to us")}
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="about-facts">
        <Container size="wide">
          <ul>
            {FACTS.map((fact, index) => {
              const Icon = fact.icon;
              return (
                <Reveal key={fact.title} as="li" delay={index * 90} variant="up">
                  <span className="about-facts__ico">
                    <Icon className="h-5 w-5" {...lucideDefaults} />
                  </span>
                  <h2>{toHeadingCase(fact.title)}</h2>
                  <p>{fact.body}</p>
                </Reveal>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="about-story">
        <Container size="wide">
          <div className="about-story__grid">
            <Reveal>
              <p className="about-kicker">{toHeadingCase("One store record")}</p>
              <h2 className="about-h2">
                {toHeadingCase("Most audits make everyone ask somebody else")}
              </h2>
              <div className="about-prose">
                <p>
                  A founder wants the score. A designer wants the missing trust signals. A
                  developer wants the checklist codes. In most tools those are three exports that
                  already disagree.
                </p>
                <p>
                  {APP_NAME} was built the other way. There is one scan, and the nine groups are
                  four ways of reading it — so the number on the overview and the gaps in urgency,
                  trust, product, and cart are the same record.
                </p>
              </div>
            </Reveal>

            <Reveal delay={120} variant="scale">
            <article className="about-record">
              <p className="about-record__label">{toHeadingCase("One store record")}</p>
              <div className="about-record__who">
                <span>SC</span>
                <div>
                  <strong>northwind-demo.myshopify.com</strong>
                  <em>Shopify storefront · Public scan</em>
                </div>
              </div>
              <dl>
                <div>
                  <dt>Score</dt>
                  <dd>72</dd>
                </div>
                <div>
                  <dt>Findings</dt>
                  <dd>19</dd>
                </div>
                <div>
                  <dt>Groups</dt>
                  <dd>4 / 4</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Ready</dd>
                </div>
              </dl>
            </article>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="about-trust">
        <Container size="wide">
          <div className="about-trust__grid">
            <Reveal variant="right">
              <ul className="about-trust__list">
                {TRUST.map((item, index) => (
                  <li key={item} style={{ animationDelay: `${index * 60}ms` }}>
                    <ShieldCheck className="h-4 w-4" {...lucideDefaults} />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100}>
              <p className="about-kicker">
                <Lock className="h-3.5 w-3.5" {...lucideDefaults} />
                {toHeadingCase("Scope")}
              </p>
              <h2 className="about-h2">
                {toHeadingCase("Limits we can describe, not badges we bought")}
              </h2>
              <p className="about-prose">
                We scan pages a shopper can already open. We do not log into admin, and we do not
                invent a compliance seal this product has not earned.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="about-values">
        <Container size="wide">
          <Reveal>
            <header className="about-section-head">
              <p className="about-kicker">{toHeadingCase("What we stand for")}</p>
              <h2 className="about-h2">
                {toHeadingCase("Five things this product is opinionated about")}
              </h2>
              <p>Not adjectives — each one is a decision you can see in the report.</p>
            </header>
          </Reveal>
          <ul>
            {VALUES.map((item, index) => (
              <Reveal key={item.title} as="li" delay={index * 80} variant="up">
                <span className="about-values__mark" aria-hidden />
                <h3>{toHeadingCase(item.title)}</h3>
                <p>{item.body}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section className="about-habits">
        <Container size="wide">
          <div className="about-habits__grid">
            <Reveal>
              <header>
                <p className="about-kicker">{toHeadingCase("How we build it")}</p>
                <h2 className="about-h2">{toHeadingCase("The habits behind the report")}</h2>
                <p>
                  A scan is read by people who did not design the checklist. That raises the bar on
                  the boring parts — the empty state, the finding, the phone layout.
                </p>
              </header>
            </Reveal>
            <ol>
              {HABITS.map((item, index) => (
                <Reveal key={item.n} as="li" delay={index * 90}>
                  <span>{item.n}</span>
                  <div>
                    <h3>{toHeadingCase(item.title)}</h3>
                    <p>{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="about-roles-sec">
        <Container size="wide">
          <Reveal>
            <header className="about-section-head">
              <p className="about-kicker">{toHeadingCase("Who it is for")}</p>
              <h2 className="about-h2">
                {toHeadingCase("Four people, because four people ask four questions")}
              </h2>
              <p>The same scan, presented as the thing each of them actually came to do.</p>
            </header>
          </Reveal>
          <ul className="about-roles">
            {ROLES.map((role, index) => (
              <Reveal key={role.title} as="li" className="about-role" delay={index * 80}>
                <h3>{toHeadingCase(role.title)}</h3>
                <p>{role.body}</p>
                <ul className="about-role__points">
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="about-role__preview">
                  <div className="about-role__tabs">
                    {role.tabs.map((tab) => (
                      <span key={tab}>{tab}</span>
                    ))}
                  </div>
                  <div className="about-role__stats">
                    {role.preview.map((stat) => (
                      <p key={stat.k}>
                        <em>{stat.k}</em>
                        <strong>{stat.v}</strong>
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section className="about-cta-sec">
        <Container size="wide">
          <Reveal variant="scale">
          <div className="about-cta cta-glow group/cta">
            <Gauge className="about-cta__icon h-8 w-8" {...lucideDefaults} />
            <h2>{toHeadingCase("Bring the next storefront fix into one place.")}</h2>
            <p>
              Paste a public URL, share the brief, or write us if you need a privacy request.
            </p>
            <div className="about-cta__actions">
              <Button href={ROUTES.signup}>{toHeadingCase("Get started")}</Button>
              <Button href={ROUTES.sampleReport} variant="secondary">
                {toHeadingCase("View a sample report")}
              </Button>
            </div>
          </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
