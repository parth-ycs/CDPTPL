import type { ReactNode } from "react";

import Link from "next/link";

import Container from "./container";
import FooterGlobe from "./footer-globe";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { FALLBACK_SBUS } from "@/data/sbus";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "CSR", href: "/csr" },
  { label: "Projects", href: "/projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "R&D", href: "/research-development" },
  { label: "Patents", href: "/patents" },
  { label: "Careers", href: "/under-development" },
  { label: "Media", href: "/media" },
  { label: "Contact", href: "/contact" },
  { label: "Global Presence", href: "/global-presence" },
] as const;

const SOLUTION_LINKS = FALLBACK_SBUS.map((sbu) => ({
  label: sbu.name,
  href: sbu.href,
}));

const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/chemdistgroup/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/chemdistgroup/" },
  { label: "Instagram", href: "https://www.instagram.com/chemdistgroup/" },
  { label: "YouTube", href: "https://www.youtube.com/@chemdistgroup" },
] as const;

type FlagCode = "IN" | "JP" | "US" | "CA" | "DE" | "KR";

type Office = {
  country: string;
  flag: FlagCode;
  href: string;
  lines: string[];
  notes?: Array<{ label: string; text: string }>;
};

const OFFICES: Office[] = [
  {
    country: "India Office HQ",
    flag: "IN",
    href: "https://maps.app.goo.gl/Rd5LgyZfLzB6FfQW8",
    lines: [
      "Kohinoor World Towers, Phase I, Tower 2, 2nd Floor, Unit No. 204, 205, 206, Opp. Empire Estate, Old Mumbai-Pune Road, Pimpri Colony, Pimpri Chinchwad, Pune – 411018, Maharashtra, India",
    ],
    notes: [
      {
        label: "Factory Unit 1:",
        text: "Plot No. 174/1, J-Block, MIDC Bhosari, Pune, Maharashtra, India 411026",
      },
      {
        label: "Factory Unit 2:",
        text: "A/P Kuruli Murhewasti, Near Siddhibaba Mandir, Gate No. 95/4, Tal Khed, Dist. Pune – 410501, Maharashtra, India",
      },
    ],
  },
  {
    country: "Japan",
    flag: "JP",
    href: "https://chemdistjp.com/",
    lines: ["5-2-10 Seryoudai Tarumi, Kobe-city Japan, 655-0038"],
  },
  {
    country: "USA",
    flag: "US",
    href: "https://www.google.com/maps/search/?api=1&query=116+Village+Boulevard+%23200,+Princeton,+NJ+08540",
    lines: ["116 Village Boulevard #200, Princeton, NJ 08540"],
  },
  {
    country: "Canada",
    flag: "CA",
    href: "https://www.google.com/maps/search/?api=1&query=97+Cherrytree+Dr.,+Brampton,+Ontario,+L6Y+3P1",
    lines: ["97 Cherrytree Dr., Brampton, Ontario, L6Y 3P1"],
  },
  {
    country: "Germany",
    flag: "DE",
    href: "https://www.google.com/maps/search/?api=1&query=Konrad-Zuse-Straße+98,+71034+Böblingen",
    lines: ["Konrad-Zuse-Straße 98, D-71034 Böblingen"],
  },
  {
    country: "South Korea",
    flag: "KR",
    href: "https://www.google.com/maps/search/?api=1&query=43+Changeop-ro,+Sujeong-gu,+Seongnam-si,+Gyeonggi-do,+13449",
    lines: [
      "10F, Building A, 43, Changeop-ro, Sujeong-gu, Seongnam-si, Gyeonggi-do, 13449, Republic of Korea",
    ],
  },
];

const titleClass =
  "mb-2 font-heading text-[15px] font-light tracking-[0.18em] text-white";

export default function Footer() {
  return (
    <footer className="relative text-white">
      <div className="relative overflow-hidden bg-[#041326]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(28,64,120,0.22),transparent_50%)]" />

        {/* Earth + ship behind columns — only under the black-mark arc */}
        <FooterGlobe />

        <Container className="relative z-10 py-0 pt-[clamp(1.75rem,3.5vw,2.75rem)]">
          <div className="grid pb-8 lg:grid-cols-3 lg:pb-10">
            <FooterColumn>
              <h2 className={titleClass}>Quick links</h2>
              <ul className="w-full columns-2 gap-x-8 text-[13px] leading-6 text-white/80">
                {QUICK_LINKS.map((item) => (
                  <li key={item.href} className="break-inside-avoid">
                    <Link href={item.href} className="transition-colors duration-200 hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <h2 className={`${titleClass} mt-10`}>Solutions</h2>
              <ul className="flex flex-col text-[13px] leading-6 text-white/80">
                {SOLUTION_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors duration-200 hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn>
              <h2 className={titleClass}>Get in touch</h2>
              <div className="space-y-3 text-[13px] leading-5 text-white/85">
                <ContactRow icon={<PhoneIcon />}>
                  <a href="tel:+919545557224" className="block transition-colors hover:text-white">
                    +91 9545557224
                  </a>
                  <a href="tel:+912068143300" className="block transition-colors hover:text-white">
                    020-68143300
                  </a>
                </ContactRow>
                <ContactRow icon={<MailIcon />}>
                  <a href="mailto:info@chemdistgroup.com" className="transition-colors hover:text-white">
                    info@chemdistgroup.com
                  </a>
                </ContactRow>
                <ul className="flex items-center gap-1.5 pt-0.5">
                  {SOCIALS.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="flex h-8 w-8 items-center justify-center bg-white/[0.04] text-white transition-colors duration-200 hover:bg-white/12"
                      >
                        {socialIcons[social.label]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </FooterColumn>

            <FooterColumn last>
              <h2 className={titleClass}>Meet us here</h2>
              <div className="space-y-2">
                {OFFICES.filter((office) => office.notes).map((office) => (
                  <OfficeBlock key={office.country} office={office} />
                ))}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {OFFICES.filter((office) => !office.notes).map((office) => (
                    <OfficeBlock key={office.country} office={office} />
                  ))}
                </div>
              </div>
            </FooterColumn>
          </div>
        </Container>

        {/* Copyright merged into globe — no separate grey bar */}
        <div className="relative z-10 border-t border-white/10 bg-[#041326]/35 py-2.5 backdrop-blur-[2px]">
          <Container className="!py-0 flex flex-col items-center justify-center gap-1.5 text-center text-[12px] text-white/90 sm:flex-row sm:justify-between sm:text-left">
            <p>© {new Date().getFullYear()}. Chemdist Group. All Rights Reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-5 text-white/85 sm:justify-end">
              <CookieSettingsButton className="transition-colors hover:text-white" />
              <Link href="/privacy-policy" className="transition-colors hover:text-white">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="transition-colors hover:text-white">
                Terms & Conditions
              </Link>
            </div>
          </Container>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  children,
  last = false,
}: {
  children: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`border-white/10 py-4 lg:px-7 lg:py-5 ${
        last ? "lg:border-r-0" : "lg:border-r"
      }`}
    >
      {children}
    </div>
  );
}

const FLAG_SRC: Record<FlagCode, string> = {
  IN: "/images/flags/in.svg",
  JP: "/images/flags/jp.svg",
  US: "/images/flags/us.svg",
  CA: "/images/flags/ca.svg",
  DE: "/images/flags/de.svg",
  KR: "/images/flags/kr.svg",
};

function FlagIcon({ code }: { code: FlagCode }) {
  return (
    <img
      src={FLAG_SRC[code]}
      alt=""
      width={22}
      height={15}
      className="h-[15px] w-[22px] rounded-[2px] object-cover ring-1 ring-white/25"
    />
  );
}

function OfficeBlock({ office }: { office: Office }) {
  return (
    <ContactRow
      icon={<FlagIcon code={office.flag} />}
      align="start"
    >
      <a
        href={office.href}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-[12px] leading-snug text-white/80 transition-colors hover:text-white"
      >
        <span className="mb-0.5 flex items-center gap-1.5 text-[12px] font-medium text-[#54c1e5]">
          {office.country}
        </span>
        {office.lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </a>
      {office.notes?.map((note) => (
        <p key={note.label} className="mt-1 text-[12px] leading-snug text-white/80">
          <span className="font-semibold text-[#54c1e5]">{note.label} </span>
          {note.text}
        </p>
      ))}
    </ContactRow>
  );
}

function ContactRow({
  icon,
  children,
  align = "center",
}: {
  icon: ReactNode;
  children: ReactNode;
  align?: "center" | "start";
}) {
  return (
    <div className={`flex gap-2.5 ${align === "start" ? "items-start" : "items-center"}`}>
      <span className="mt-0.5 inline-flex h-5 w-[22px] shrink-0 items-center justify-center text-white">
        {icon}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.6 3.8h2.2c.5 0 .9.3 1 .8l.7 2.5c.1.5 0 1-.4 1.3L8.8 9.7a12.2 12.2 0 0 0 5.5 5.5l1.3-1.3c.3-.4.8-.5 1.3-.4l2.5.7c.5.1.8.5.8 1v2.2c0 .6-.5 1.1-1.1 1.1C10.8 18.5 5.5 13.2 5.5 6.9c0-.6.5-1.1 1.1-1.1Z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.6" />
      <path d="m4.2 7.2 7.8 6.2 7.8-6.2" />
    </svg>
  );
}

const iconClass = "h-[18px] w-[18px]";

const socialIcons: Record<string, ReactNode> = {
  Facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.92.26-1.55 1.58-1.55h1.68V3.38A22 22 0 0 0 14.3 3.3c-2.43 0-4.1 1.48-4.1 4.2v2.3H7.5V13h2.7v8h3.3Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-.96 1.84-1.97 3.78-1.97 4.04 0 4.79 2.56 4.79 5.9V21h-4v-5.09c0-1.22-.02-2.78-1.8-2.78-1.8 0-2.08 1.32-2.08 2.69V21h-4V9.75Z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: (
    <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.77 2 12 2 12s0 3.23.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77c.4-1.57.4-4.8.4-4.8s0-3.23-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
    </svg>
  ),
};
