import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "How Darzaani Works | Darzaani",
  description:
    "Follow a Darzaani order from garment selection and branch routing to tailoring, review, and delivery.",
};

const journeySteps = [
  {
    number: "01",
    title: "Choose a piece",
    description: "Browse the collection and choose a standard size or custom fit.",
    icon: ShoppingBag,
  },
  {
    number: "02",
    title: "Find the right atelier",
    description: "Resolve the delivery location, then check nearby branches for the full order.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Confirm payment",
    description: "Razorpay confirms payment before the branch starts production.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Assign the work",
    description: "The branch manager reviews the paid order and assigns a tailor.",
    icon: Users,
  },
  {
    number: "05",
    title: "Make and review",
    description: "The tailor updates production; the manager reviews the trial-ready piece.",
    icon: ClipboardCheck,
  },
  {
    number: "06",
    title: "Track delivery",
    description: "The customer follows progress through dispatch and delivery.",
    icon: Truck,
  },
];

const demoRoles = [
  {
    id: "customer",
    title: "Customer",
    description: "Browse garments, place an order, and follow its progress.",
    loginPath: "/login?redirect=%2Fcatalog",
    destination: "Choose Customer in Quick Demo Access.",
    icon: ShoppingBag,
  },
  {
    id: "manager",
    title: "Connaught Place manager",
    description: "Review CP orders, assign a tailor, and manage branch work.",
    loginPath: "/login?redirect=%2Fmanager",
    destination: "Choose Branch Manager in Quick Demo Access.",
    icon: Building2,
  },
  {
    id: "tailor",
    title: "Tailor",
    description: "Open assigned work and move it through production stages.",
    loginPath: "/login?redirect=%2Ftailor",
    destination: "Choose Tailor in Quick Demo Access.",
    icon: Scissors,
  },
  {
    id: "admin",
    title: "Master admin",
    description: "See the platform-wide view across branches and operations.",
    loginPath: "/login?redirect=%2Fadmin",
    destination: "Choose Master Admin in Quick Demo Access.",
    icon: ShieldCheck,
  },
];

const orderStages = [
  "Order placed",
  "Tailor assigned",
  "Cutting",
  "Stitching",
  "Trial ready",
  "Completed",
  "Dispatched",
  "Delivered",
];

const sectionLinkClass =
  "text-sm font-medium text-orange-900 underline decoration-orange-300 underline-offset-4 transition hover:text-orange-700";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#fdfcf8] text-stone-900">
      <section className="border-b border-[#e8dcc8] bg-[radial-gradient(ellipse_at_top_right,_rgba(234,146,91,0.16),_transparent_48%),linear-gradient(135deg,_#fffaf1,_#f8f0e2)]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-900">
            A guide for your first visit
          </p>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl font-medium leading-tight text-stone-900 sm:text-5xl lg:text-6xl">
            From the first fitting to the final delivery.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
            Darzaani connects customers, branch teams, and tailors in one order
            journey. Here is how a piece moves through the atelier, and where
            each role fits in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#order-flow"
              className="inline-flex items-center gap-2 rounded-full bg-[#873b20] px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-800"
            >
              Follow the order
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#try-the-demo"
              className="inline-flex items-center gap-2 rounded-full border border-[#d9cbb5] bg-white/70 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-orange-700 hover:text-orange-800"
            >
              Try a demo role
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <section id="order-flow" className="scroll-mt-28 py-14 sm:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
              One connected workflow
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
              Each handoff has a clear next step.
            </h2>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {journeySteps.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.number}
                  className="rounded-2xl border border-[#e8dcc8] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-widest text-orange-900">
                      {step.number}
                    </span>
                    <span className="rounded-xl bg-orange-50 p-2.5 text-orange-900">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold text-stone-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="customer-journey" className="scroll-mt-28 border-t border-[#e8dcc8] py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                01 · Customer
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
                Choose a piece. Make it yours.
              </h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                Customers can browse the collection, save measurements, select
                a standard size or custom fit, and place an order from the
                fitting bag.
              </p>
              <Link href="/catalog" className={`${sectionLinkClass} mt-5 inline-flex items-center gap-2`}>
                Browse the collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-4">
              <article className="rounded-2xl border border-[#e8dcc8] bg-white p-5">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-orange-50 p-2.5 text-orange-900">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold">Delivery address finds the atelier</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      Regular addresses are geocoded from the street, city,
                      state, and PIN code. The Demo Customer uses the saved
                      Connaught Place map pin. Active ateliers are checked
                      nearest-first, and the order is routed to the closest
                      branch with every selected piece in stock.
                    </p>
                  </div>
                </div>
              </article>
              <article className="rounded-2xl border border-[#e8dcc8] bg-white p-5">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-orange-50 p-2.5 text-orange-900">
                    <CreditCard className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold">Payment confirmation starts the work</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      Checkout opens Razorpay. For the Demo Customer, the
                      fitting bag shows Test Mode card details before payment;
                      no real payment is made in Test Mode.
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="branch-manager" className="scroll-mt-28 border-t border-[#e8dcc8] py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                02 · Branch manager
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
                Coordinate the work at the assigned branch.
              </h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                Each manager works within their own branch. Routed, paid orders
                appear in that branch&apos;s workspace, where the manager
                reviews the details and assigns or reassigns a tailor.
              </p>
              <Link href="/login?redirect=%2Fmanager" className={`${sectionLinkClass} mt-5 inline-flex items-center gap-2`}>
                Open the manager demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Orders", "Search branch orders, check payment and production status, and assign available tailors."],
                ["Review", "When tailoring reaches Trial Ready, review the piece, request alterations, or approve completion."],
                ["Dispatch", "After approval, move the order through Completed, Dispatched, and Delivered."],
                ["Consultations", "Review customer consultation requests and update their appointment status."],
              ].map(([title, description]) => (
                <article key={title} className="rounded-2xl border border-[#e8dcc8] bg-white p-5">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="tailor-workflow" className="scroll-mt-28 border-t border-[#e8dcc8] py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                03 · Tailor
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
                Turn assigned work into a finished piece.
              </h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                Tailors see only the orders assigned to them, with garment and
                fit details for the work in front of them.
              </p>
              <Link href="/login?redirect=%2Ftailor" className={`${sectionLinkClass} mt-5 inline-flex items-center gap-2`}>
                Open the tailor demo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="rounded-2xl border border-[#e8dcc8] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-orange-50 p-2.5 text-orange-900">
                  <Scissors className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">Production stages</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    The tailor advances the order through Cutting, Stitching,
                    and Trial Ready. The manager then reviews it and can send
                    it back for alterations or approve completion.
                  </p>
                </div>
              </div>
              <ol className="mt-6 flex flex-wrap gap-2" aria-label="Order production stages">
                {["Assigned", "Cutting", "Stitching", "Trial Ready"].map((stage, index) => (
                  <li key={stage} className="inline-flex items-center gap-2 rounded-full bg-[#f7f1e6] px-3 py-2 text-xs font-medium text-stone-700">
                    {index < 3 ? <Ruler className="h-3.5 w-3.5 text-orange-800" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5 text-orange-800" aria-hidden="true" />}
                    {stage}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="tracking-and-oversight" className="scroll-mt-28 border-t border-[#e8dcc8] py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
            <article>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                04 · Customer tracking
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium">
                Know what happens next.
              </h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                My Orders shows the latest production and delivery status while
                the customer follows the order.
              </p>
              <ol className="mt-5 flex flex-wrap gap-2">
                {orderStages.map((stage) => (
                  <li key={stage} className="rounded-full border border-[#e8dcc8] bg-white px-3 py-1.5 text-xs text-stone-600">
                    {stage}
                  </li>
                ))}
              </ol>
              <Link href="/login?redirect=%2Forders" className={`${sectionLinkClass} mt-5 inline-flex items-center gap-2`}>
                Open customer order tracking <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
            <article>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                05 · Master admin
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium">
                Oversee the whole platform.
              </h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                The master admin has a platform-wide view and handles
                administrative oversight across all branches:
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-stone-600">
                <li>
                  <strong className="text-stone-800">Branch network:</strong>{" "}
                  add branches and review their locations and manager coverage.
                </li>
                <li>
                  <strong className="text-stone-800">People and roles:</strong>{" "}
                  review user accounts, change their role, and assign tailors
                  or branch managers to a branch.
                </li>
                <li>
                  <strong className="text-stone-800">Orders and consultations:</strong>{" "}
                  search and filter records across branches, then inspect their
                  statuses and details.
                </li>
                <li>
                  <strong className="text-stone-800">Business overview:</strong>{" "}
                  monitor active orders, pending consultations, monthly revenue,
                  recent activity, and customer reviews.
                </li>
              </ul>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                Managers still coordinate their own branch and assign tailors;
                tailors update the production stages for their assigned work.
              </p>
              <Link href="/login?redirect=%2Fadmin" className={`${sectionLinkClass} mt-5 inline-flex items-center gap-2`}>
                Open the admin demo <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          </div>
        </section>

        <section id="try-the-demo" className="scroll-mt-28 border-t border-[#e8dcc8] py-14 sm:py-16">
          <div className="rounded-[1.75rem] border border-[#e8dcc8] bg-[#f7f1e6] p-6 sm:p-9">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-900">
                Your guided tour
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
                Follow one order across the team.
              </h2>
              <p className="mt-3 text-sm leading-6 text-stone-600">
                Start as the Demo Customer, place an order using the Test Mode
                payment guide at checkout, then sign out and revisit it as the
                Connaught Place manager and an assigned tailor. The role cards
                on the login page fill in each demo account for you.
              </p>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {demoRoles.map((role) => {
                const Icon = role.icon;
                return (
                  <article key={role.id} className="flex flex-col rounded-2xl border border-[#e8dcc8] bg-white p-5">
                    <span className="w-fit rounded-xl bg-orange-50 p-2.5 text-orange-900">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-semibold">{role.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600">{role.description}</p>
                    <p className="mt-3 text-xs leading-5 text-stone-500">{role.destination}</p>
                    <Link
                      href={role.loginPath}
                      className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-orange-900 hover:text-orange-700"
                    >
                      Open demo login <ArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
            <p className="mt-6 text-xs leading-5 text-stone-500">
              To switch roles, log out first. Demo payment details are for
              Razorpay Test Mode only; they do not make a real charge.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
