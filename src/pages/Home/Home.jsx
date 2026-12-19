import { memo } from "react";
import { FaWhatsapp, FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import PageTitle from "../reusable/PageTitle";
import HomeHero from "./HomeHero";
import HomeServices from "./HomeServices";
import CustomerReviews from "./CustomerReviews";
import { site } from "../../data/site";
import { areasServed } from "../../data/navigation";

const figures = [
  { value: "250+", label: "projects completed in Qatar" },
  { value: "15+", label: "years in Doha" },
  { value: "120+", label: "skilled staff and technicians" },
];

// A real sequence, so it is numbered.
const steps = [
  { title: "Tell us what you need", text: "Call, WhatsApp or email with photos, a drawing or a short description." },
  { title: "Site visit", text: "We visit anywhere in Qatar to measure, check the site and agree the scope." },
  { title: "Clear written quote", text: "You get an itemised quotation with materials and timeline." },
  { title: "Delivery and handover", text: "Our team carries out the work, cleans up and walks you through it." },
];

const mapQuery = encodeURIComponent(`${site.address.street}, ${site.address.city}, Qatar`);

const Home = () => (
  <>
    <PageTitle title="Construction, Interiors & Trading Company in Doha, Qatar" />

    <HomeHero />

    {/* Introduction and key figures */}
    <section className="bg-limestone py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight">
            A Qatari contracting and trading company you can reach directly
          </h2>
          <p className="mt-5 text-lg text-gray-600 leading-relaxed">
            Ehan Tech Construction and Trading Services W.L.L. works for homeowners, landlords,
            offices, shops and event organisers across the State of Qatar. Our office and
            team are based in Al Mansoura, Doha.
          </p>
        </div>
        <dl className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-px bg-gray-300/70 rounded overflow-hidden">
          {figures.map((f) => (
            <div key={f.label} className="bg-white p-6 sm:p-7">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="block text-4xl font-bold text-maroon tracking-tight">{f.value}</span>
                <span className="block mt-2 text-sm text-gray-600 leading-snug">{f.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    <HomeServices />

    {/* How a job runs */}
    <section className="bg-maroon-deep text-white py-20 md:py-24" aria-labelledby="process-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 id="process-heading" className="text-3xl sm:text-4xl font-bold tracking-tight max-w-xl">
          How a job runs with us
        </h2>
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-pearl/50 pt-6">
              <span className="text-pearl font-semibold text-lg" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-white/75 leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Where we work */}
    <section className="bg-white py-20 md:py-24" aria-labelledby="areas-heading">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 id="areas-heading" className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            Serving all of Qatar from Doha
          </h2>
          <p className="mt-5 text-lg text-gray-600 leading-relaxed">
            Our teams travel daily to homes, offices and sites across the country, including:
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {areasServed.map((a) => (
              <li key={a} className="px-3.5 py-1.5 rounded-full bg-limestone text-ink text-sm">
                {a}
              </li>
            ))}
          </ul>
          <address className="not-italic mt-8 text-gray-700 leading-relaxed">
            <strong className="block text-ink">{site.name}</strong>
            {site.address.street}, {site.address.city}, Qatar
          </address>
        </div>
        <div className="lg:col-span-7 min-h-[320px] rounded overflow-hidden bg-limestone">
          <iframe
            title="Ehan Tech office location on Google Maps"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            className="w-full h-full min-h-[320px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>

    <CustomerReviews />

    {/* Closing call to action */}
    <section className="bg-maroon text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Planning work in Qatar?</h2>
          <p className="mt-4 text-lg text-white/85 max-w-xl">
            Send us the details and we will get back to you with next steps and a
            time for a site visit.
          </p>
        </div>
        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 bg-white text-maroon px-6 py-3.5 rounded-md font-semibold hover:bg-limestone transition-colors"
          >
            <FaWhatsapp size={20} className="text-[#1DA851]" /> WhatsApp us
          </a>
          <a
            href={`tel:${site.phone}`}
            className="inline-flex items-center justify-center gap-2.5 border border-white/50 px-6 py-3.5 rounded-md font-semibold hover:bg-white/10 transition-colors"
          >
            <FaPhoneAlt size={15} /> {site.phoneDisplay}
          </a>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center justify-center gap-2.5 border border-white/50 px-6 py-3.5 rounded-md font-semibold hover:bg-white/10 transition-colors"
          >
            <FaEnvelope size={15} /> Email
          </a>
        </div>
      </div>
    </section>
  </>
);

export default memo(Home);
